-- ====================================================================
-- MIGRATION: 20260811000011_harden_agent_context_telemetry.sql
-- Context Session Telemetry, Prompt Caching Metadata & Compaction Schema
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add Telemetry and Prompt Caching tracking to public.agent_sessions
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS context_telemetry jsonb DEFAULT '{}'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS prompt_cache_metadata jsonb DEFAULT '{}'::jsonb NOT NULL;

-- Add Context Telemetry tracking columns to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS context_telemetry jsonb DEFAULT '{}'::jsonb NOT NULL;

-- Defensive B-Tree Index for telemetry metrics queries
CREATE INDEX IF NOT EXISTS idx_agent_sessions_telemetry ON public.agent_sessions(session_id, updated_at);

COMMIT;
