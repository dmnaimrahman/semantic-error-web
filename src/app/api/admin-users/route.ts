import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdminUser,
  userHasAnyPermission,
} from '@/lib/auth';
import {
  getAdminUsers,
  PRIMARY_OWNER_EMAIL,
  saveAdminUsers,
} from '@/lib/storage';
import { AdminTab, AdminUser } from '@/types/site';

export const dynamic = 'force-dynamic';

const DEFAULT_ADMIN_TABS: AdminTab[] = ['dashboard', 'leads'];

export async function GET() {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, ['users'])) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const users = await getAdminUsers();
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, ['users'])) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      email?: string;
      permissions?: AdminTab[];
    };
    const cleanEmail = body.email?.trim().toLowerCase() || '';

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid Google email address.' },
        { status: 400 }
      );
    }

    const users = await getAdminUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return NextResponse.json(
        { error: 'This email is already authorized.' },
        { status: 400 }
      );
    }

    const permissions =
      Array.isArray(body.permissions) && body.permissions.length > 0
        ? body.permissions
        : DEFAULT_ADMIN_TABS;

    const newUser: AdminUser = {
      email: cleanEmail,
      role: 'admin',
      permissions,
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

export async function PUT(req: Request) {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, ['users'])) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      email?: string;
      permissions?: AdminTab[];
    };
    const cleanEmail = body.email?.trim().toLowerCase() || '';
    if (!cleanEmail) {
      return NextResponse.json({ error: 'Missing email' }, { status: 400 });
    }
    if (cleanEmail === PRIMARY_OWNER_EMAIL) {
      return NextResponse.json(
        { error: 'Primary owner always has full access.' },
        { status: 400 }
      );
    }

    const users = await getAdminUsers();
    const updated = users.map((u) =>
      u.email.toLowerCase() === cleanEmail
        ? {
            ...u,
            permissions: Array.isArray(body.permissions) ? body.permissions : [],
          }
        : u
    );
    await saveAdminUsers(updated);
    return NextResponse.json({ ok: true, users: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to update permissions';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, ['users'])) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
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
