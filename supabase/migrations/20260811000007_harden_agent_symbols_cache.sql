-- ====================================================================
-- MIGRATION: 20260811000007_harden_agent_symbols_cache.sql
-- Agent AST Symbol Map Cache, Self-Healing Repair & Trajectory Metadata
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add AST Symbol Map and Trajectory metadata to public.agent_sessions and public.apps
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS agent_symbol_map jsonb DEFAULT '{}'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS agent_last_lint_score integer DEFAULT 100 NOT NULL,
  ADD COLUMN IF NOT EXISTS agent_trajectory_count integer DEFAULT 0 NOT NULL;

ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS agent_symbol_map jsonb DEFAULT '{}'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS agent_last_lint_score integer DEFAULT 100 NOT NULL;

-- Defensive B-Tree Index for faster trajectory lookups
CREATE INDEX IF NOT EXISTS idx_agent_sessions_lint_score ON public.agent_sessions(agent_last_lint_score);

COMMIT;
