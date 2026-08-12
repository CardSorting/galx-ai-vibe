-- ====================================================================
-- MIGRATION: 20260811000015_add_subscription_usage_metering.sql
-- DESCRIPTION: Add user_usage_ledger table, atomic counter functions, & RLS
-- ====================================================================

BEGIN;

-- 1. Create user_usage_ledger table
CREATE TABLE IF NOT EXISTS public.user_usage_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  monthly_build_count integer DEFAULT 0 NOT NULL CHECK (monthly_build_count >= 0),
  monthly_build_limit integer DEFAULT 10 NOT NULL CHECK (monthly_build_limit >= 0),
  active_apps_count integer DEFAULT 0 NOT NULL CHECK (active_apps_count >= 0),
  active_apps_limit integer DEFAULT 3 NOT NULL CHECK (active_apps_limit >= 0),
  custom_domains_count integer DEFAULT 0 NOT NULL CHECK (custom_domains_count >= 0),
  custom_domains_limit integer DEFAULT 0 NOT NULL CHECK (custom_domains_limit >= 0),
  storage_used_bytes bigint DEFAULT 0 NOT NULL CHECK (storage_used_bytes >= 0),
  storage_limit_bytes bigint DEFAULT 524288000 NOT NULL CHECK (storage_limit_bytes >= 0), -- 500MB
  period_reset_at timestamptz DEFAULT timezone('utc'::text, now() + interval '1 month') NOT NULL,
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT user_usage_ledger_user_id_key UNIQUE (user_id)
);

-- 2. Performance Index
CREATE INDEX IF NOT EXISTS idx_user_usage_ledger_user_id ON public.user_usage_ledger(user_id);

-- 3. Enable & Force Row Level Security (RLS)
ALTER TABLE public.user_usage_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_usage_ledger FORCE ROW LEVEL SECURITY;

-- 4. Drop existing policies if any
DROP POLICY IF EXISTS "Users can select their own usage ledger" ON public.user_usage_ledger;
DROP POLICY IF EXISTS "Users can insert their own usage ledger" ON public.user_usage_ledger;
DROP POLICY IF EXISTS "Users can update their own usage ledger" ON public.user_usage_ledger;

-- 5. Granular RLS Access Policies using cached (select auth.uid())
CREATE POLICY "Users can select their own usage ledger"
  ON public.user_usage_ledger FOR SELECT
  TO authenticated
  USING ( (select auth.uid()) = user_id );

CREATE POLICY "Users can insert their own usage ledger"
  ON public.user_usage_ledger FOR INSERT
  TO authenticated
  WITH CHECK ( (select auth.uid()) = user_id );

CREATE POLICY "Users can update their own usage ledger"
  ON public.user_usage_ledger FOR UPDATE
  TO authenticated
  USING ( (select auth.uid()) = user_id )
  WITH CHECK ( (select auth.uid()) = user_id );

-- 6. Trigger for automated updated_at timestamp
DROP TRIGGER IF EXISTS trigger_set_updated_at_user_usage_ledger ON public.user_usage_ledger;
CREATE TRIGGER trigger_set_updated_at_user_usage_ledger
  BEFORE UPDATE ON public.user_usage_ledger
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 7. Atomic SQL function to increment build count safely
CREATE OR REPLACE FUNCTION public.increment_user_build_count(p_user_id uuid)
RETURNS jsonb AS $$
DECLARE
  v_ledger public.user_usage_ledger%ROWTYPE;
BEGIN
  -- Auto-reset usage if current period expired
  UPDATE public.user_usage_ledger
  SET monthly_build_count = 0,
      period_reset_at = timezone('utc'::text, now() + interval '1 month')
  WHERE user_id = p_user_id
    AND period_reset_at <= timezone('utc'::text, now());

  -- Atomically increment build count if under limit
  UPDATE public.user_usage_ledger
  SET monthly_build_count = monthly_build_count + 1,
      updated_at = timezone('utc'::text, now())
  WHERE user_id = p_user_id
    AND monthly_build_count < monthly_build_limit
  RETURNING * INTO v_ledger;

  IF NOT FOUND THEN
    -- Fetch existing record to report current status
    SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Build quota exceeded for current period',
      'current_count', COALESCE(v_ledger.monthly_build_count, 0),
      'limit', COALESCE(v_ledger.monthly_build_limit, 10)
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'current_count', v_ledger.monthly_build_count,
    'limit', v_ledger.monthly_build_limit,
    'remaining', v_ledger.monthly_build_limit - v_ledger.monthly_build_count
  );
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

COMMIT;
