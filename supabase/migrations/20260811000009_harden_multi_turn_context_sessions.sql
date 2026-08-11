-- ====================================================================
-- MIGRATION: 20260811000009_harden_multi_turn_context_sessions.sql
-- Multi-Turn Context Session Engine & Agent Harness Schema Hardening
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add Multi-Turn Context Session columns to public.agent_sessions
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS context_window jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS context_summary text,
  ADD COLUMN IF NOT EXISTS active_turn_index int DEFAULT 0 NOT NULL,
  ADD COLUMN IF NOT EXISTS token_budget_usage jsonb DEFAULT '{}'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS turn_snapshots jsonb DEFAULT '{}'::jsonb NOT NULL;

-- Add Multi-Turn Context tracking columns to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS context_window jsonb DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS active_turn_index int DEFAULT 0 NOT NULL;

-- Defensive B-Tree Index for rapid turn lookup in multi-turn sessions
CREATE INDEX IF NOT EXISTS idx_agent_sessions_turn_idx ON public.agent_sessions(session_id, active_turn_index);

COMMIT;
