import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { EntitlementService } from '@/lib/subscriptions/entitlement-service';

export async function POST(request: Request) {
  try {
    const bodyText = await request.text();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event: any;

    if (webhookSecret && process.env.STRIPE_SECRET_KEY) {
      try {
        const StripeSDK = require('stripe');
        const stripe = new StripeSDK(process.env.STRIPE_SECRET_KEY);
        const signature = request.headers.get('stripe-signature') || '';
        event = stripe.webhooks.constructEvent(bodyText, signature, webhookSecret);
      } catch (err: any) {
        return NextResponse.json({ error: `Webhook Signature Verification Failed: ${err.message}` }, { status: 400 });
      }
    } else {
      // Mock event parsing for development environment
      try {
        event = JSON.parse(bodyText);
      } catch (e) {
        event = { type: 'ping' };
      }
    }

    const supabase = await createClient();

    // Event 1: checkout.session.completed or customer.subscription.updated
    if (event.type === 'checkout.session.completed' || event.type === 'customer.subscription.updated') {
      const session = event.data?.object || {};
      const userId = session.metadata?.userId || session.client_reference_id;
      const planId = session.metadata?.planId || 'pro';
      const billingCycle = session.metadata?.billingCycle || 'annual';

      if (userId) {
        const currentStart = new Date();
        const currentEnd = new Date();
        if (billingCycle === 'annual') {
          currentEnd.setFullYear(currentEnd.getFullYear() + 1);
        } else {
          currentEnd.setMonth(currentEnd.getMonth() + 1);
        }

        // Update user_subscriptions
        await supabase
          .from('user_subscriptions')
          .upsert({
            user_id: userId,
            plan_id: planId,
            billing_cycle: billingCycle,
            status: 'active',
            current_period_start: currentStart.toISOString(),
            current_period_end: currentEnd.toISOString(),
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });

        // Update usage ledger quotas
        const planLimits = EntitlementService.getPlanLimits(planId);
        await supabase
          .from('user_usage_ledger')
          .upsert({
            user_id: userId,
            monthly_build_limit: planLimits.monthlyBuildLimit,
            active_apps_limit: planLimits.activeAppsLimit,
            custom_domains_limit: planLimits.customDomainsLimit,
            storage_limit_bytes: planLimits.storageLimitBytes,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });

        // Update user_stripe_customers
        await supabase
          .from('user_stripe_customers')
          .upsert({
            user_id: userId,
            stripe_customer_id: session.customer || `cus_${userId.substring(0, 8)}`,
            stripe_subscription_id: session.subscription || `sub_${Date.now()}`,
            payment_status: 'active',
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });
      }
    }

    // Event 2: customer.subscription.deleted
    if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data?.object || {};
      const customerId = subscription.customer;

      if (customerId) {
        const { data: customerData } = await supabase
          .from('user_stripe_customers')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (customerData?.user_id) {
          const userId = customerData.user_id;

          // Revert to starter tier
          await supabase
            .from('user_subscriptions')
            .upsert({
              user_id: userId,
              plan_id: 'starter',
              billing_cycle: 'monthly',
              status: 'canceled',
              updated_at: new Date().toISOString(),
            }, { onConflict: 'user_id' });

          const starterLimits = EntitlementService.getPlanLimits('starter');
          await supabase
            .from('user_usage_ledger')
            .upsert({
              user_id: userId,
              monthly_build_limit: starterLimits.monthlyBuildLimit,
              active_apps_limit: starterLimits.activeAppsLimit,
              custom_domains_limit: starterLimits.customDomainsLimit,
              storage_limit_bytes: starterLimits.storageLimitBytes,
              updated_at: new Date().toISOString(),
            }, { onConflict: 'user_id' });
        }
      }
    }

    return NextResponse.json({ received: true, type: event.type || 'acknowledged' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
