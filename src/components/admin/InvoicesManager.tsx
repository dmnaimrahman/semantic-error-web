'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Download,
  Eye,
  FilePlus2,
  Pencil,
  Plus,
  Printer,
  Search,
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

const STATUS_SELECT_STYLE: Record<Invoice['status'], string> = {
  paid: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  sent: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  overdue: 'border-red-500/35 bg-red-500/15 text-red-300',
  draft: 'border-zinc-600/40 bg-zinc-800/70 text-zinc-300',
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

  // Filter & search controls (TRESSA-style)
  const [tabFilter, setTabFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currencyFilter, setCurrencyFilter] = useState<string>('all');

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

  function handleExportCsv() {
    const header = 'InvoiceNumber,Code,Client,Email,Company,Status,Currency,Total,IssueDate,DueDate';
    const rows = invoices.map((inv) => {
      const total = calculateInvoiceTotals(inv).total.toFixed(2);
      return [
        inv.invoiceNumber,
        inv.code,
        `"${inv.clientName.replace(/"/g, '""')}"`,
        inv.clientEmail,
        `"${(inv.clientCompany || '').replace(/"/g, '""')}"`,
        inv.status,
        inv.currency,
        total,
        inv.issueDate,
        inv.dueDate,
      ].join(',');
    });
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `semantic-error-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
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
        className="space-y-6 rounded-xl border border-white/10 bg-[#14161a] p-6"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {/* Add from Listed Services OR Manual Line Item */}
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#0c0d10] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Line Items</h3>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#14161a] px-2.5 py-1.5 text-xs text-white"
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
                className="grid gap-2 rounded-lg border border-white/10 bg-[#14161a] p-3 sm:grid-cols-12 sm:items-start"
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
                    className="w-full rounded border border-white/15 bg-[#0c0d10] px-2.5 py-1.5 text-xs font-medium text-white"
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
                    className="w-full rounded border border-white/10 bg-[#0c0d10] px-2.5 py-1 text-[11px] text-zinc-400"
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
                    className="w-full rounded border border-white/15 bg-[#0c0d10] px-2.5 py-1.5 text-xs text-white"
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
                    className="w-full rounded border border-white/15 bg-[#0c0d10] px-2.5 py-1.5 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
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
              className="w-full rounded-lg border border-white/15 bg-[#0c0d10] px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-indigo-500 disabled:opacity-60"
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

  const paidCount = invoices.filter((i) => i.status === 'paid').length;
  const unpaidCount = invoices.filter((i) => i.status !== 'paid').length;

  const filtered = invoices.filter((inv) => {
    if (tabFilter === 'paid' && inv.status !== 'paid') return false;
    if (tabFilter === 'unpaid' && inv.status === 'paid') return false;
    if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
    if (currencyFilter !== 'all' && inv.currency !== currencyFilter) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      inv.clientName.toLowerCase().includes(q) ||
      inv.code.toLowerCase().includes(q) ||
      inv.invoiceNumber.toLowerCase().includes(q) ||
      (inv.clientCompany || '').toLowerCase().includes(q) ||
      inv.items.some((it) => it.title.toLowerCase().includes(q))
    );
  });

  const now = new Date();
  const thisMonthPrefix = now.toISOString().slice(0, 7);
  const thisMonthCount = invoices.filter((i) =>
    i.issueDate.startsWith(thisMonthPrefix)
  ).length;

  return (
    <div className="space-y-5">
      {/* Page Title + Top Right Actions (TRESSA-style) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            Invoices
          </h2>
          <p className="text-xs text-zinc-400">
            Manage client billing, shareable invoice links &amp; A4 PDF downloads
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#16181d] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={() => startNew()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Add Invoice
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="inline-flex rounded-lg border border-white/10 bg-[#14161a] p-1 text-xs">
        <button
          type="button"
          onClick={() => setTabFilter('all')}
          className={`rounded-md px-3 py-1.5 font-medium transition ${
            tabFilter === 'all'
              ? 'bg-[#23262e] text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          All Invoices ({invoices.length})
        </button>
        <button
          type="button"
          onClick={() => setTabFilter('paid')}
          className={`rounded-md px-3 py-1.5 font-medium transition ${
            tabFilter === 'paid'
              ? 'bg-[#23262e] text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          Paid ({paidCount})
        </button>
        <button
          type="button"
          onClick={() => setTabFilter('unpaid')}
          className={`rounded-md px-3 py-1.5 font-medium transition ${
            tabFilter === 'unpaid'
              ? 'bg-[#23262e] text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          Unpaid ({unpaidCount})
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="space-y-3 rounded-xl border border-white/10 bg-[#14161a] p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client, code, service..."
              className="w-full rounded-lg border border-white/10 bg-[#0d0e11] py-2 pr-3 pl-9 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <select
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#0d0e11] px-3 py-2 text-xs text-zinc-200"
          >
            <option value="all">All Currencies</option>
            <option value="USD">USD ($)</option>
            <option value="GBP">GBP (£)</option>
            <option value="EUR">EUR (€)</option>
            <option value="BDT">BDT (৳)</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#0d0e11] px-3 py-2 text-xs text-zinc-200"
          >
            <option value="all">All Status ({invoices.length})</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400">
          <span>
            Showing: <strong className="text-white">{filtered.length}</strong>
          </span>
          <span>
            This Month: <strong className="text-white">{thisMonthCount}</strong>
          </span>
          <span>
            Paid: <strong className="text-emerald-400">{paidCount}</strong>
          </span>
        </div>
      </div>

      {/* Dense Data Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 bg-[#14161a] p-12 text-center">
          <FilePlus2 className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
          <p className="text-sm text-zinc-400">No invoices match your filter.</p>
          <button
            type="button"
            onClick={() => startNew()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            <Plus className="h-3.5 w-3.5" /> Create Invoice
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#14161a]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-medium text-zinc-400">
                <th className="py-3.5 px-4">Invoice Code</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Services</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Amount</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((inv) => {
                const totals = calculateInvoiceTotals(inv);
                const firstService = inv.items[0]?.title || 'Custom Service';
                return (
                  <tr
                    key={inv.id}
                    className="transition-colors hover:bg-white/[0.025]"
                  >
                    <td className="py-3.5 px-4 align-middle">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-indigo-300">
                          {inv.code}
                        </span>
                        <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                          {inv.invoiceNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyShareLink(inv)}
                          title="Copy share link"
                          className="text-zinc-500 hover:text-white"
                        >
                          {copiedId === inv.id ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {inv.issueDate}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <p className="font-semibold text-white">
                        {inv.clientName}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {inv.clientCompany || inv.clientEmail}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <p className="font-medium text-zinc-200">{firstService}</p>
                      <p className="text-[11px] text-zinc-500">
                        {inv.items.length} item(s) · Due {inv.dueDate}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <select
                        value={inv.status}
                        onChange={(e) =>
                          handleStatusChange(
                            inv,
                            e.target.value as Invoice['status']
                          )
                        }
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold capitalize focus:outline-none ${
                          STATUS_SELECT_STYLE[inv.status]
                        }`}
                      >
                        <option value="draft">Draft</option>
                        <option value="sent">Sent</option>
                        <option value="paid">Paid</option>
                        <option value="overdue">Overdue</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-4 text-right align-middle">
                      <p className="font-display text-sm font-bold text-white">
                        {formatMoney(totals.total, inv.currency)}
                      </p>
                      <p className="text-[10px] text-zinc-500">{inv.currency}</p>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/invoice/${inv.code}`}
                          target="_blank"
                          title="View Public Invoice"
                          className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEditing(inv)}
                          title="Edit Invoice"
                          className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyShareLink(inv)}
                          title="Copy Share Link"
                          className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/invoice/${inv.code}`}
                          target="_blank"
                          title="Download A4 PDF"
                          className="rounded-md bg-indigo-600/20 p-1.5 text-indigo-300 hover:bg-indigo-600/35"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(inv.id)}
                          title="Delete Invoice"
                          className="rounded-md p-1.5 text-red-400 hover:bg-red-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
