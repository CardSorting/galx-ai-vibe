-- ====================================================================
-- MIGRATION: 20260811000003_harden_r2_cas_sandbox.sql
-- Content-Addressable Storage (CAS) R2 Sandbox & Optimistic Lease Lock Schema
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add CAS & Lease Lock tracking columns to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS cas_root_hash text,
  ADD COLUMN IF NOT EXISTS sandbox_version integer DEFAULT 1 NOT NULL,
  ADD COLUMN IF NOT EXISTS sandbox_lease_token text,
  ADD COLUMN IF NOT EXISTS sandbox_lease_expires_at timestamptz;

-- Defensive B-Tree Indexes for performance
CREATE INDEX IF NOT EXISTS idx_apps_cas_root_hash ON public.apps(cas_root_hash) WHERE cas_root_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_apps_sandbox_lease ON public.apps(sandbox_lease_token) WHERE sandbox_lease_token IS NOT NULL;

COMMIT;
