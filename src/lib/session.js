// Signed session cookie, readable in middleware (Edge) and in server components.
// Format: base64url(JSON payload) + "." + base64url(HMAC-SHA256(payload, AUTH_SECRET))

export const SESSION_COOKIE = 'mes_session';
export const SESSION_DAYS = 30;

// Pages each role may open. Admin sees everything.
// Setter (DM setter) sees only their own entries and the report form.
export const ROLE_PAGES = {
  admin: null, // null = all pages
  setter: ['/entries', '/submit'],
};

export function canOpen(role, pathname) {
  const allowed = ROLE_PAGES[role];
  if (allowed === undefined) return false;
  if (allowed === null) return true;
  return allowed.some(p => pathname === p || pathname.startsWith(p + '/'));
}

export function homeFor(role) {
  return role === 'admin' ? '/' : '/entries';
}

const enc = new TextEncoder();

function b64url(bytes) {
  let s = '';
  bytes.forEach(b => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(str) {
  const s = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}

async function hmac(data) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not set');
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export async function signSession(payload) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = b64url(await hmac(body));
  return `${body}.${sig}`;
}

export async function verifySession(token) {
  try {
    if (!token || !token.includes('.')) return null;
    const [body, sig] = token.split('.');
    const expected = b64url(await hmac(body));
    if (expected.length !== sig.length) return null;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
    if (diff !== 0) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body)));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
