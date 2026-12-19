'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FilePlus2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { calculateInvoiceTotals, formatMoney } from '@/lib/invoiceUtils';
import {
  ClientRecord,
  CurrencyCode,
  Invoice,
  InvoiceItem,
  Specialty,
} from '@/types/site';

interface InvoicesManagerProps {
  invoices: Invoice[];
  setInvoices: (list: Invoice[]) => void;
  clients: ClientRecord[];
  specialties: Specialty[];
  notify: (type: 'ok' | 'err', text: string) => void;
  draftFromClient?: ClientRecord | null;
  clearDraftClient?: () => void;
}

const STATUS_STYLE: Record<Invoice['status'], string> = {
  paid: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  sent: 'border-blue-500/30 bg-blue-500/15 text-blue-300',
  overdue: 'border-red-500/30 bg-red-500/15 text-red-300',
  draft: 'border-white/15 bg-white/5 text-zinc-300',
};

function emptyInvoice(client?: ClientRecord | null): Invoice {
  const today = new Date().toISOString().slice(0, 10);
  const due = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  return {
    id: '',
    code: '',
    invoiceNumber: '',
    clientId: client?.id || '',
    clientName: client?.name || '',
    clientEmail: client?.email || '',
    clientCompany: client?.company || '',
    clientAddress: '',
    currency: 'USD',
    status: 'sent',
    issueDate: today,
    dueDate: due,
    items: [
      {
        id: `item-${Date.now()}`,
        title: 'Digital Growth & Web Sprint',
        description: '',
        quantity: 1,
        unitPrice: 3500,
      },
    ],
    discount: 0,
    taxPercent: 0,
    notes: 'Thank you for partnering with Semantic Error.',
    paymentTerms:
      'Payment due within 14 days via Bank Transfer / Wise / Stripe.',
    createdAt: new Date().toISOString(),
  };
}

