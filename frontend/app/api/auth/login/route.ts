import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { cookieOptions, signInConfigured, STATE_COOKIE } from '@/lib/session';

export async function GET(request: NextRequest) {
  if (!signInConfigured()) return NextResponse.redirect(new URL('/admin?error=setup', request.url));

  const state = randomBytes(24).toString('base64url');
  // No scope: only the public profile is needed, to read the account id
  const query = new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID!, state, allow_signup: 'false' });
  const response = NextResponse.redirect(`https://github.com/login/oauth/authorize?${query}`);
  response.cookies.set(STATE_COOKIE, state, { ...cookieOptions, maxAge: 600 });
  return response;
}
