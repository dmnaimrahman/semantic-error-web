import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  createLead,
  deleteLead,
  getLeads,
  updateLeadStatus,
} from '@/lib/storage';
import { LeadInquiry } from '@/types/site';

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const leads = await getLeads();
  return NextResponse.json({ leads });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<LeadInquiry>;
    const name = body.name?.trim();
    const email = body.email?.trim();
    const message = body.message?.trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and project details are required.' },
        { status: 400 }
      );
    }

    const newLead: LeadInquiry = {
      id: `lead-${Date.now()}`,
      name,
      email,
      company: body.company?.trim() || '',
      specialty: body.specialty?.trim() || '',
      budget: body.budget?.trim() || '',
      message,
      createdAt: new Date().toISOString(),
      status: 'new',
    };

    await createLead(newLead);
    return NextResponse.json({ ok: true, lead: newLead }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to submit inquiry';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      id?: string;
      status?: LeadInquiry['status'];
    };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: 'Missing id or status' }, { status: 400 });
    }
    const updated = await updateLeadStatus(body.id, body.status);
    return NextResponse.json({ ok: true, leads: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to update lead';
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
    const filtered = await deleteLead(id);
    return NextResponse.json({ ok: true, leads: filtered });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to delete lead';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
