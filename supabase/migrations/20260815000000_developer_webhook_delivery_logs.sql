BEGIN;

-- 1. Create Developer Webhook Delivery Logs Table (Stripe & GitHub Webhook Inspector Pattern)
CREATE TABLE IF NOT EXISTS public.developer_webhook_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  webhook_id UUID REFERENCES public.developer_webhooks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL,
  target_url TEXT NOT NULL,
  payload JSONB NOT NULL,
  response_status INTEGER,
  response_body TEXT,
  delivery_latency_ms INTEGER,
  success BOOLEAN DEFAULT false NOT NULL,
  error_message TEXT,
  delivered_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Defensive Indexing
CREATE INDEX IF NOT EXISTS idx_developer_webhook_logs_webhook_id ON public.developer_webhook_logs(webhook_id);
CREATE INDEX IF NOT EXISTS idx_developer_webhook_logs_user_id ON public.developer_webhook_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_developer_webhook_logs_delivered_at ON public.developer_webhook_logs(delivered_at DESC);

-- Mandatory Row Level Security (RLS)
ALTER TABLE public.developer_webhook_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_webhook_logs FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Webhook logs viewable by owner" 
  ON public.developer_webhook_logs FOR SELECT 
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete their own webhook logs" 
  ON public.developer_webhook_logs FOR DELETE 
  USING (user_id = (SELECT auth.uid()));

COMMIT;
