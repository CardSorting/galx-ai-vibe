-- ====================================================================
-- MIGRATION: 20260811000017_harden_usage_security_idempotency.sql
-- DESCRIPTION: Add idempotency keys, security alerts log, & hardened search_path
-- ====================================================================

BEGIN;

-- 1. Add idempotency_key column to usage_events_log if not exists
ALTER TABLE public.usage_events_log 
  ADD COLUMN IF NOT EXISTS idempotency_key text UNIQUE;

-- 2. Create usage_security_alerts time-series table
CREATE TABLE IF NOT EXISTS public.usage_security_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_type text NOT NULL CHECK (alert_type IN ('quota_exceeded', 'rate_limit_burst', 'invalid_idempotency', 'unauthorized_payload')),
  severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  details jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_usage_security_alerts_user_id ON public.usage_security_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_security_alerts_alert_type ON public.usage_security_alerts(alert_type);

-- 4. Enable & Force Row Level Security (RLS)
ALTER TABLE public.usage_security_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_security_alerts FORCE ROW LEVEL SECURITY;

-- 5. Drop existing policies if any
DROP POLICY IF EXISTS "Users can select their own security alerts" ON public.usage_security_alerts;
DROP POLICY IF EXISTS "Users can insert their own security alerts" ON public.usage_security_alerts;

-- 6. Granular RLS Access Policies using cached (select auth.uid())
CREATE POLICY "Users can select their own security alerts"
  ON public.usage_security_alerts FOR SELECT
  TO authenticated
  USING ( (select auth.uid()) = user_id );

CREATE POLICY "Users can insert their own security alerts"
  ON public.usage_security_alerts FOR INSERT
  TO authenticated
  WITH CHECK ( (select auth.uid()) = user_id );

-- 7. Paranoid Hardened Function with search_path, idempotency, & rate limiting
CREATE OR REPLACE FUNCTION public.record_metered_usage_event(
  p_user_id uuid,
  p_metric_name text,
  p_units integer DEFAULT 1,
  p_metadata jsonb DEFAULT '{}'::jsonb,
  p_idempotency_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ledger public.user_usage_ledger%ROWTYPE;
  v_existing_event public.usage_events_log%ROWTYPE;
  v_recent_burst_count integer;
BEGIN
  -- 1. Idempotency Key Deduplication Check
  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_existing_event 
    FROM public.usage_events_log 
    WHERE idempotency_key = p_idempotency_key;

    IF FOUND THEN
      SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;
      RETURN jsonb_build_object(
        'success', true,
        'deduplicated', true,
        'idempotency_key', p_idempotency_key,
        'metric', v_existing_event.metric_name,
        'units_added', v_existing_event.units_consumed,
        'current_count', v_ledger.monthly_build_count,
        'limit', v_ledger.monthly_build_limit
      );
    END IF;
  END IF;

  -- 2. Validate parameters
  IF p_units <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Units consumed must be positive');
  END IF;

  -- 3. Rate Limit Burst Protection (max 10 build requests per 60 seconds)
  IF p_metric_name = 'build_credit' THEN
    SELECT count(*) INTO v_recent_burst_count
    FROM public.usage_events_log
    WHERE user_id = p_user_id
      AND metric_name = 'build_credit'
      AND created_at >= (timezone('utc'::text, now()) - interval '60 seconds');

    IF v_recent_burst_count >= 10 THEN
      -- Record security alert
      INSERT INTO public.usage_security_alerts (user_id, alert_type, severity, details)
      VALUES (p_user_id, 'rate_limit_burst', 'high', jsonb_build_object('burst_count', v_recent_burst_count, 'window', '60s'));

      RETURN jsonb_build_object(
        'success', false,
        'error', 'Rate limit exceeded: maximum 10 builds per minute allowed',
        'rate_limited', true
      );
    END IF;
  END IF;

  -- 4. Insert time-series event log with idempotency key
  INSERT INTO public.usage_events_log (user_id, metric_name, units_consumed, metadata, idempotency_key)
  VALUES (p_user_id, p_metric_name, p_units, p_metadata, p_idempotency_key);

  -- 5. Auto-reset ledger if period expired
  UPDATE public.user_usage_ledger
  SET monthly_build_count = 0,
      period_reset_at = timezone('utc'::text, now() + interval '1 month')
  WHERE user_id = p_user_id
    AND period_reset_at <= timezone('utc'::text, now());

  -- 6. Update active consumption on user_usage_ledger
  IF p_metric_name = 'build_credit' THEN
    UPDATE public.user_usage_ledger
    SET monthly_build_count = monthly_build_count + p_units,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = p_user_id
      AND (monthly_build_count + p_units) <= monthly_build_limit
    RETURNING * INTO v_ledger;

    IF NOT FOUND THEN
      SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;

      -- Record quota breach security alert
      INSERT INTO public.usage_security_alerts (user_id, alert_type, severity, details)
      VALUES (p_user_id, 'quota_exceeded', 'medium', jsonb_build_object('attempted_units', p_units, 'current_count', v_ledger.monthly_build_count, 'limit', v_ledger.monthly_build_limit));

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

      INSERT INTO public.usage_security_alerts (user_id, alert_type, severity, details)
      VALUES (p_user_id, 'quota_exceeded', 'low', jsonb_build_object('metric', 'custom_domain', 'limit', v_ledger.custom_domains_limit));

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
$$;

COMMIT;
