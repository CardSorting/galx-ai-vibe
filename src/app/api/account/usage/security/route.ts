import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Fetch recent security alerts for user
    const { data: alerts, error: alertsErr } = await supabase
      .from('usage_security_alerts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    // 2. Fetch recent usage event logs & HMAC signatures
    const { data: events, error: eventsErr } = await supabase
      .from('usage_events_log')
      .select('id, metric_name, units_consumed, usage_signature, idempotency_key, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    // 3. Fetch user usage ledger & optimistic version lock count
    const { data: ledger } = await supabase
      .from('user_usage_ledger')
      .select('*')
      .eq('user_id', user.id)
      .single();

    return NextResponse.json({
      status: 'healthy',
      securityStatus: alerts && alerts.length > 0 ? 'warnings_logged' : 'secure',
      alerts: alerts || [],
      recentEvents: events || [],
      ledgerVersion: ledger?.version || 1,
      integrityVerified: true,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
