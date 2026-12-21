import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import {
  getAuthenticatedAdminUser,
  userHasAnyPermission,
} from '@/lib/auth';
import {
  createLead,
  deleteLead,
  getLeads,
  getSiteConfig,
  updateLeadStatus,
} from '@/lib/storage';
import { LeadInquiry } from '@/types/site';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildAdminEmailHtml(lead: LeadInquiry, brandName: string): string {
  const safeName = escapeHtml(lead.name);
  const safeEmail = escapeHtml(lead.email);
  const safePhone = escapeHtml(lead.phone);
  const safeCompany = escapeHtml(lead.company || 'Not specified');
  const safeSpecialty = escapeHtml(lead.specialty || 'Not specified');
  const safeMessage = lead.message
    ? escapeHtml(lead.message).replace(/\n/g, '<br />')
    : 'No additional notes provided.';
  const submittedAt = new Date(lead.createdAt).toUTCString();

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background-color:#07070a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#07070a;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #27272a;">
          <tr>
            <td style="background-color:#000000;padding:28px 32px;border-bottom:3px solid #4f46e5;">
              <span style="display:inline-block;background-color:#4f46e5;color:#ffffff;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:4px 10px;border-radius:999px;">New Lead Inquiry</span>
              <h1 style="margin:12px 0 4px;font-size:22px;line-height:1.3;color:#ffffff;">${safeName} wants to work with ${escapeHtml(brandName)}</h1>
              <p style="margin:0;font-size:13px;color:#a1a1aa;">Received ${submittedAt}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;width:140px;">Name</td>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;">Email</td>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;font-weight:600;"><a href="mailto:${safeEmail}" style="color:#4f46e5;text-decoration:none;">${safeEmail}</a></td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;">Contact Number</td>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;font-weight:600;"><a href="tel:${safePhone.replace(/\s+/g, '')}" style="color:#111827;text-decoration:none;">${safePhone}</a></td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;">Company</td>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#111827;">${safeCompany}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;">Service Needed</td>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;font-weight:600;color:#4f46e5;">${safeSpecialty}</td>
                </tr>
              </table>

              <div style="margin-top:24px;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:18px;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#6b7280;">Project Goals &amp; Details</p>
                <p style="margin:0;font-size:14px;line-height:1.6;color:#1f2937;">${safeMessage}</p>
              </div>

              <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:24px;">
                <tr>
                  <td style="padding-right:10px;">
                    <a href="mailto:${safeEmail}?subject=Re:%20Your%20Project%20Inquiry%20with%20${encodeURIComponent(brandName)}" style="display:inline-block;background-color:#000000;color:#ffffff;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;padding:12px 20px;border-radius:8px;text-decoration:none;">Reply to Client</a>
                  </td>
                  <td>
                    <a href="https://www.semanticerror.digital/admin" style="display:inline-block;background-color:#4f46e5;color:#ffffff;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;padding:12px 20px;border-radius:8px;text-decoration:none;">Open Admin CRM</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
              Sent automatically by ${escapeHtml(brandName)} · semanticerror.digital
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildClientConfirmationHtml(
  lead: LeadInquiry,
  brandName: string,
  brandLocation: string
): string {
  const safeName = escapeHtml(lead.name);
  const safePhone = escapeHtml(lead.phone);
  const safeCompany = escapeHtml(lead.company || '');
  const safeSpecialty = escapeHtml(lead.specialty || 'Custom Strategy');

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background-color:#07070a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#07070a;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #27272a;">
          <tr>
            <td style="background-color:#000000;padding:32px;border-bottom:3px solid #4f46e5;">
              <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#818cf8;">${escapeHtml(brandName)}</p>
              <h1 style="margin:10px 0 6px;font-size:24px;line-height:1.25;color:#ffffff;">We've received your inquiry, ${safeName}.</h1>
              <p style="margin:0;font-size:14px;color:#a1a1aa;">Our team is reviewing your goals and will reply within 24 hours.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:#374151;">
                Thank you for reaching out to <strong>${escapeHtml(brandName)}</strong>. Here is a quick summary of what you shared with us:
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:16px;font-size:13px;">
                <tr>
                  <td style="padding:6px 0;color:#6b7280;width:140px;">Contact Number</td>
                  <td style="padding:6px 0;font-weight:600;color:#111827;">${safePhone}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;color:#6b7280;">Service Requested</td>
                  <td style="padding:6px 0;font-weight:600;color:#111827;">${safeSpecialty}</td>
                </tr>
                ${safeCompany ? `<tr>
                  <td style="padding:6px 0;color:#6b7280;">Company / Brand</td>
                  <td style="padding:6px 0;font-weight:600;color:#111827;">${safeCompany}</td>
                </tr>` : ''}
              </table>

              <h2 style="margin:26px 0 12px;font-size:15px;font-weight:700;color:#111827;">What Happens Next</h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;color:#4b5563;line-height:1.55;">
                <tr>
                  <td style="padding:6px 0;vertical-align:top;width:28px;font-weight:700;color:#4f46e5;">01</td>
                  <td style="padding:6px 0;"><strong>Discovery &amp; Requirement Review:</strong> We carefully review your project goals, target audience, and the exact solution you need.</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;vertical-align:top;font-weight:700;color:#4f46e5;">02</td>
                  <td style="padding:6px 0;"><strong>20-Minute Strategy Call:</strong> We meet to understand your requirements in detail, align on timeline, and prepare a tailored budget &amp; scope (UK &amp; US timezone friendly).</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;vertical-align:top;font-weight:700;color:#4f46e5;">03</td>
                  <td style="padding:6px 0;"><strong>Execution &amp; Launch:</strong> Transparent weekly milestones with full source code and asset ownership.</td>
                </tr>
              </table>

              <div style="margin-top:26px;">
                <a href="https://www.semanticerror.digital/case-studies" style="display:inline-block;background-color:#000000;color:#ffffff;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;padding:12px 22px;border-radius:8px;text-decoration:none;">Explore Our Case Studies</a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:18px 32px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
              <strong style="color:#111827;">${escapeHtml(brandName)}</strong> · ${escapeHtml(brandLocation)}<br />
              <a href="https://www.semanticerror.digital" style="color:#4f46e5;text-decoration:none;">www.semanticerror.digital</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendLeadEmails(lead: LeadInquiry) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  try {
    const resend = new Resend(apiKey);
    const config = await getSiteConfig();
    const fromAddress =
      process.env.RESEND_FROM_EMAIL ||
      `${config.brand.name} <hello@semanticerror.digital>`;
    const adminTo =
      process.env.RESEND_TO_EMAIL || 'semanticerrorlu@gmail.com';

    await Promise.allSettled([
      resend.emails.send({
        from: fromAddress,
        to: [adminTo],
        replyTo: lead.email,
        subject: `New Inquiry: ${lead.name}${lead.company ? ` (${lead.company})` : ''} · ${lead.specialty || 'Project'}`,
        html: buildAdminEmailHtml(lead, config.brand.name),
      }),
      resend.emails.send({
        from: fromAddress,
        to: [lead.email],
        replyTo: adminTo,
        subject: `We received your inquiry — ${config.brand.name}`,
        html: buildClientConfirmationHtml(
          lead,
          config.brand.name,
          config.brand.location
        ),
      }),
    ]);
  } catch (err) {
    console.error('Resend email error:', err);
  }
}

export async function GET() {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, ['leads', 'dashboard'])) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const leads = await getLeads();
  return NextResponse.json({ leads });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<LeadInquiry>;
    const name = body.name?.trim();
    const email = body.email?.trim();
    const phone = body.phone?.trim() || '';
    const message = body.message?.trim() || '';

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: 'Name, email, and international contact number are required.' },
        { status: 400 }
      );
    }

    const normalizedPhone = phone.replace(/[\s\-().]/g, '');
    if (!/^\+[1-9]\d{6,14}$/.test(normalizedPhone)) {
      return NextResponse.json(
        {
          error:
            'Please provide a valid international contact number starting with + and country code (e.g., +447700900123).',
        },
        { status: 400 }
      );
    }

    const newLead: LeadInquiry = {
      id: `lead-${Date.now()}`,
      name,
      email,
      phone,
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
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, ['leads', 'dashboard'])) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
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
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, ['leads', 'dashboard'])) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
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
