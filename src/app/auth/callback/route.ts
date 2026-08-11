import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  // Next destination parameter sanitized to prevent open redirect vulnerability
  const rawNext = searchParams.get('next') || searchParams.get('redirect');
  const next = LumiUrlSchema.sanitizeRedirectUrl(rawNext, '/account');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host');
      const isLocalEnv = process.env.NODE_ENV === 'development';

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // Return the user to an error page or homepage if auth code exchange failed
  return NextResponse.redirect(`${origin}/?auth_error=could_not_exchange_code`);
}
