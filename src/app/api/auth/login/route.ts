import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error:
        'Password/email-only login is disabled. Use Continue with Google (/api/auth/google).',
    },
    { status: 403 }
  );
}
