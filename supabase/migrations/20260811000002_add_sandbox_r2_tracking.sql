-- ====================================================================
-- MIGRATION: 20260811000002_add_sandbox_r2_tracking.sql
-- Add R2 Sandbox Tracking to Apps and Agent Sessions
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add R2 Sandbox columns to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS r2_sandbox_path text,
  ADD COLUMN IF NOT EXISTS sandbox_last_synced_at timestamptz,
  ADD COLUMN IF NOT EXISTS sandbox_manifest jsonb;

-- Add R2 Sandbox tracking columns to public.agent_sessions
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS active_sandbox_pass integer DEFAULT 1 NOT NULL,
  ADD COLUMN IF NOT EXISTS sandbox_sync_status text DEFAULT 'idle' NOT NULL;

-- Defensive B-Tree Index for faster lookup of R2 sandbox paths
CREATE INDEX IF NOT EXISTS idx_apps_r2_sandbox_path ON public.apps(r2_sandbox_path) WHERE r2_sandbox_path IS NOT NULL;

COMMIT;
