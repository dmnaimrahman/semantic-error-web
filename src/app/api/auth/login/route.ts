import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, createSessionToken } from '@/lib/auth';
import { isEmailAuthorizedAdmin } from '@/lib/storage';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string };
    const cleanEmail = body.email?.trim().toLowerCase() || '';

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid Gmail address.' },
        { status: 400 }
      );
    }

    const authorized = await isEmailAuthorizedAdmin(cleanEmail);
    if (!authorized) {
      return NextResponse.json(
        {
          error:
            'This Gmail is not authorized. Ask the owner to add your Gmail in Admin Users.',
        },
        { status: 403 }
      );
    }

    const token = createSessionToken(cleanEmail);
    const res = NextResponse.json({ ok: true, email: cleanEmail });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
