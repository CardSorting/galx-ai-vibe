import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

const RESERVED_HANDLES = new Set([
  'api',
  'studio',
  'create',
  'new',
  'build',
  'v',
  'u',
  'account',
  'settings',
  'admin',
  'auth',
  'login',
  'signup',
  'explore',
  'trending',
  'dashboard',
  'help',
  'docs',
  'static',
  'widget',
  'og',
  'app',
  'apps',
]);

export async function middleware(request: NextRequest) {
  // First, update and refresh Supabase auth session cookies
  const sessionResponse = await updateSession(request);

  const url = request.nextUrl.clone();
  const pathname = url.pathname;
  const host = request.headers.get('host') || '';

  // Intercept `username.galx.ai` subdomains
  if (host.endsWith('.galx.ai') && !host.startsWith('www.')) {
    const subdomain = host.replace('.galx.ai', '').split('.')[0];
    if (subdomain && subdomain !== 'galx' && !RESERVED_HANDLES.has(subdomain.toLowerCase())) {
      const rest = pathname.startsWith('/') ? pathname.substring(1) : pathname;
      url.pathname = rest ? `/u/${subdomain}/${rest}` : `/u/${subdomain}`;
      const res = NextResponse.rewrite(url);
      sessionResponse.headers.forEach((val, key) => res.headers.set(key, val));
      return res;
    }
  }

  // Intercept `@username` vanity handles (e.g., /@alex_dev or /@alex_dev/retro-canvas-game)
  if (pathname.startsWith('/@')) {
    const handleAndPath = pathname.substring(2); // Strip /@
    const parts = handleAndPath.split('/').filter(Boolean);

    if (parts.length > 0) {
      const username = parts[0];
      const rest = parts.slice(1).join('/');

      // Rewrite internally to /u/[username] while keeping /@[username] in browser URL bar
      const targetPath = rest ? `/u/${username}/${rest}` : `/u/${username}`;
      url.pathname = targetPath;

      const res = NextResponse.rewrite(url);
      sessionResponse.headers.forEach((val, key) => res.headers.set(key, val));
      return res;
    }
  }

  // Intercept direct user handle vanity routes (e.g. /alex_dev or /alex_dev/synth-app)
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length > 0) {
    const firstSegment = parts[0].toLowerCase();
    // If first segment is NOT reserved and NOT starting with special prefixes/files
    if (
      !RESERVED_HANDLES.has(firstSegment) &&
      !firstSegment.startsWith('_') &&
      !firstSegment.includes('.')
    ) {
      const username = parts[0];
      const rest = parts.slice(1).join('/');

      const targetPath = rest ? `/u/${username}/${rest}` : `/u/${username}`;
      url.pathname = targetPath;

      const res = NextResponse.rewrite(url);
      sessionResponse.headers.forEach((val, key) => res.headers.set(key, val));
      return res;
    }
  }

  return sessionResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api (API routes)
     */
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
};
