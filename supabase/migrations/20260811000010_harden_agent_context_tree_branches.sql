-- ====================================================================
-- MIGRATION: 20260811000010_harden_agent_context_tree_branches.sql
-- Context Session DAG Branching, Tool-Frame Preservation & Hierarchical Memory Schema
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add Context DAG Branching & Hierarchical Memory tracking to public.agent_sessions
ALTER TABLE public.agent_sessions
  ADD COLUMN IF NOT EXISTS branch_id text DEFAULT 'main' NOT NULL,
  ADD COLUMN IF NOT EXISTS parent_session_id text,
  ADD COLUMN IF NOT EXISTS branch_name text DEFAULT 'main' NOT NULL,
  ADD COLUMN IF NOT EXISTS context_tree_nodes jsonb DEFAULT '{}'::jsonb NOT NULL,
  ADD COLUMN IF NOT EXISTS hierarchical_memory jsonb DEFAULT '{}'::jsonb NOT NULL;

-- Add Context DAG tracking columns to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS active_branch_id text DEFAULT 'main' NOT NULL,
  ADD COLUMN IF NOT EXISTS hierarchical_memory jsonb DEFAULT '{}'::jsonb NOT NULL;

-- Defensive B-Tree Indexes for branch tracking & DAG traversal
CREATE INDEX IF NOT EXISTS idx_agent_sessions_branch ON public.agent_sessions(parent_session_id, branch_id);
CREATE INDEX IF NOT EXISTS idx_agent_sessions_branch_id ON public.agent_sessions(branch_id);

COMMIT;
