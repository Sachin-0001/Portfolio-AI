import { NextRequest, NextResponse } from 'next/server';
import {
  cookieOptions,
  createSession,
  OWNER_GITHUB_ID,
  SESSION_COOKIE,
  SESSION_SECONDS,
  signInConfigured,
  STATE_COOKIE,
} from '@/lib/session';

async function githubId(code: string): Promise<unknown> {
  const signal = AbortSignal.timeout(10_000);
  const exchange = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code }),
    cache: 'no-store',
    signal,
  });
  const { access_token } = await exchange.json();
  if (!access_token) throw new Error('GitHub did not accept the sign-in code');
  const user = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${access_token}`, Accept: 'application/vnd.github+json' },
    cache: 'no-store',
    signal,
  });
  if (!user.ok) throw new Error(`GitHub profile returned ${user.status}`);
  return (await user.json()).id;
}

export async function GET(request: NextRequest) {
  const back = (error?: string) => {
    const response = NextResponse.redirect(new URL(error ? `/admin?error=${error}` : '/admin', request.url));
    response.cookies.delete(STATE_COOKIE);
    return response;
  };

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  if (!signInConfigured()) return back('setup');
  // The state must match the cookie from this browser's own sign-in attempt
  if (!code || !state || state !== request.cookies.get(STATE_COOKIE)?.value) return back('failed');

  try {
    if ((await githubId(code)) !== OWNER_GITHUB_ID) return back('denied');
  } catch (error) {
    console.error('Sign-in failed:', error instanceof Error ? error.message : 'unknown error');
    return back('failed');
  }
  const response = back();
  response.cookies.set(SESSION_COOKIE, createSession(), { ...cookieOptions, maxAge: SESSION_SECONDS });
  return response;
}
