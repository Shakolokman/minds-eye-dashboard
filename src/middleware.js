import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession, canOpen, homeFor } from '@/lib/session';

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === '/login') {
    if (session) return NextResponse.redirect(new URL(homeFor(session.role), req.url));
    return NextResponse.next();
  }

  // Submit Report stays open without a login, so triagers (Dan, Chris) can keep
  // submitting from their usual link.
  if (!session && pathname === '/submit') return NextResponse.next();

  if (!session) {
    const url = new URL('/login', req.url);
    if (pathname !== '/') url.searchParams.set('next', pathname + search);
    return NextResponse.redirect(url);
  }

  if (!canOpen(session.role, pathname)) {
    return NextResponse.redirect(new URL(homeFor(session.role), req.url));
  }

  return NextResponse.next();
}

// Pages only. API routes (webhooks, cron, login) and static files are not gated here;
// webhooks and cron check their own secrets.
export const config = {
  matcher: ['/((?!api/|_next/|favicon|logo|.*\\.(?:png|jpg|jpeg|svg|ico|webp|gif|txt|xml|json)$).*)'],
};
