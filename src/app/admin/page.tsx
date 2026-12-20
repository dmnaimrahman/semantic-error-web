import { AdminClient } from '@/components/admin/AdminClient';
import { getAuthenticatedAdminEmail } from '@/lib/auth';
import {
  getSiteConfig,
  getStorageBackend,
  isVercelReadOnlyWarning,
} from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; email?: string }>;
}) {
  const [config, adminEmail, query] = await Promise.all([
    getSiteConfig(),
    getAuthenticatedAdminEmail(),
    searchParams,
  ]);

  return (
    <AdminClient
      initialConfig={config}
      initialAuthenticated={Boolean(adminEmail)}
      initialAdminEmail={adminEmail || ''}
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
