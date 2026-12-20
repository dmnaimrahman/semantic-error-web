import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import {
  getAdminUserByEmail,
  isEmailAuthorizedAdmin,
} from '@/lib/storage';
import { AdminTab, AdminUser } from '@/types/site';

export const ADMIN_COOKIE_NAME = 'se_admin_session';

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'semantic-error-default-signing-secret'
  );
}

export function createSessionToken(email: string): string {
  const cleanEmail = email.trim().toLowerCase();
  const issuedAt = Date.now().toString();
  const payload = `${cleanEmail}|${issuedAt}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  const encodedPayload = Buffer.from(payload, 'utf-8').toString('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { valid: boolean; email: string | null } {
  if (!token) return { valid: false, email: null };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false, email: null };
  const [encodedPayload, sig] = parts;

  try {
    const payload = Buffer.from(encodedPayload, 'base64url').toString('utf-8');
    const [email, issuedAt] = payload.split('|');
    if (!email || !issuedAt) return { valid: false, email: null };

    const ts = Number(issuedAt);
    if (!Number.isFinite(ts)) return { valid: false, email: null };
    // Valid for 7 days
    if (Date.now() - ts > 7 * 24 * 60 * 60 * 1000) {
      return { valid: false, email: null };
    }

    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payload)
      .digest('hex');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { valid: false, email: null };
    }
    return { valid: true, email };
  } catch {
    return { valid: false, email: null };
  }
}

export async function getAuthenticatedAdminUser(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const parsed = verifySessionToken(token);
  if (!parsed.valid || !parsed.email) return null;

  return getAdminUserByEmail(parsed.email);
}

export async function getAuthenticatedAdminEmail(): Promise<string | null> {
  const user = await getAuthenticatedAdminUser();
  return user ? user.email : null;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const email = await getAuthenticatedAdminEmail();
  return Boolean(email);
}

export function userHasAnyPermission(
  user: AdminUser | null,
  requiredTabs: AdminTab[]
): boolean {
  if (!user) return false;
  if (user.role === 'owner') return true;
  const perms = user.permissions || [];
  return requiredTabs.some((t) => perms.includes(t));
}
