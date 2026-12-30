// Server only: the owner's sign-in. GitHub proves who is signing in; a signed cookie remembers it.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

// github.com/Sachin-0001 by its numeric id: a username can be renamed and taken by someone else, an id can't
export const OWNER_GITHUB_ID = 168210869;

export const SESSION_COOKIE = 'blog_session';
export const STATE_COOKIE = 'blog_oauth_state';
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

/** Undefined unless a long enough secret is set, which leaves sign-in switched off. */
function secret(): string | undefined {
  const value = process.env.SESSION_SECRET;
  return value && value.length >= 32 ? value : undefined;
}

export const signInConfigured = () =>
  Boolean(secret() && process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);

const sign = (payload: string, key: string) => createHmac('sha256', key).update(payload).digest('base64url');

export function createSession(now = Date.now()): string {
  const key = secret();
  if (!key) throw new Error('SESSION_SECRET is not set');
  const payload = `${OWNER_GITHUB_ID}.${now + SESSION_SECONDS * 1000}`;
  return `${payload}.${sign(payload, key)}`;
}

export function validSession(token: string | undefined, now = Date.now()): boolean {
  const key = secret();
  const parts = token?.split('.');
  if (!key || parts?.length !== 3) return false;
  const [id, expires, signature] = parts;
  const expected = Buffer.from(sign(`${id}.${expires}`, key));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  return id === String(OWNER_GITHUB_ID) && Number(expires) > now;
}

export async function isOwner(): Promise<boolean> {
  return validSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Every route that changes something starts with this. Returns the refusal to send, or null to go ahead. */
export async function refuseUnlessOwner(request: NextRequest): Promise<NextResponse | null> {
  if (!(await isOwner())) return NextResponse.json({ error: 'Sign in to do that.' }, { status: 401 });
  // Browsers always send Origin on writes, so another site can't make the owner's browser do this
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) {
    return NextResponse.json({ error: 'That request came from another site.' }, { status: 403 });
  }
  return null;
}
