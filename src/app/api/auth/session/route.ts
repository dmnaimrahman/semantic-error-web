import { NextResponse } from 'next/server';
import { isAdminAuthenticated, isUsingDefaultPassword } from '@/lib/auth';
import { getStorageBackend, isVercelReadOnlyWarning } from '@/lib/storage';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    usingDefaultPassword: isUsingDefaultPassword(),
    storageBackend: getStorageBackend(),
    vercelWarning: isVercelReadOnlyWarning(),
  });
}
