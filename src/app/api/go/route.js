import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { SESSION_COOKIE, SESSION_DAYS, signSession, homeFor } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Private no-password link for limited (non-admin) users, e.g. the DM setter:
//   /api/go?u=arham&t=<HMAC-SHA256(AUTH_SECRET, "link:arham") as base64url>
// Opening it logs them in to their limited view. Admins must use the password login.
// To change the link, change AUTH_SECRET (this also logs everyone out).
function linkToken(username) {
  return createHmac('sha256', process.env.AUTH_SECRET || '').update(`link:${username}`).digest('base64url');
}

export async function GET(req) {
  const url = new URL(req.url);
  const username = (url.searchParams.get('u') || '').toLowerCase();
  const token = url.searchParams.get('t') || '';

  let users = [];
  try { users = JSON.parse(process.env.DASHBOARD_USERS || '[]'); } catch {}
  const user = users.find(u => u.username.toLowerCase() === username && u.role !== 'admin');

  const expected = Buffer.from(linkToken(username));
  const given = Buffer.from(token);
  if (!process.env.AUTH_SECRET || !user || expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  const session = await signSession({
    u: user.username,
    name: user.name || user.username,
    role: user.role,
    memberId: user.memberId || null,
    exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
  const res = NextResponse.redirect(new URL(homeFor(user.role), req.url));
  res.cookies.set(SESSION_COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return res;
}
