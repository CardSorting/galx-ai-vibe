import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { StripeClient } from '@/lib/billing/stripe-client';
import { EntitlementService } from '@/lib/subscriptions/entitlement-service';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { planId, billingCycle } = body;

    const validPlans = ['starter', 'pro', 'enterprise'];
    const validCycles = ['monthly', 'annual'];

    if (!validPlans.includes(planId) || !validCycles.includes(billingCycle)) {
      return NextResponse.json({ error: 'Invalid planId or billingCycle' }, { status: 400 });
    }

    // Process Stripe session
    const checkoutResult = await StripeClient.createCheckoutSession({
      planId,
      billingCycle,
      userId: user.id,
      userEmail: user.email,
    });

    // If simulated or direct inline checkout activation, update Supabase subscription immediately
    if (checkoutResult.simulated || checkoutResult.status === 'simulated_success') {
      const currentStart = new Date();
      const currentEnd = new Date();
      if (billingCycle === 'annual') {
        currentEnd.setFullYear(currentEnd.getFullYear() + 1);
      } else {
        currentEnd.setMonth(currentEnd.getMonth() + 1);
      }

      // Update user_subscriptions
      const { data: subData, error: subError } = await supabase
        .from('user_subscriptions')
        .upsert({
          user_id: user.id,
          plan_id: planId,
          billing_cycle: billingCycle,
          status: 'active',
          current_period_start: currentStart.toISOString(),
          current_period_end: currentEnd.toISOString(),
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' })
        .select('*')
        .single();

      if (subError) {
        return NextResponse.json({ error: subError.message }, { status: 500 });
      }

      // Sync user_usage_ledger quota limits
      const planLimits = EntitlementService.getPlanLimits(planId);
      await supabase
        .from('user_usage_ledger')
        .upsert({
          user_id: user.id,
          monthly_build_limit: planLimits.monthlyBuildLimit,
          active_apps_limit: planLimits.activeAppsLimit,
          custom_domains_limit: planLimits.customDomainsLimit,
          storage_limit_bytes: planLimits.storageLimitBytes,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      // Upsert mock stripe customer mapping
      await supabase
        .from('user_stripe_customers')
        .upsert({
          user_id: user.id,
          stripe_customer_id: `cus_galx_${user.id.substring(0, 8)}`,
          stripe_subscription_id: `sub_galx_${planId}_${Date.now()}`,
          stripe_price_id: StripeClient.getPriceId(planId, billingCycle),
          payment_status: 'active',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      return NextResponse.json({
        success: true,
        simulated: true,
        subscription: subData,
      });
    }

    return NextResponse.json(checkoutResult);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
