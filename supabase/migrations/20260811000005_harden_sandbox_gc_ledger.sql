-- ====================================================================
-- MIGRATION: 20260811000005_harden_sandbox_gc_ledger.sql
-- Sandbox Delta Ledger, Storage Quota & CAS Garbage Collection Metadata
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add Delta Ledger & Storage Quota tracking to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS sync_ledger_version integer DEFAULT 1 NOT NULL,
  ADD COLUMN IF NOT EXISTS storage_quota_bytes bigint DEFAULT 524288000 NOT NULL, -- 500MB default
  ADD COLUMN IF NOT EXISTS last_gc_run_at timestamptz;

-- Defensive B-Tree Index for GC maintenance scheduling
CREATE INDEX IF NOT EXISTS idx_apps_last_gc_run_at ON public.apps(last_gc_run_at) WHERE last_gc_run_at IS NOT NULL;

COMMIT;
