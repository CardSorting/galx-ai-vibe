-- ====================================================================
-- MIGRATION: 20260811000012_harden_agent_context_dsl.sql
-- Context Token DSL Policy & AST Code Compaction Schema
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add Context Token DSL tracking to public.agent_sessions
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS context_dsl_policy text DEFAULT 'SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)' NOT NULL,
  ADD COLUMN IF NOT EXISTS dsl_execution_metrics jsonb DEFAULT '{}'::jsonb NOT NULL;

-- Add Context Token DSL tracking columns to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS context_dsl_policy text DEFAULT 'SYSTEM(20%), MEMORY(25%), CODE(35%, ast_outline_fallback), TRANSCRIPT(20%)' NOT NULL;

-- Defensive B-Tree Index for DSL metrics lookups
CREATE INDEX IF NOT EXISTS idx_agent_sessions_dsl ON public.agent_sessions(session_id, updated_at);

COMMIT;
