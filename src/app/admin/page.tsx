import type { Metadata } from 'next';
import { AdminClient } from '@/components/admin/AdminClient';
import { getAuthenticatedAdminUser } from '@/lib/auth';
import {
  getSiteConfig,
  getStorageBackend,
  isVercelReadOnlyWarning,
} from '@/lib/storage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin CRM & Control Center',
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; email?: string }>;
}) {
  const [config, adminUser, query] = await Promise.all([
    getSiteConfig(),
    getAuthenticatedAdminUser(),
    searchParams,
  ]);

  return (
    <AdminClient
      initialConfig={config}
      initialAuthenticated={Boolean(adminUser)}
      initialAdminEmail={adminUser?.email || ''}
      initialUserRole={adminUser?.role || 'admin'}
      initialUserPermissions={adminUser?.permissions || []}
      initialAuthError={query.error || ''}
      initialDeniedEmail={query.email || ''}
      googleConfigured={Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      )}
      storageBackend={getStorageBackend()}
      vercelWarning={isVercelReadOnlyWarning()}
    />
  );
}
