import { NextResponse } from 'next/server';
import { scryptSync, timingSafeEqual } from 'crypto';
import { SESSION_COOKIE, SESSION_DAYS, signSession, homeFor } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// DASHBOARD_USERS (Vercel env var) is a JSON array:
// [{ "username": "shako", "name": "Shako", "role": "admin", "hash": "scrypt:<saltHex>:<hashHex>" },
//  { "username": "arham", "name": "Arham", "role": "setter", "memberId": "<team_members.id>", "hash": "..." }]
function loadUsers() {
  try {
    return JSON.parse(process.env.DASHBOARD_USERS || '[]');
  } catch {
    return [];
  }
}

function checkPassword(password, stored) {
  // Accept "scrypt:salt:hash" and the older "scrypt$salt$hash".
  const [algo, saltHex, hashHex] = String(stored || '').split(/[:$]/);
  if (algo !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(expected, actual);
}

export async function POST(req) {
  const { username, password, next } = await req.json().catch(() => ({}));
  const user = loadUsers().find(u => u.username.toLowerCase() === String(username || '').trim().toLowerCase());

  if (!user || !password || !checkPassword(String(password), user.hash)) {
    await new Promise(r => setTimeout(r, 600));
    return NextResponse.json({ error: 'Wrong username or password' }, { status: 401 });
  }

  const token = await signSession({
    u: user.username,
    name: user.name || user.username,
    role: user.role,
    memberId: user.memberId || null,
    exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  });

  const safeNext = typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : null;
  const res = NextResponse.json({ ok: true, redirect: safeNext || homeFor(user.role) });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return res;
}
