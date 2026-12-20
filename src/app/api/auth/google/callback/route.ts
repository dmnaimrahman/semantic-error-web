import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, createSessionToken } from '@/lib/auth';
import { isEmailAuthorizedAdmin } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const oauthError = url.searchParams.get('error');

  if (oauthError || !code || !state) {
    return NextResponse.redirect(`${origin}/admin?error=oauth_cancelled`);
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get('se_oauth_state')?.value;
  if (!savedState || savedState !== state) {
    return NextResponse.redirect(`${origin}/admin?error=invalid_state`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${origin}/admin?error=google_not_configured`
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
    };

    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(`${origin}/admin?error=token_exchange_failed`);
    }

    const userRes = await fetch(
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    const userData = (await userRes.json()) as {
      email?: string;
      email_verified?: boolean;
    };

    const email = userData.email?.trim().toLowerCase() || '';
    if (!email || !userData.email_verified) {
      return NextResponse.redirect(`${origin}/admin?error=unverified_email`);
    }

    const authorized = await isEmailAuthorizedAdmin(email);
    if (!authorized) {
      const denyRes = NextResponse.redirect(
        `${origin}/admin?error=unauthorized&email=${encodeURIComponent(email)}`
      );
      denyRes.cookies.delete('se_oauth_state');
      return denyRes;
    }

    const sessionToken = createSessionToken(email);
    const res = NextResponse.redirect(`${origin}/admin`);
    res.cookies.delete('se_oauth_state');
    res.cookies.set(ADMIN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.redirect(`${origin}/admin?error=oauth_failed`);
  }
}
