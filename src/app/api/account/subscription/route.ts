import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { EntitlementService } from '@/lib/subscriptions/entitlement-service';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const subscription = data || {
      user_id: user.id,
      plan_id: 'starter',
      billing_cycle: 'monthly',
      status: 'active',
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };

    return NextResponse.json({ subscription });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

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

    const currentStart = new Date();
    const currentEnd = new Date();
    if (billingCycle === 'annual') {
      currentEnd.setFullYear(currentEnd.getFullYear() + 1);
    } else {
      currentEnd.setMonth(currentEnd.getMonth() + 1);
    }

    const { data, error } = await supabase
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

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Sync updated plan limits to user_usage_ledger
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

    return NextResponse.json({ subscription: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
