BEGIN;

-- 1. Create Developer Webhooks Subscription Table
CREATE TABLE IF NOT EXISTS public.developer_webhooks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  target_url TEXT NOT NULL,
  secret_token TEXT NOT NULL,
  event_types TEXT[] DEFAULT ARRAY['app.shipped', 'app.failed']::TEXT[] NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  last_triggered_at TIMESTAMPTZ
);

-- Defensive Indexing
CREATE INDEX IF NOT EXISTS idx_developer_webhooks_user_id ON public.developer_webhooks(user_id);

-- Mandatory Row Level Security (RLS)
ALTER TABLE public.developer_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_webhooks FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Developer webhooks viewable by owner" 
  ON public.developer_webhooks FOR SELECT 
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can create developer webhooks for themselves" 
  ON public.developer_webhooks FOR INSERT 
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own developer webhooks" 
  ON public.developer_webhooks FOR UPDATE 
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete their own developer webhooks" 
  ON public.developer_webhooks FOR DELETE 
  USING (user_id = (SELECT auth.uid()));

-- 2. Create Developer Rate Limiting Window Ledger Table
CREATE TABLE IF NOT EXISTS public.developer_rate_limits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key_prefix TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  request_count INTEGER DEFAULT 1 NOT NULL,
  window_start_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_developer_rate_limits_key_prefix ON public.developer_rate_limits(key_prefix);

ALTER TABLE public.developer_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_rate_limits FORCE ROW LEVEL SECURITY;

CREATE POLICY "Rate limits viewable by key owner" 
  ON public.developer_rate_limits FOR SELECT 
  USING (user_id = (SELECT auth.uid()));

COMMIT;
