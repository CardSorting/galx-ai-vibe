/**
 * Sandbox URL Health & Reachability Inspector
 * Pings external sandbox URLs to check HTTP status, content type, SSL, and round-trip latency.
 */

export interface HealthCheckResult {
  ok: boolean;
  statusCode: number;
  latencyMs: number;
  contentType: string | null;
  error?: string;
}

export async function performSandboxHealthCheck(url: string): Promise<HealthCheckResult> {
  if (!url || !url.startsWith('http')) {
    return { ok: false, statusCode: 0, latencyMs: 0, contentType: null, error: 'Invalid URL format' };
  }

  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500); // 3.5s timeout

  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'galx-ai-health-bot/1.0',
      },
    });

    clearTimeout(timeoutId);
    const latencyMs = Date.now() - startTime;
    const contentType = res.headers.get('content-type');

    return {
      ok: res.ok,
      statusCode: res.status,
      latencyMs,
      contentType,
    };
  } catch (err: any) {
    clearTimeout(timeoutId);
    const latencyMs = Date.now() - startTime;
    return {
      ok: false,
      statusCode: 0,
      latencyMs,
      contentType: null,
      error: err.name === 'AbortError' ? 'Health check timed out (3.5s limit)' : err.message,
    };
  }
}
