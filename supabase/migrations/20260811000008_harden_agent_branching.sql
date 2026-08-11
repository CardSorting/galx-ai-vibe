-- ====================================================================
-- MIGRATION: 20260811000008_harden_agent_branching.sql
-- Speculative Agent Branching, Branch Locks & Reference Diagnostics Schema
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add Speculative Branching and Reference Diagnostics to public.agent_sessions and public.apps
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS active_speculative_branches jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS agent_reference_diagnostics jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS last_branch_merged_at timestamptz;

ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS active_speculative_branches jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS last_branch_merged_at timestamptz;

-- Defensive B-Tree Index for active branch tracking
CREATE INDEX IF NOT EXISTS idx_agent_sessions_last_branch_merged ON public.agent_sessions(last_branch_merged_at) WHERE last_branch_merged_at IS NOT NULL;

COMMIT;
