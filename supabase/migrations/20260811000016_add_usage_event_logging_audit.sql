-- ====================================================================
-- MIGRATION: 20260811000016_add_usage_event_logging_audit.sql
-- DESCRIPTION: Add immutable usage_events_log time-series table & atomic recorder
-- ====================================================================

BEGIN;

-- 1. Create usage_events_log time-series audit table
CREATE TABLE IF NOT EXISTS public.usage_events_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  metric_name text NOT NULL CHECK (metric_name IN ('build_credit', 'ai_tokens', 'storage_bytes', 'custom_domain')),
  units_consumed integer DEFAULT 1 NOT NULL CHECK (units_consumed > 0),
  metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Performance Indexes for time-series aggregation
CREATE INDEX IF NOT EXISTS idx_usage_events_log_user_id ON public.usage_events_log(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_log_created_at ON public.usage_events_log(created_at);
CREATE INDEX IF NOT EXISTS idx_usage_events_log_user_metric ON public.usage_events_log(user_id, metric_name);

-- 3. Enable & Force Row Level Security (RLS)
ALTER TABLE public.usage_events_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_events_log FORCE ROW LEVEL SECURITY;

-- 4. Drop existing policies if any
DROP POLICY IF EXISTS "Users can select their own usage event logs" ON public.usage_events_log;
DROP POLICY IF EXISTS "Users can insert their own usage event logs" ON public.usage_events_log;

-- 5. Granular RLS Access Policies using cached (select auth.uid())
CREATE POLICY "Users can select their own usage event logs"
  ON public.usage_events_log FOR SELECT
  TO authenticated
  USING ( (select auth.uid()) = user_id );

CREATE POLICY "Users can insert their own usage event logs"
  ON public.usage_events_log FOR INSERT
  TO authenticated
  WITH CHECK ( (select auth.uid()) = user_id );

-- 6. Atomic Function to log usage event and update user_usage_ledger
CREATE OR REPLACE FUNCTION public.record_metered_usage_event(
  p_user_id uuid,
  p_metric_name text,
  p_units integer DEFAULT 1,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb AS $$
DECLARE
  v_ledger public.user_usage_ledger%ROWTYPE;
BEGIN
  -- Validate parameters
  IF p_units <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Units consumed must be positive');
  END IF;

  -- 1. Insert immutable time-series usage event log
  INSERT INTO public.usage_events_log (user_id, metric_name, units_consumed, metadata)
  VALUES (p_user_id, p_metric_name, p_units, p_metadata);

  -- 2. Auto-reset ledger if period expired
  UPDATE public.user_usage_ledger
  SET monthly_build_count = 0,
      period_reset_at = timezone('utc'::text, now() + interval '1 month')
  WHERE user_id = p_user_id
    AND period_reset_at <= timezone('utc'::text, now());

  -- 3. Update active consumption on user_usage_ledger
  IF p_metric_name = 'build_credit' THEN
    UPDATE public.user_usage_ledger
    SET monthly_build_count = monthly_build_count + p_units,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = p_user_id
      AND (monthly_build_count + p_units) <= monthly_build_limit
    RETURNING * INTO v_ledger;

    IF NOT FOUND THEN
      SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Monthly build credit limit exceeded',
        'current_count', COALESCE(v_ledger.monthly_build_count, 0),
        'limit', COALESCE(v_ledger.monthly_build_limit, 10)
      );
    END IF;

  ELSIF p_metric_name = 'custom_domain' THEN
    UPDATE public.user_usage_ledger
    SET custom_domains_count = custom_domains_count + p_units,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = p_user_id
      AND (custom_domains_count + p_units) <= custom_domains_limit
    RETURNING * INTO v_ledger;

    IF NOT FOUND THEN
      SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Custom domain slot limit exceeded',
        'current_count', COALESCE(v_ledger.custom_domains_count, 0),
        'limit', COALESCE(v_ledger.custom_domains_limit, 0)
      );
    END IF;

  ELSIF p_metric_name = 'storage_bytes' THEN
    UPDATE public.user_usage_ledger
    SET storage_used_bytes = storage_used_bytes + p_units,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = p_user_id
      AND (storage_used_bytes + p_units) <= storage_limit_bytes
    RETURNING * INTO v_ledger;

    IF NOT FOUND THEN
      SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Storage quota limit exceeded',
        'current_count', COALESCE(v_ledger.storage_used_bytes, 0),
        'limit', COALESCE(v_ledger.storage_limit_bytes, 524288000)
      );
    END IF;
  END IF;

  -- Return updated ledger status
  SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;
  RETURN jsonb_build_object(
    'success', true,
    'metric', p_metric_name,
    'units_added', p_units,
    'current_count', v_ledger.monthly_build_count,
    'limit', v_ledger.monthly_build_limit
  );
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMIT;
