BEGIN;

-- 1. Create Developer API Keys table for user SDK shipping
CREATE TABLE IF NOT EXISTS public.developer_api_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  key_name TEXT DEFAULT 'Default Developer Key' NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  last_used_at TIMESTAMPTZ
);

-- Defensive Indexing
CREATE INDEX IF NOT EXISTS idx_developer_api_keys_user_id ON public.developer_api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_developer_api_keys_prefix ON public.developer_api_keys(key_prefix);

-- 2. Mandatory Row Level Security (RLS)
ALTER TABLE public.developer_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_api_keys FORCE ROW LEVEL SECURITY;

-- Default DENY ALL & Explicit Owner Access Policies
CREATE POLICY "Developer API keys viewable by key owner" 
  ON public.developer_api_keys FOR SELECT 
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can generate developer API keys for themselves" 
  ON public.developer_api_keys FOR INSERT 
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete their own developer API keys" 
  ON public.developer_api_keys FOR DELETE 
  USING (user_id = (SELECT auth.uid()));

-- Add shipping provenance column to public.apps
ALTER TABLE public.apps ADD COLUMN IF NOT EXISTS shipped_via TEXT DEFAULT 'web_portal' CHECK (shipped_via IN ('web_portal', 'developer_sdk', 'admin_api', 'cli_tool'));

COMMIT;
