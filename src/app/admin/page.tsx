import { AdminClient } from '@/components/admin/AdminClient';
import { getAuthenticatedAdminEmail } from '@/lib/auth';
import {
  getSiteConfig,
  getStorageBackend,
  isVercelReadOnlyWarning,
} from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const [config, adminEmail] = await Promise.all([
    getSiteConfig(),
    getAuthenticatedAdminEmail(),
  ]);

  return (
    <AdminClient
      initialConfig={config}
      initialAuthenticated={Boolean(adminEmail)}
      initialAdminEmail={adminEmail || ''}
      storageBackend={getStorageBackend()}
      vercelWarning={isVercelReadOnlyWarning()}
    />
  );
}
