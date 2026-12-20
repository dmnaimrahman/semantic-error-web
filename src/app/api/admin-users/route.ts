import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  getAdminUsers,
  PRIMARY_OWNER_EMAIL,
  saveAdminUsers,
} from '@/lib/storage';
import { AdminUser } from '@/types/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const users = await getAdminUsers();
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { email?: string };
    const cleanEmail = body.email?.trim().toLowerCase() || '';

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid Gmail address.' },
        { status: 400 }
      );
    }

    const users = await getAdminUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return NextResponse.json(
        { error: 'This Gmail is already authorized.' },
        { status: 400 }
      );
    }

    const newUser: AdminUser = {
      email: cleanEmail,
      role: 'admin',
      addedAt: new Date().toISOString(),
    };
    const updated = [...users, newUser];
    await saveAdminUsers(updated);
    return NextResponse.json({ ok: true, users: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to add admin user';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email')?.trim().toLowerCase() || '';
    if (!email) {
      return NextResponse.json({ error: 'Missing email' }, { status: 400 });
    }
    if (email === PRIMARY_OWNER_EMAIL) {
      return NextResponse.json(
        { error: 'Cannot remove the primary owner Gmail.' },
        { status: 400 }
      );
    }

    const users = await getAdminUsers();
    const filtered = users.filter((u) => u.email.toLowerCase() !== email);
    await saveAdminUsers(filtered);
    return NextResponse.json({ ok: true, users: filtered });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to remove admin user';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
