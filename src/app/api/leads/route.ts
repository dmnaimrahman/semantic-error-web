import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  createLead,
  deleteLead,
  getLeads,
  getSiteConfig,
  updateLeadStatus,
} from '@/lib/storage';
import { LeadInquiry } from '@/types/site';

async function sendLeadEmails(lead: LeadInquiry) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  try {
    const resend = new Resend(apiKey);
    const config = await getSiteConfig();
    const fromAddress =
      process.env.RESEND_FROM_EMAIL ||
      `${config.brand.name} <onboarding@resend.dev>`;
    const adminTo = process.env.RESEND_TO_EMAIL || config.brand.email;

    await Promise.allSettled([
      // 1. Notify agency owner
      resend.emails.send({
        from: fromAddress,
        to: [adminTo],
        replyTo: lead.email,
        subject: `New Project Inquiry: ${lead.name}${lead.company ? ` (${lead.company})` : ''}`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;background:#09090b;color:#fff;padding:24px;border-radius:12px;">
            <h2 style="margin:0 0 12px;color:#818cf8;">New Lead Inquiry — ${config.brand.name}</h2>
            <p style="margin:4px 0;"><strong>Name:</strong> ${lead.name}</p>
            <p style="margin:4px 0;"><strong>Email:</strong> ${lead.email}</p>
            <p style="margin:4px 0;"><strong>Company:</strong> ${lead.company || 'N/A'}</p>
            <p style="margin:4px 0;"><strong>Specialty:</strong> ${lead.specialty || 'N/A'}</p>
            <p style="margin:4px 0;"><strong>Estimated Budget:</strong> ${lead.budget || 'N/A'}</p>
            <hr style="border:none;border-top:1px solid #27272a;margin:16px 0;" />
            <p style="margin:4px 0;"><strong>Message:</strong></p>
            <p style="white-space:pre-line;color:#d4d4d8;">${lead.message}</p>
          </div>
        `,
      }),
      // 2. Confirmation email to client
      resend.emails.send({
        from: fromAddress,
        to: [lead.email],
        subject: `We received your inquiry — ${config.brand.name}`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;background:#09090b;color:#fff;padding:24px;border-radius:12px;">
            <h2 style="margin:0 0 12px;">Thanks for reaching out, ${lead.name}!</h2>
            <p style="color:#d4d4d8;line-height:1.6;">
              We've received your project inquiry regarding <strong>${lead.specialty || 'your project'}</strong>
              (${lead.budget || 'custom scope'}). Our team will review your goals and get back to you within 24 hours.
            </p>
            <p style="margin-top:20px;color:#a1a1aa;font-size:12px;">
              ${config.brand.name} · ${config.brand.location}
            </p>
          </div>
        `,
      }),
    ]);
  } catch (err) {
    console.error('Resend email error:', err);
  }
}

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
    await sendLeadEmails(newLead);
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
