import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';

/**
 * GET /api/account/developer-webhooks/deliveries
 * Query developer webhook delivery logs (Stripe & GitHub pattern)
 */
export async function GET(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const webhookId = searchParams.get('webhook_id');
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '30')));

    let query = supabase
      .from('developer_webhook_logs')
      .select('*')
      .eq('user_id', user.id);

    if (webhookId) {
      query = query.eq('webhook_id', webhookId);
    }

    query = query.order('delivered_at', { ascending: false }).limit(limit);

    const { data: logs, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      logs: logs || []
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
