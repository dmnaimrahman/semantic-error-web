import { AdminClient } from '@/components/admin/AdminClient';
import { isAdminAuthenticated, isUsingDefaultPassword } from '@/lib/auth';
import {
  getSiteConfig,
  getStorageBackend,
  isVercelReadOnlyWarning,
} from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const [config, authenticated] = await Promise.all([
    getSiteConfig(),
    isAdminAuthenticated(),
  ]);

  return (
    <AdminClient
      initialConfig={config}
      initialAuthenticated={authenticated}
      usingDefaultPassword={isUsingDefaultPassword()}
      storageBackend={getStorageBackend()}
      vercelWarning={isVercelReadOnlyWarning()}
    />
  );
}
