-- ====================================================================
-- MIGRATION: 20260811000018_harden_usage_crypto_version_lock.sql
-- DESCRIPTION: Add optimistic version locking & HMAC cryptographic signatures
-- ====================================================================

BEGIN;

-- 1. Enable pgcrypto extension for HMAC hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 2. Add version column to user_usage_ledger for optimistic locking
ALTER TABLE public.user_usage_ledger 
  ADD COLUMN IF NOT EXISTS version integer DEFAULT 1 NOT NULL CHECK (version >= 1);

-- 3. Add usage_signature column to usage_events_log for cryptographic audit
ALTER TABLE public.usage_events_log 
  ADD COLUMN IF NOT EXISTS usage_signature text;

-- 4. Cryptographic HMAC Signature Generation Function
CREATE OR REPLACE FUNCTION public.generate_usage_hmac(
  p_user_id uuid,
  p_metric_name text,
  p_units integer,
  p_timestamp text
)
RETURNS text
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, extensions, pg_temp
AS $$
DECLARE
  v_secret bytea := 'galx_crypto_usage_secret_v1'::bytea;
  v_payload text := p_user_id::text || ':' || p_metric_name || ':' || p_units::text || ':' || p_timestamp;
BEGIN
  RETURN encode(extensions.hmac(v_payload::bytea, v_secret, 'sha256'::text), 'hex');
END;
$$;

-- 5. Updated record_metered_usage_event with HMAC signing & optimistic locking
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
SET search_path = public, extensions, pg_temp
AS $$
DECLARE
  v_ledger public.user_usage_ledger%ROWTYPE;
  v_existing_event public.usage_events_log%ROWTYPE;
  v_recent_burst_count integer;
  v_now_iso text := timezone('utc'::text, now())::text;
  v_signature text;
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
        'usage_signature', v_existing_event.usage_signature,
        'current_count', v_ledger.monthly_build_count,
        'limit', v_ledger.monthly_build_limit,
        'version', v_ledger.version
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
      INSERT INTO public.usage_security_alerts (user_id, alert_type, severity, details)
      VALUES (p_user_id, 'rate_limit_burst', 'high', jsonb_build_object('burst_count', v_recent_burst_count, 'window', '60s'));

      RETURN jsonb_build_object(
        'success', false,
        'error', 'Rate limit exceeded: maximum 10 builds per minute allowed',
        'rate_limited', true
      );
    END IF;
  END IF;

  -- 4. Calculate HMAC Cryptographic Signature
  v_signature := public.generate_usage_hmac(p_user_id, p_metric_name, p_units, v_now_iso);

  -- 5. Insert time-series event log with HMAC signature & idempotency key
  INSERT INTO public.usage_events_log (user_id, metric_name, units_consumed, metadata, idempotency_key, usage_signature)
  VALUES (p_user_id, p_metric_name, p_units, p_metadata, p_idempotency_key, v_signature);

  -- 6. Auto-reset ledger if period expired
  UPDATE public.user_usage_ledger
  SET monthly_build_count = 0,
      period_reset_at = timezone('utc'::text, now() + interval '1 month'),
      version = version + 1
  WHERE user_id = p_user_id
    AND period_reset_at <= timezone('utc'::text, now());

  -- 7. Update active consumption on user_usage_ledger with Optimistic Version Bumping
  IF p_metric_name = 'build_credit' THEN
    UPDATE public.user_usage_ledger
    SET monthly_build_count = monthly_build_count + p_units,
        version = version + 1,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = p_user_id
      AND (monthly_build_count + p_units) <= monthly_build_limit
    RETURNING * INTO v_ledger;

    IF NOT FOUND THEN
      SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;

      INSERT INTO public.usage_security_alerts (user_id, alert_type, severity, details)
      VALUES (p_user_id, 'quota_exceeded', 'medium', jsonb_build_object('attempted_units', p_units, 'current_count', v_ledger.monthly_build_count, 'limit', v_ledger.monthly_build_limit));

      RETURN jsonb_build_object(
        'success', false,
        'error', 'Monthly build credit limit exceeded',
        'current_count', COALESCE(v_ledger.monthly_build_count, 0),
        'limit', COALESCE(v_ledger.monthly_build_limit, 10),
        'version', COALESCE(v_ledger.version, 1)
      );
    END IF;

  ELSIF p_metric_name = 'custom_domain' THEN
    UPDATE public.user_usage_ledger
    SET custom_domains_count = custom_domains_count + p_units,
        version = version + 1,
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
        'limit', COALESCE(v_ledger.custom_domains_limit, 0),
        'version', COALESCE(v_ledger.version, 1)
      );
    END IF;

  ELSIF p_metric_name = 'storage_bytes' THEN
    UPDATE public.user_usage_ledger
    SET storage_used_bytes = storage_used_bytes + p_units,
        version = version + 1,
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
        'limit', COALESCE(v_ledger.storage_limit_bytes, 524288000),
        'version', COALESCE(v_ledger.version, 1)
      );
    END IF;
  END IF;

  -- Return updated ledger status
  SELECT * INTO v_ledger FROM public.user_usage_ledger WHERE user_id = p_user_id;
  RETURN jsonb_build_object(
    'success', true,
    'metric', p_metric_name,
    'units_added', p_units,
    'usage_signature', v_signature,
    'current_count', v_ledger.monthly_build_count,
    'limit', v_ledger.monthly_build_limit,
    'version', v_ledger.version
  );
END;
$$;

COMMIT;
