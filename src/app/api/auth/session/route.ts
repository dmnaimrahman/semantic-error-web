import { NextResponse } from 'next/server';
import { getAuthenticatedAdminEmail } from '@/lib/auth';
import { getStorageBackend, isVercelReadOnlyWarning } from '@/lib/storage';

export async function GET() {
  const email = await getAuthenticatedAdminEmail();
  return NextResponse.json({
    authenticated: Boolean(email),
    email,
    storageBackend: getStorageBackend(),
    vercelWarning: isVercelReadOnlyWarning(),
  });
}
