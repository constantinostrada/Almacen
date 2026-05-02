/**
 * Middleware — Auth gate
 *
 * Runs on the Edge runtime before every matched request. Protects all
 * application routes except `/login` and the authentication endpoints
 * (`/api/auth/login`, `/api/auth/logout`).
 *
 * - Browser requests without a valid session are redirected to `/login`,
 *   with the original path preserved in a `?from=` query string.
 * - API requests without a valid session receive a 401 JSON response.
 * - Authenticated users hitting `/login` are redirected to `/`.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { SESSION_COOKIE_NAME, verifySessionToken } from '@/interfaces/http/auth';

const PUBLIC_PATHS: readonly string[] = ['/login', '/api/auth/login', '/api/auth/logout'];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function isApiPath(pathname: string): boolean {
  return pathname.startsWith('/api/');
}

export async function middleware(req: NextRequest): Promise<NextResponse> {
  const { pathname, search } = req.nextUrl;

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // Authenticated user visiting the login page → bounce to home
  if (pathname === '/login' && session) {
    const url = req.nextUrl.clone();
    url.pathname = '/';
    url.search = '';
    return NextResponse.redirect(url);
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  if (session) {
    return NextResponse.next();
  }

  // Unauthenticated — decide how to reject based on request kind
  if (isApiPath(pathname)) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } },
      { status: 401 },
    );
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = '/login';
  loginUrl.search = `?from=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(loginUrl);
}

/**
 * Matcher — runs on everything except Next.js internals and static assets.
 * Public assets in `/public` (e.g. favicon.svg) are excluded by the regex
 * so they load even on the login screen.
 */
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.svg|favicon\\.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|css|js|map)).*)',
  ],
};
