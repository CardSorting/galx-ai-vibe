import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { getAdminSupabaseClient } from '@/lib/admin/auth';
import { dispatchWebhookEvent } from '@/lib/admin/webhook-dispatcher';

/**
 * POST /api/account/developer-webhooks/redeliver
 * Trigger a manual redelivery or test payload ping for a developer webhook
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { webhook_id, payload_override } = body;

    if (!webhook_id) {
      return NextResponse.json({ error: 'Field "webhook_id" is required.' }, { status: 400 });
    }

    const adminSupabase = getAdminSupabaseClient();
    const { data: webhook, error: fetchError } = await adminSupabase
      .from('developer_webhooks')
      .select('*')
      .eq('id', webhook_id)
      .eq('user_id', user.id)
      .single();

    if (fetchError || !webhook) {
      return NextResponse.json({ error: 'Webhook endpoint not found.' }, { status: 404 });
    }

    const payload = payload_override || {
      event: 'ping',
      timestamp: new Date().toISOString(),
      details: { test: true, triggered_by: 'manual_redelivery' }
    };

    const startTime = Date.now();
    const result = await dispatchWebhookEvent(webhook.target_url, payload, webhook.secret_token);
    const latencyMs = Date.now() - startTime;

    // Log delivery attempt in developer_webhook_logs
    try {
      await adminSupabase.from('developer_webhook_logs').insert({
        webhook_id: webhook.id,
        user_id: user.id,
        event_type: payload.event || 'ping',
        target_url: webhook.target_url,
        payload,
        response_status: result.statusCode || (result.success ? 200 : 500),
        response_body: result.error || 'OK',
        delivery_latency_ms: latencyMs,
        success: result.success,
        error_message: result.error
      });

      // Update last_triggered_at on webhook
      await adminSupabase.from('developer_webhooks').update({
        last_triggered_at: new Date().toISOString()
      }).eq('id', webhook.id);
    } catch (e) {}

    return NextResponse.json({
      success: result.success,
      webhook_result: result,
      latency_ms: latencyMs
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
