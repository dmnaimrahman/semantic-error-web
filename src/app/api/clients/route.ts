import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { getClients, saveClients } from '@/lib/storage';
import { ClientRecord } from '@/types/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const clients = await getClients();
  return NextResponse.json({ clients });
}

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<ClientRecord>;
    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { error: 'Client name and email are required.' },
        { status: 400 }
      );
    }

    const clients = await getClients();
    const newClient: ClientRecord = {
      id: `cli-${Date.now()}`,
      name: body.name.trim(),
      email: body.email.trim(),
      company: body.company?.trim() || '',
      phone: body.phone?.trim() || '',
      country: body.country?.trim() || 'UK / USA',
      notes: body.notes?.trim() || '',
      createdAt: new Date().toISOString(),
    };
    const updated = [newClient, ...clients];
    await saveClients(updated);
    return NextResponse.json({ ok: true, client: newClient, clients: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to create client';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as ClientRecord;
    if (!body.id) {
      return NextResponse.json({ error: 'Missing client id' }, { status: 400 });
    }
    const clients = await getClients();
    const updated = clients.map((c) => (c.id === body.id ? body : c));
    await saveClients(updated);
    return NextResponse.json({ ok: true, clients: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to update client';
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
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }
    const clients = await getClients();
    const filtered = clients.filter((c) => c.id !== id);
    await saveClients(filtered);
    return NextResponse.json({ ok: true, clients: filtered });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to delete client';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
