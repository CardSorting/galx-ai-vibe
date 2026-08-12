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

    // Fetch active subscription
    const { data: subData } = await supabase
      .from('user_subscriptions')
      .select('plan_id, billing_cycle, status')
      .eq('user_id', user.id)
      .single();

    const planId = subData?.plan_id || 'starter';
    const planLimits = EntitlementService.getPlanLimits(planId);

    // Fetch usage ledger
    const { data: usageData, error: usageError } = await supabase
      .from('user_usage_ledger')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (usageError && usageError.code !== 'PGRST116') {
      return NextResponse.json({ error: usageError.message }, { status: 500 });
    }

    const usage = usageData || {
      user_id: user.id,
      monthly_build_count: 0,
      monthly_build_limit: planLimits.monthlyBuildLimit,
      active_apps_count: 0,
      active_apps_limit: planLimits.activeAppsLimit,
      custom_domains_count: 0,
      custom_domains_limit: planLimits.customDomainsLimit,
      storage_used_bytes: 0,
      storage_limit_bytes: planLimits.storageLimitBytes,
    };

    return NextResponse.json({
      planId,
      limits: planLimits,
      usage,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Call atomic increment function in Postgres
    const { data, error } = await (supabase as any).rpc('increment_user_build_count', {
      p_user_id: user.id,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (data && data.success === false) {
      return NextResponse.json({ error: data.error, data }, { status: 429 });
    }

    return NextResponse.json({ success: true, result: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
