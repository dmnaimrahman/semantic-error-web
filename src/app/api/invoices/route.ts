import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdminUser,
  userHasAnyPermission,
} from '@/lib/auth';
import { getInvoiceByCode, getInvoices, saveInvoices } from '@/lib/storage';
import { AdminTab, Invoice } from '@/types/site';

async function requireInvoiceAccess(tabs: AdminTab[]) {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, tabs)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return null;
}

export const dynamic = 'force-dynamic';

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');

  if (code) {
    const invoice = await getInvoiceByCode(code);
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }
    return NextResponse.json({ invoice });
  }

  const denied = await requireInvoiceAccess(['invoices', 'dashboard']);
  if (denied) return denied;

  const invoices = await getInvoices();
  return NextResponse.json({ invoices });
}

export async function POST(req: Request) {
  const denied = await requireInvoiceAccess(['invoices', 'dashboard']);
  if (denied) return denied;

  try {
    const body = (await req.json()) as Partial<Invoice>;
    const invoices = await getInvoices();

    const code = (body.code || generateCode()).toUpperCase();
    const nextNum = String(invoices.length + 1).padStart(3, '0');
    const invoiceNumber =
      body.invoiceNumber?.trim() ||
      `INV-${new Date().getFullYear()}-${nextNum}`;

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      code,
      invoiceNumber,
      clientId: body.clientId || '',
      clientName: body.clientName?.trim() || 'Client Name',
      clientEmail: body.clientEmail?.trim() || '',
      clientCompany: body.clientCompany?.trim() || '',
      clientAddress: body.clientAddress?.trim() || '',
      currency: body.currency || 'USD',
      status: body.status || 'draft',
      issueDate: body.issueDate || new Date().toISOString().slice(0, 10),
      dueDate:
        body.dueDate ||
        new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      items: Array.isArray(body.items) ? body.items : [],
      discount: Number(body.discount) || 0,
      taxPercent: Number(body.taxPercent) || 0,
      notes: body.notes || '',
      paymentTerms:
        body.paymentTerms ||
        'Payment due within 14 days via Bank Transfer / Wise / Stripe.',
      createdAt: new Date().toISOString(),
    };

    const updated = [newInvoice, ...invoices];
    await saveInvoices(updated);
    return NextResponse.json({ ok: true, invoice: newInvoice, invoices: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to create invoice';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const denied = await requireInvoiceAccess(['invoices', 'dashboard']);
  if (denied) return denied;

  try {
    const body = (await req.json()) as Invoice;
    if (!body.id) {
      return NextResponse.json({ error: 'Missing invoice id' }, { status: 400 });
    }
    const invoices = await getInvoices();
    const updated = invoices.map((inv) => (inv.id === body.id ? body : inv));
    await saveInvoices(updated);
    return NextResponse.json({ ok: true, invoice: body, invoices: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to update invoice';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const denied = await requireInvoiceAccess(['invoices', 'dashboard']);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }
    const invoices = await getInvoices();
    const filtered = invoices.filter((inv) => inv.id !== id);
    await saveInvoices(filtered);
    return NextResponse.json({ ok: true, invoices: filtered });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to delete invoice';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
