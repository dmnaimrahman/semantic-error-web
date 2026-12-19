'use client';

import { useState } from 'react';
import { FilePlus2, Plus, Trash2, UserPlus } from 'lucide-react';
import { ClientRecord } from '@/types/site';

interface ClientsManagerProps {
  clients: ClientRecord[];
  setClients: (list: ClientRecord[]) => void;
  onCreateInvoiceForClient: (client: ClientRecord) => void;
  notify: (type: 'ok' | 'err', text: string) => void;
}

export function ClientsManager({
  clients,
  setClients,
  onCreateInvoiceForClient,
  notify,
}: ClientsManagerProps) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, company, phone, country, notes }),
      });
      const data = (await res.json()) as {
        clients?: ClientRecord[];
        error?: string;
      };
      if (!res.ok || !data.clients) {
        throw new Error(data.error || 'Failed to add client');
      }
      setClients(data.clients);
      setAdding(false);
      setName('');
      setEmail('');
      setCompany('');
      setPhone('');
      setNotes('');
      notify('ok', 'Client added to CRM!');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to add client');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Remove this client from CRM?')) return;
    const res = await fetch(`/api/clients?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = (await res.json()) as { clients: ClientRecord[] };
      setClients(data.clients);
      notify('ok', 'Client removed.');
    }
  }

  return (
    <div className="space-y-5 rounded-2xl border border-white/10 bg-black p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            Clients CRM ({clients.length})
          </h2>
          <p className="text-xs text-zinc-400">
            Manage UK, US &amp; global client profiles and issue invoices in one click.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-indigo-500"
        >
          <UserPlus className="h-4 w-4" /> {adding ? 'Close' : 'Add Client'}
        </button>
      </div>

      {adding && (
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-xl border border-indigo-500/30 bg-zinc-950 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Client Name *"
              className="rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work Email *"
              className="rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company Name"
              className="rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone / WhatsApp"
              className="rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
            />
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
            >
              <option value="United Kingdom">United Kingdom</option>
              <option value="United States">United States</option>
              <option value="Canada">Canada</option>
              <option value="European Union">European Union</option>
              <option value="Bangladesh">Bangladesh</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Retainer / Project Notes"
              className="rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-black"
          >
            <Plus className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Client'}
          </button>
        </form>
      )}

      {clients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 bg-zinc-950 p-10 text-center text-sm text-zinc-500">
          No clients yet. Add a client above or convert a Lead Inquiry.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {clients.map((cli) => (
            <div
              key={cli.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-zinc-950 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {cli.name}
                    </p>
                    <p className="text-xs text-indigo-400">
                      {cli.company || 'Independent'} · {cli.country}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(cli.id)}
                    className="rounded p-1 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-zinc-400">{cli.email}</p>
                {cli.phone && (
                  <p className="text-xs text-zinc-500">{cli.phone}</p>
                )}
                {cli.notes && (
                  <p className="mt-2 text-xs text-zinc-300">{cli.notes}</p>
                )}
              </div>

              <div className="mt-4 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => onCreateInvoiceForClient(cli)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/20"
                >
                  <FilePlus2 className="h-3.5 w-3.5" /> Create Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
