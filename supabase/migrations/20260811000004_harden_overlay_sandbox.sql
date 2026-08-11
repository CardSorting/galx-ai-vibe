-- ====================================================================
-- MIGRATION: 20260811000004_harden_overlay_sandbox.sql
-- Layered Virtual OverlayFS, Batch Presigned Sync & Integrity Tracking
-- Defensive schema update with atomic transaction wrapper
-- ====================================================================

BEGIN;

-- Add OverlayFS & Integrity metadata to public.apps
ALTER TABLE public.apps
  ADD COLUMN IF NOT EXISTS parent_template_id text,
  ADD COLUMN IF NOT EXISTS storage_bytes_count bigint DEFAULT 0 NOT NULL,
  ADD COLUMN IF NOT EXISTS blob_count integer DEFAULT 0 NOT NULL,
  ADD COLUMN IF NOT EXISTS integrity_status text DEFAULT 'healthy' NOT NULL;

-- Defensive B-Tree Indexes for performance
CREATE INDEX IF NOT EXISTS idx_apps_parent_template_id ON public.apps(parent_template_id) WHERE parent_template_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_apps_integrity_status ON public.apps(integrity_status);

COMMIT;
