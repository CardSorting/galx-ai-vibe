import { getAdminSupabaseClient } from './auth';

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

/**
 * Enforce Developer API Key Rate Limiting Window (Max 60 requests per 60 seconds)
 */
export async function checkDeveloperRateLimit(keyPrefix: string, userId: string, maxRequests: number = 60, windowSeconds: number = 60): Promise<RateLimitResult> {
  const supabase = getAdminSupabaseClient();
  const now = new Date();

  try {
    const { data: record } = await supabase
      .from('developer_rate_limits')
      .select('*')
      .eq('key_prefix', keyPrefix)
      .single();

    if (!record) {
      await supabase.from('developer_rate_limits').insert({
        key_prefix: keyPrefix,
        user_id: userId,
        request_count: 1,
        window_start_at: now.toISOString()
      });
      return { allowed: true, limit: maxRequests, remaining: maxRequests - 1, resetSeconds: windowSeconds };
    }

    const windowStart = new Date(record.window_start_at).getTime();
    const elapsedSeconds = Math.floor((now.getTime() - windowStart) / 1000);

    // If window expired, reset counter
    if (elapsedSeconds >= windowSeconds) {
      await supabase.from('developer_rate_limits').update({
        request_count: 1,
        window_start_at: now.toISOString()
      }).eq('id', record.id);

      return { allowed: true, limit: maxRequests, remaining: maxRequests - 1, resetSeconds: windowSeconds };
    }

    // Check if limit exceeded
    if (record.request_count >= maxRequests) {
      const resetSeconds = windowSeconds - elapsedSeconds;
      return { allowed: false, limit: maxRequests, remaining: 0, resetSeconds };
    }

    // Increment request count
    await supabase.from('developer_rate_limits').update({
      request_count: record.request_count + 1
    }).eq('id', record.id);

    const remaining = maxRequests - (record.request_count + 1);
    const resetSeconds = windowSeconds - elapsedSeconds;

    return { allowed: true, limit: maxRequests, remaining: Math.max(0, remaining), resetSeconds };

  } catch (e) {
    // Fail-open defensively in case of database ledger glitch
    return { allowed: true, limit: maxRequests, remaining: maxRequests, resetSeconds: windowSeconds };
  }
}
