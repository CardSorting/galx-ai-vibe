import crypto from 'crypto';

export type WebhookEventType = 'app.shipped' | 'app.updated' | 'app.deleted' | 'app.failed' | 'app.rolled_back';

export interface WebhookEventPayload {
  event: WebhookEventType;
  timestamp: string;
  app_id?: string;
  app_slug?: string;
  title?: string;
  category?: string;
  inline_url?: string;
  details?: Record<string, any>;
}

/**
 * Dispatch signed webhook notification to target URL
 */
export async function dispatchWebhookEvent(targetUrl: string, payload: WebhookEventPayload, secretKey?: string): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  if (!targetUrl || !targetUrl.startsWith('http')) {
    return { success: false, error: 'Invalid webhook target URL' };
  }

  const jsonString = JSON.stringify(payload);
  const secret = secretKey || process.env.WEBHOOK_SECRET || process.env.ADMIN_API_KEY || 'galx_webhook_secret';
  
  // Compute HMAC SHA-256 signature for verification
  const signature = crypto.createHmac('sha256', secret).update(jsonString).digest('hex');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'galx-ai-webhook-bot/1.0',
        'x-galx-event': payload.event,
        'x-galx-signature': `sha256=${signature}`,
        'x-galx-timestamp': payload.timestamp,
      },
      body: jsonString,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return { success: res.ok, statusCode: res.status };
  } catch (err: any) {
    clearTimeout(timeoutId);
    return { success: false, error: err.name === 'AbortError' ? 'Webhook dispatch timed out (4s limit)' : err.message };
  }
}