export function InvoicesManager({
  invoices,
  setInvoices,
  clients,
  specialties,
  notify,
  draftFromClient,
  clearDraftClient,
}: InvoicesManagerProps) {
  const [editing, setEditing] = useState<Invoice | null>(
    draftFromClient ? emptyInvoice(draftFromClient) : null
  );
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState(
    specialties[0]?.title || ''
  );

  function startNew(client?: ClientRecord | null) {
    setEditing(emptyInvoice(client));
    if (clearDraftClient) clearDraftClient();
  }

  function handleCopyShareLink(inv: Invoice) {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/invoice/${inv.code}`;
    navigator.clipboard.writeText(url);
    setCopiedId(inv.id);
    notify('ok', `Copied invoice link: /invoice/${inv.code}`);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleSaveInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch('/api/invoices', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = (await res.json()) as {
        invoices?: Invoice[];
        error?: string;
      };
      if (!res.ok || !data.invoices) {
        throw new Error(data.error || 'Failed to save invoice');
      }
      setInvoices(data.invoices);
      setEditing(null);
      notify('ok', isNew ? 'Invoice created!' : 'Invoice updated!');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(inv: Invoice, status: Invoice['status']) {
    try {
      const res = await fetch('/api/invoices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...inv, status }),
      });
      const data = (await res.json()) as { invoices?: Invoice[] };
      if (res.ok && data.invoices) {
        setInvoices(data.invoices);
        notify('ok', `Invoice ${inv.invoiceNumber} marked as ${status}.`);
      }
    } catch {
      notify('err', 'Failed to update status');
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this invoice permanently?')) return;
    const res = await fetch(`/api/invoices?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = (await res.json()) as { invoices: Invoice[] };
      setInvoices(data.invoices);
      notify('ok', 'Invoice deleted.');
    }
  }

  function addLineItem(title = '', description = '', unitPrice = 0) {
    if (!editing) return;
    const next: InvoiceItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      description,
      quantity: 1,
      unitPrice,
    };
    setEditing({ ...editing, items: [...editing.items, next] });
  }

  function addFromSpecialty() {
    const sp = specialties.find((s) => s.title === selectedService);
    if (!sp) return;
    addLineItem(sp.title, sp.description, 1500);
  }

  if (editing) {
    const totals = calculateInvoiceTotals(editing);

    return (
      <form
        onSubmit={handleSaveInvoice}
        className="space-y-6 rounded-2xl border border-white/10 bg-black p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              {editing.id ? `Edit ${editing.invoiceNumber}` : 'Create New Invoice'}
            </h2>
            <p className="text-xs text-zinc-400">
              Add services from your catalog or enter custom amounts manually.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
          >
            Cancel
          </button>
        </div>

        {/* Client Picker & Metadata */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Quick-Fill from Clients
            </label>
            <select
              value={editing.clientId || ''}
              onChange={(e) => {
                const cli = clients.find((c) => c.id === e.target.value);
                if (cli) {
                  setEditing({
                    ...editing,
                    clientId: cli.id,
                    clientName: cli.name,
                    clientEmail: cli.email,
                    clientCompany: cli.company || '',
                  });
                }
              }}
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            >
              <option value="">-- Select Saved Client (Optional) --</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.company ? `(${c.company})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Currency
            </label>
            <select
              value={editing.currency}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  currency: e.target.value as CurrencyCode,
                })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            >
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
              <option value="EUR">EUR (€)</option>
              <option value="BDT">BDT (৳)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Status
            </label>
            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  status: e.target.value as Invoice['status'],
                })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Client Name *
            </label>
            <input
              type="text"
              required
              value={editing.clientName}
              onChange={(e) =>
                setEditing({ ...editing, clientName: e.target.value })
              }
              placeholder="Sarah Jenkins"
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Client Email *
            </label>
            <input
              type="email"
              required
              value={editing.clientEmail}
              onChange={(e) =>
                setEditing({ ...editing, clientEmail: e.target.value })
              }
              placeholder="sarah@company.co.uk"
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Company
            </label>
            <input
              type="text"
              value={editing.clientCompany || ''}
              onChange={(e) =>
                setEditing({ ...editing, clientCompany: e.target.value })
              }
              placeholder="Company Ltd"
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Issue Date
            </label>
            <input
              type="date"
              value={editing.issueDate}
              onChange={(e) =>
                setEditing({ ...editing, issueDate: e.target.value })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Due Date
            </label>
            <input
              type="date"
              value={editing.dueDate}
              onChange={(e) =>
                setEditing({ ...editing, dueDate: e.target.value })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Client Address (Optional)
            </label>
            <input
              type="text"
              value={editing.clientAddress || ''}
              onChange={(e) =>
                setEditing({ ...editing, clientAddress: e.target.value })
              }
              placeholder="London, UK"
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {/* Add from Listed Services OR Manual Line Item */}
        <div className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Line Items</h3>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="rounded-lg border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white"
              >
                {specialties.map((sp) => (
                  <option key={sp.id} value={sp.title}>
                    {sp.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addFromSpecialty}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add Listed Service
              </button>
              <button
                type="button"
                onClick={() => addLineItem('Custom Service', '', 500)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              >
                <Plus className="h-3.5 w-3.5" /> Add Custom Item
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {editing.items.map((item, idx) => (
              <div
                key={item.id}
                className="grid gap-2 rounded-lg border border-white/10 bg-black p-3 sm:grid-cols-12 sm:items-start"
              >
                <div className="sm:col-span-5 space-y-1.5">
                  <input
                    type="text"
                    required
                    value={item.title}
                    onChange={(e) => {
                      const items = [...editing.items];
                      items[idx] = { ...item, title: e.target.value };
                      setEditing({ ...editing, items });
                    }}
                    placeholder="Service / Item Name"
                    className="w-full rounded border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs font-medium text-white"
                  />
                  <input
                    type="text"
                    value={item.description || ''}
                    onChange={(e) => {
                      const items = [...editing.items];
                      items[idx] = { ...item, description: e.target.value };
                      setEditing({ ...editing, items });
                    }}
                    placeholder="Optional description"
                    className="w-full rounded border border-white/10 bg-zinc-950 px-2.5 py-1 text-[11px] text-zinc-400"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] text-zinc-500 mb-1">
                    Qty
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => {
                      const items = [...editing.items];
                      items[idx] = {
                        ...item,
                        quantity: Math.max(1, Number(e.target.value)),
                      };
                      setEditing({ ...editing, items });
                    }}
                    className="w-full rounded border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] text-zinc-500 mb-1">
                    Unit Price ({editing.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => {
                      const items = [...editing.items];
                      items[idx] = {
                        ...item,
                        unitPrice: Number(e.target.value) || 0,
                      };
                      setEditing({ ...editing, items });
                    }}
                    className="w-full rounded border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="flex items-center justify-between pt-4 sm:col-span-2 sm:justify-end sm:gap-2">
                  <span className="text-xs font-semibold text-white">
                    {formatMoney(
                      item.quantity * item.unitPrice,
                      editing.currency
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const items = editing.items.filter((_, i) => i !== idx);
                      setEditing({ ...editing, items });
                    }}
                    className="rounded p-1 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Discount, Tax & Live Total */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Discount ({editing.currency})
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={editing.discount}
              onChange={(e) =>
                setEditing({ ...editing, discount: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Tax (%)
            </label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={editing.taxPercent}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  taxPercent: Number(e.target.value) || 0,
                })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="flex flex-col justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2">
            <span className="text-[10px] uppercase tracking-wider text-indigo-300">
              Total Invoice Amount
            </span>
            <span className="font-display text-2xl font-bold text-white">
              {formatMoney(totals.total, editing.currency)}
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Payment Terms
            </label>
            <textarea
              rows={2}
              value={editing.paymentTerms || ''}
              onChange={(e) =>
                setEditing({ ...editing, paymentTerms: e.target.value })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Notes
            </label>
            <textarea
              rows={2}
              value={editing.notes || ''}
              onChange={(e) =>
                setEditing({ ...editing, notes: e.target.value })
              }
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-zinc-200 disabled:opacity-60"
          >
            {saving
              ? 'Saving...'
              : editing.id
                ? 'Update Invoice'
                : 'Create & Generate Share Link'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border border-white/10 bg-black p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            Invoices &amp; Billing ({invoices.length})
          </h2>
          <p className="text-xs text-zinc-400">
            Generate shareable links (/invoice/CODE), download PDFs, and track payments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => startNew()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-indigo-500"
        >
          <FilePlus2 className="h-4 w-4" /> Create Invoice
        </button>
      </div>

      {invoices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 bg-zinc-950 p-10 text-center">
          <p className="text-sm text-zinc-400">No invoices created yet.</p>
          <button
            type="button"
            onClick={() => startNew()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5" /> Create Your First Invoice
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map((inv) => {
            const totals = calculateInvoiceTotals(inv);
            return (
              <div
                key={inv.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-zinc-950 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-300">
                      {inv.invoiceNumber}
                    </span>
                    <span className="rounded border border-white/10 bg-black px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                      /invoice/{inv.code}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        STATUS_STYLE[inv.status]
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {inv.clientName}{' '}
                    {inv.clientCompany && (
                      <span className="text-xs font-normal text-zinc-400">
                        · {inv.clientCompany}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Due {inv.dueDate} · {inv.items.length} item(s)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span className="mr-2 font-display text-lg font-bold text-white">
                    {formatMoney(totals.total, inv.currency)}
                  </span>

                  <select
                    value={inv.status}
                    onChange={(e) =>
                      handleStatusChange(
                        inv,
                        e.target.value as Invoice['status']
                      )
                    }
                    className="rounded-lg border border-white/15 bg-black px-2 py-1.5 text-[11px] text-zinc-200"
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(inv)}
                    title="Copy Share Link"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
                  >
                    {copiedId === inv.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Share
                  </button>

                  <Link
                    href={`/invoice/${inv.code}`}
                    target="_blank"
                    title="Open Invoice & Download PDF"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                    <ExternalLink className="h-3 w-3" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setEditing(inv)}
                    title="Edit Invoice"
                    className="rounded-lg border border-white/15 p-1.5 text-zinc-300 hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(inv.id)}
                    title="Delete Invoice"
                    className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
