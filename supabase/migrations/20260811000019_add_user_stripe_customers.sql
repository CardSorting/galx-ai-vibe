-- ====================================================================
-- MIGRATION: 20260811000019_add_user_stripe_customers.sql
-- DESCRIPTION: Add user_stripe_customers table with paranoid RLS & indexes
-- ====================================================================

BEGIN;

-- 1. Create user_stripe_customers table
CREATE TABLE IF NOT EXISTS public.user_stripe_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id text NOT NULL,
  stripe_subscription_id text,
  stripe_price_id text,
  payment_status text NOT NULL CHECK (payment_status IN ('active', 'past_due', 'canceled', 'incomplete', 'trialing')) DEFAULT 'active',
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT user_stripe_customers_user_id_key UNIQUE (user_id),
  CONSTRAINT user_stripe_customers_stripe_customer_id_key UNIQUE (stripe_customer_id)
);

-- 2. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_user_stripe_customers_user_id ON public.user_stripe_customers(user_id);
CREATE INDEX IF NOT EXISTS idx_user_stripe_customers_stripe_customer_id ON public.user_stripe_customers(stripe_customer_id);

-- 3. Enable & Force Row Level Security (RLS)
ALTER TABLE public.user_stripe_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stripe_customers FORCE ROW LEVEL SECURITY;

-- 4. Drop existing policies if any
DROP POLICY IF EXISTS "Users can select their own Stripe customer mapping" ON public.user_stripe_customers;
DROP POLICY IF EXISTS "Users can insert their own Stripe customer mapping" ON public.user_stripe_customers;
DROP POLICY IF EXISTS "Users can update their own Stripe customer mapping" ON public.user_stripe_customers;

-- 5. Granular RLS Access Policies using cached (select auth.uid())
CREATE POLICY "Users can select their own Stripe customer mapping"
  ON public.user_stripe_customers FOR SELECT
  TO authenticated
  USING ( (select auth.uid()) = user_id );

CREATE POLICY "Users can insert their own Stripe customer mapping"
  ON public.user_stripe_customers FOR INSERT
  TO authenticated
  WITH CHECK ( (select auth.uid()) = user_id );

CREATE POLICY "Users can update their own Stripe customer mapping"
  ON public.user_stripe_customers FOR UPDATE
  TO authenticated
  USING ( (select auth.uid()) = user_id )
  WITH CHECK ( (select auth.uid()) = user_id );

-- 6. Trigger for automated updated_at timestamp
DROP TRIGGER IF EXISTS trigger_set_updated_at_user_stripe_customers ON public.user_stripe_customers;
CREATE TRIGGER trigger_set_updated_at_user_stripe_customers
  BEFORE UPDATE ON public.user_stripe_customers
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

COMMIT;
