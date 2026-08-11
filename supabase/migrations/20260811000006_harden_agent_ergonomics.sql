-- ====================================================================
-- MIGRATION: 20260811000006_harden_agent_ergonomics.sql
-- Agent Checkpoints, Swarm Path Locks & Ergonomics Schema Hardening
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add Agent Ergonomic tracking columns to public.agent_sessions and public.apps
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS agent_checkpoints jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS active_swarm_locks jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS last_agent_checkpoint text;

ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS active_swarm_locks jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS last_agent_checkpoint text;

-- Defensive B-Tree Index for faster agent session checkpoint lookups
CREATE INDEX IF NOT EXISTS idx_agent_sessions_last_checkpoint ON public.agent_sessions(last_agent_checkpoint) WHERE last_agent_checkpoint IS NOT NULL;

COMMIT;
