import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'se_admin_session';

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'admin123';
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SECRET ||
    `${getAdminPassword()}-semantic-error-signing-secret`
  );
}

export function isUsingDefaultPassword(): boolean {
  return !process.env.ADMIN_PASSWORD;
}

export function verifyPassword(input: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const issuedAt = Date.now().toString();
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(issuedAt)
    .digest('hex');
  return `${issuedAt}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [issuedAt, sig] = parts;
  const ts = Number(issuedAt);
  if (!Number.isFinite(ts)) return false;
  // Valid for 7 days
  if (Date.now() - ts > 7 * 24 * 60 * 60 * 1000) return false;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(issuedAt)
    .digest('hex');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
