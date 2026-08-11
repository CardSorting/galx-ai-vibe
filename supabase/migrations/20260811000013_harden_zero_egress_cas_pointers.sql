-- ====================================================================
-- MIGRATION: 20260811000013_harden_zero_egress_cas_pointers.sql
-- Zero-Egress CAS Pointer & Incremental VFS Diff Schema
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add CAS Blob Hash Pointers & Incremental VFS Diffs to public.agent_sessions
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS cas_code_pointers jsonb DEFAULT '{}'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS vfs_diff_ledger jsonb DEFAULT '[]'::jsonb NOT NULL;

-- Defensive B-Tree Index for Zero-Egress lookups
CREATE INDEX IF NOT EXISTS idx_agent_sessions_cas_pointers ON public.agent_sessions(session_id, updated_at);

COMMIT;
