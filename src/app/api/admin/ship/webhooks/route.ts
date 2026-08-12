import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminRequest } from '@/lib/admin/auth';
import { dispatchWebhookEvent, WebhookEventType } from '@/lib/admin/webhook-dispatcher';

/**
 * POST /api/admin/ship/webhooks
 * Dispatch a test webhook or trigger event manually
 */
export async function POST(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { target_url, event = 'app.shipped', app_slug, title, details } = body;

    if (!target_url) {
      return NextResponse.json({ error: 'Field "target_url" is required.' }, { status: 400 });
    }

    const payload = {
      event: event as WebhookEventType,
      timestamp: new Date().toISOString(),
      app_slug,
      title: title || 'Test App',
      details: details || { test: true, triggered_by: 'admin_api' }
    };

    const result = await dispatchWebhookEvent(target_url, payload);

    return NextResponse.json({
      success: result.success,
      webhook_result: result
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
