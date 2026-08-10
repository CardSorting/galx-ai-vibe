import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const pathname = url.pathname;
  const host = request.headers.get('host') || '';

  // Intercept `username.galx.ai` subdomains
  if (host.endsWith('.galx.ai') && !host.startsWith('www.')) {
    const subdomain = host.replace('.galx.ai', '').split('.')[0];
    if (subdomain && subdomain !== 'galx') {
      const rest = pathname.startsWith('/') ? pathname.substring(1) : pathname;
      url.pathname = rest ? `/u/${subdomain}/${rest}` : `/u/${subdomain}`;
      return NextResponse.rewrite(url);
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

      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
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
