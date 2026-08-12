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
  'developer',
  'dashboard',
  'help',
  'docs',
  'static',
  'widget',
  'og',
  'app',
  'apps',
]);

import { LumiUrlSchema } from '@/lib/lumi/url-schema';

export async function middleware(request: NextRequest) {
  // First, update and refresh Supabase auth session cookies
  const { response: sessionResponse, user } = await updateSession(request);

  const url = request.nextUrl.clone();
  const pathname = url.pathname;
  const searchParams = url.searchParams;
  const host = request.headers.get('host') || '';

  // Intercept legacy auth routes /login and /signup -> redirect to modern /auth/login and /auth/signup
  if (pathname === '/login') {
    const rawRedirect = searchParams.get('redirect');
    const cleanRedirect = LumiUrlSchema.sanitizeRedirectUrl(rawRedirect, '');
    const redirectUrl = new URL('/auth/login', request.url);
    if (cleanRedirect) redirectUrl.searchParams.set('redirect', cleanRedirect);
    return NextResponse.redirect(redirectUrl, 308);
  }
  if (pathname === '/signup') {
    const rawRedirect = searchParams.get('redirect');
    const cleanRedirect = LumiUrlSchema.sanitizeRedirectUrl(rawRedirect, '');
    const redirectUrl = new URL('/auth/signup', request.url);
    if (cleanRedirect) redirectUrl.searchParams.set('redirect', cleanRedirect);
    return NextResponse.redirect(redirectUrl, 308);
  }

  // Hardened Security: If user is ALREADY authenticated and visiting auth pages, redirect to /account or target
  if (user && (pathname === '/auth/login' || pathname === '/auth/signup')) {
    const rawRedirect = searchParams.get('redirect');
    const cleanRedirect = LumiUrlSchema.sanitizeRedirectUrl(rawRedirect, '/account');
    return NextResponse.redirect(new URL(cleanRedirect, request.url));
  }

  // Hardened Security: Protect private account management routes if unauthenticated
  if (!user && pathname.startsWith('/account')) {
    const isSupabaseLive = process.env.NEXT_PUBLIC_SUPABASE_URL && !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-supabase-project-ref');
    if (isSupabaseLive) {
      url.pathname = '/auth/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }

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
