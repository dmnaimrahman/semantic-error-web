'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Download,
  Eye,
  FileText,
  Globe,
  Home,
  Inbox,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  Palette,
  Plus,
  Receipt,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { calculateInvoiceTotals, formatMoney } from '@/lib/invoiceUtils';
import {
  AdminTab,
  AdminUser,
  BlogPost,
  ClientRecord,
  CustomPage,
  FaqItem,
  Invoice,
  LeadInquiry,
  LogoMode,
  NavLink,
  PortfolioItem,
  PricingTier,
  ReviewItem,
  SiteConfig,
  Specialty,
} from '@/types/site';
import { ClientsManager } from './ClientsManager';
import { ImageField } from './ImageField';
import { InvoicesManager } from './InvoicesManager';

type AdminTabId = AdminTab;

const WORKSPACE_TABS: {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'invoices', label: 'Invoices & Billing', icon: Receipt },
  { id: 'clients', label: 'Clients CRM', icon: Users },
  { id: 'leads', label: 'Lead Inquiries', icon: Inbox },
];

const CMS_TABS: {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'users', label: 'Admin Users', icon: ShieldCheck },
  { id: 'brand', label: 'Brand & SEO', icon: Palette },
  { id: 'navigation', label: 'Header & Footer', icon: Globe },
  { id: 'hero', label: 'Hero & Pillars', icon: Sparkles },
  { id: 'specialties', label: 'Specialties', icon: Layers },
  { id: 'portfolio', label: 'Work & Results', icon: LayoutGrid },
  { id: 'pricing', label: 'Pricing & Process', icon: Settings2 },
  { id: 'reviews', label: 'Reviews & FAQ', icon: MessageSquareQuote },
  { id: 'pages', label: 'All Pages', icon: FileText },
  { id: 'blog', label: 'Blog Posts', icon: FileText },
  { id: 'visibility', label: 'Section Toggles', icon: Eye },
  { id: 'backup', label: 'Import / Export', icon: Download },
];

const ALL_PERMISSION_TABS: { id: AdminTab; label: string; group: 'Sales & CRM' | 'Site Settings & CMS' }[] = [
  ...WORKSPACE_TABS.map((t) => ({ id: t.id, label: t.label, group: 'Sales & CRM' as const })),
  ...CMS_TABS.map((t) => ({ id: t.id, label: t.label, group: 'Site Settings & CMS' as const })),
];

export function AdminClient({
  initialConfig,
  initialAuthenticated,
  initialAdminEmail,
  initialUserRole = 'admin',
  initialUserPermissions = [],
  initialAuthError = '',
  initialDeniedEmail = '',
  googleConfigured = false,
  storageBackend,
  vercelWarning,
}: {
  initialConfig: SiteConfig;
  initialAuthenticated: boolean;
  initialAdminEmail: string;
  initialUserRole?: 'owner' | 'admin';
  initialUserPermissions?: AdminTab[];
  initialAuthError?: string;
  initialDeniedEmail?: string;
  googleConfigured?: boolean;
  storageBackend: string;
  vercelWarning: boolean;
}) {
  const isOwner = initialUserRole === 'owner';
  const canAccess = (tab: AdminTab) =>
    isOwner || initialUserPermissions.includes(tab);
  const visibleWorkspaceTabs = WORKSPACE_TABS.filter((t) => canAccess(t.id));
  const visibleCmsTabs = CMS_TABS.filter((t) => canAccess(t.id));
  const firstAllowedTab: AdminTab =
    visibleWorkspaceTabs[0]?.id || visibleCmsTabs[0]?.id || 'dashboard';

  const [authed, setAuthed] = useState(initialAuthenticated);
  const [adminEmail, setAdminEmail] = useState(initialAdminEmail);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [siteSettingsOpen, setSiteSettingsOpen] = useState(
    visibleWorkspaceTabs.length === 0
  );

  const openTab = (tab: AdminTab) => {
    setActiveTab(tab);
    if (CMS_TABS.some((t) => t.id === tab)) {
      setSiteSettingsOpen(true);
    }
    setMobileSidebarOpen(false);
  };

  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<AdminTab>(firstAllowedTab);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [leads, setLeads] = useState<LeadInquiry[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [newAdminGmail, setNewAdminGmail] = useState('');
  const [newAdminPerms, setNewAdminPerms] = useState<AdminTab[]>([
    'dashboard',
    'leads',
  ]);
  const [editingUserEmail, setEditingUserEmail] = useState<string | null>(null);
  const [editingUserPerms, setEditingUserPerms] = useState<AdminTab[]>([]);
  const [addingUser, setAddingUser] = useState(false);
  const [draftInvoiceClient, setDraftInvoiceClient] =
    useState<ClientRecord | null>(null);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('all');

  function notify(type: 'ok' | 'err', text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  }

  async function fetchWorkspaceData() {
    setLoadingLeads(true);
    try {
      const [leadsRes, invRes, cliRes, usersRes] = await Promise.all([
        fetch('/api/leads'),
        fetch('/api/invoices'),
        fetch('/api/clients'),
        fetch('/api/admin-users'),
      ]);
      if (leadsRes.ok) {
        const d = (await leadsRes.json()) as { leads: LeadInquiry[] };
        setLeads(d.leads || []);
      }
      if (invRes.ok) {
        const d = (await invRes.json()) as { invoices: Invoice[] };
        setInvoices(d.invoices || []);
      }
      if (cliRes.ok) {
        const d = (await cliRes.json()) as { clients: ClientRecord[] };
        setClients(d.clients || []);
      }
      if (usersRes.ok) {
        const d = (await usersRes.json()) as { users: AdminUser[] };
        setAdminUsers(d.users || []);
      }
    } finally {
      setLoadingLeads(false);
    }
  }

  useEffect(() => {
    if (authed) {
      fetchWorkspaceData();
    }
  }, [authed]);

  async function convertLeadToClient(lead: LeadInquiry) {
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: lead.name,
          email: lead.email,
          phone: lead.phone || '',
          company: lead.company || '',
          country: 'UK / USA',
          notes: `Converted from Lead (${lead.specialty || 'Inquiry'}${lead.budget ? ` · ${lead.budget}` : ''})`,
        }),
      });
      const data = (await res.json()) as {
        clients?: ClientRecord[];
        error?: string;
      };
      if (!res.ok || !data.clients) {
        throw new Error(data.error || 'Failed to convert lead');
      }
      setClients(data.clients);
      await handleLeadStatus(lead.id, 'contacted');
      notify('ok', `${lead.name} added to Clients CRM!`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Conversion failed');
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthed(false);
    setAdminEmail('');
  }

  async function handleAddAdminUser(e: React.FormEvent) {
    e.preventDefault();
    setAddingUser(true);
    try {
      const res = await fetch('/api/admin-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newAdminGmail,
          permissions: newAdminPerms,
        }),
      });
      const data = (await res.json()) as { users?: AdminUser[]; error?: string };
      if (!res.ok || !data.users) {
        throw new Error(data.error || 'Failed to add Gmail user');
      }
      setAdminUsers(data.users);
      setNewAdminGmail('');
      setNewAdminPerms(['dashboard', 'leads']);
      notify('ok', 'Authorized Google user & permissions saved!');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to add user');
    } finally {
      setAddingUser(false);
    }
  }

  async function handleSaveUserPermissions(email: string) {
    try {
      const res = await fetch('/api/admin-users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, permissions: editingUserPerms }),
      });
      const data = (await res.json()) as { users?: AdminUser[]; error?: string };
      if (!res.ok || !data.users) {
        throw new Error(data.error || 'Failed to update permissions');
      }
      setAdminUsers(data.users);
      setEditingUserEmail(null);
      notify('ok', `Updated page permissions for ${email}`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Update failed');
    }
  }

  function togglePerm(list: AdminTab[], tab: AdminTab): AdminTab[] {
    return list.includes(tab) ? list.filter((t) => t !== tab) : [...list, tab];
  }

  async function handleRemoveAdminUser(email: string) {
    if (!window.confirm(`Revoke admin access for ${email}?`)) return;
    const res = await fetch(
      `/api/admin-users?email=${encodeURIComponent(email)}`,
      { method: 'DELETE' }
    );
    const data = (await res.json()) as { users?: AdminUser[]; error?: string };
    if (res.ok && data.users) {
      setAdminUsers(data.users);
      notify('ok', `Removed ${email}`);
    } else {
      notify('err', data.error || 'Could not remove user');
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch('/api/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = (await res.json()) as { error?: string; config?: SiteConfig };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save');
      }
      if (data.config) setConfig(data.config);
      notify('ok', 'All changes published to live website!');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (
      !window.confirm(
        'Reset all website content, pages, and settings back to Semantic Error defaults?'
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/site', { method: 'DELETE' });
      const data = (await res.json()) as { config?: SiteConfig; error?: string };
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      if (data.config) setConfig(data.config);
      notify('ok', 'Reset to default configuration.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleLeadStatus(id: string, status: LeadInquiry['status']) {
    const res = await fetch('/api/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { leads: LeadInquiry[] };
      setLeads(data.leads);
    }
  }

  async function handleDeleteLead(id: string) {
    const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = (await res.json()) as { leads: LeadInquiry[] };
      setLeads(data.leads);
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `semantic-error-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteConfig;
        setConfig(parsed);
        notify('ok', 'JSON imported into editor. Click "Publish Changes" to save.');
      } catch {
        notify('err', 'Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  }

  if (!authed) {
    const errorMessage =
      initialAuthError === 'unauthorized'
        ? `Access denied${initialDeniedEmail ? ` for ${initialDeniedEmail}` : ''}. Ask the team admin to add your Google account.`
        : initialAuthError === 'google_not_configured'
          ? 'Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel Environment Variables.'
          : initialAuthError === 'oauth_cancelled'
            ? 'Google sign-in was cancelled.'
            : initialAuthError
              ? 'Google sign-in failed. Please try again.'
              : '';

    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#06070a] px-4"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#0d0f14] p-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black p-2">
            {config.brand.logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={config.brand.logoUrl}
                alt={config.brand.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <Lock className="h-6 w-6 text-indigo-400" />
            )}
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
            {config.brand.name} CRM
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Sign in with your team Google account
          </p>

          {errorMessage && (
            <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {errorMessage}
            </div>
          )}

          {!googleConfigured && !errorMessage && (
            <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              Google OAuth credentials (<code>GOOGLE_CLIENT_ID</code> &amp;{' '}
              <code>GOOGLE_CLIENT_SECRET</code>) are needed in Vercel to enable sign-in.
            </div>
          )}

          <a
            href="/api/auth/google"
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-[#12151c] px-4 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-[#191d27]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </a>

          <p className="mt-5 text-xs leading-relaxed text-zinc-500">
            Access is managed by your team admin. If you can&apos;t sign in, ask them to add you to the team.
          </p>

          <div className="mt-6 border-t border-white/10 pt-4">
            <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-300">
              ← Back to {config.brand.name}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadLeadsCount = leads.filter((l) => l.status === 'new').length;

  return (
    <div className="flex min-h-screen bg-[#101115] text-white">
      {/* Fixed Left Sidebar (TRESSA Admin Portal style) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-white/10 bg-[#0d0e11] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2.5">
            {config.brand.logoUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={config.brand.logoUrl}
                alt={config.brand.name}
                className="h-6 w-6 rounded object-contain"
              />
            )}
            <div>
              <p className="font-display text-sm font-bold leading-none text-white">
                {config.brand.name}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-500">Admin Portal</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="rounded p-1 text-zinc-400 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {visibleWorkspaceTabs.length > 0 && (
            <div className="space-y-1">
              {visibleWorkspaceTabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                      active
                        ? 'border border-white/10 bg-white/[0.08] text-white shadow-sm'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-indigo-400' : 'text-zinc-500'
                        }`}
                      />
                      <span>{t.label}</span>
                    </span>
                    {t.id === 'leads' && unreadLeadsCount > 0 && (
                      <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        {unreadLeadsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {visibleCmsTabs.length > 0 && (
            <div className="border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setSiteSettingsOpen((v) => !v)}
                aria-expanded={siteSettingsOpen}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <Settings2 className="h-4 w-4 text-zinc-500" />
                  <span>Site Settings</span>
                </span>
                {siteSettingsOpen ? (
                  <ChevronDown className="h-4 w-4 text-zinc-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-zinc-500" />
                )}
              </button>

              {siteSettingsOpen && (
                <div className="mt-1.5 space-y-1 pl-1">
                  {visibleCmsTabs.map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openTab(t.id)}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                          active
                            ? 'border border-white/10 bg-white/[0.08] text-white shadow-sm'
                            : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-indigo-400' : 'text-zinc-500'
                          }`}
                        />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="border-t border-white/10 p-3 text-[11px] text-zinc-500">
          <div className="flex items-center justify-between">
            <span>Storage: {storageBackend}</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-white/10 bg-[#111216]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="rounded-lg border border-white/10 p-1.5 text-zinc-300 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden items-center gap-5 text-xs font-medium text-zinc-400 sm:flex">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <Home className="h-3.5 w-3.5" />
                Home
              </Link>
              <Link
                href="/services"
                target="_blank"
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <Briefcase className="h-3.5 w-3.5" />
                Services
              </Link>
              <Link
                href="/case-studies"
                target="_blank"
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Case Studies
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {visibleCmsTabs.length > 0 && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-black transition hover:bg-zinc-200 disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Publishing...' : 'Publish Changes'}
              </button>
            )}

            <button
              type="button"
              onClick={() => canAccess('leads') && setActiveTab('leads')}
              className="relative rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white"
              title="New Leads"
            >
              <Bell className="h-4 w-4" />
              {unreadLeadsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">
                  {unreadLeadsCount}
                </span>
              )}
            </button>

            <span className="hidden text-xs text-zinc-400 md:inline-block">
              Welcome, <strong className="text-zinc-200">{adminEmail}</strong>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {vercelWarning && (
          <div className="mx-6 mt-4">
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="font-semibold">
                  Vercel Persistence Notice: Connect Supabase
                </p>
                <p className="mt-1 text-amber-200/80">
                  You are running on Vercel without <code>NEXT_PUBLIC_SUPABASE_URL</code> /{' '}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. Add your Supabase and Cloudinary environment variables in Vercel Project Settings so admin edits and image uploads persist across deployments.
                </p>
              </div>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-white/15 bg-zinc-900 px-4 py-3 text-xs font-medium text-white shadow-2xl">
            {toast.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-400" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Main Editor Area */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl space-y-6">
          {/* 0. DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (() => {
            const paidInvoices = invoices.filter((i) => i.status === 'paid');
            const sentInvoices = invoices.filter((i) => i.status === 'sent');
            const overdueInvoices = invoices.filter((i) => i.status === 'overdue');
            const draftInvoices = invoices.filter((i) => i.status === 'draft');

            const paidTotal = paidInvoices.reduce(
              (s, i) => s + calculateInvoiceTotals(i).total,
              0
            );
            const pendingTotal = [...sentInvoices, ...overdueInvoices].reduce(
              (s, i) => s + calculateInvoiceTotals(i).total,
              0
            );
            const totalBilled = paidTotal + pendingTotal;
            const collectionRate =
              totalBilled > 0 ? Math.round((paidTotal / totalBilled) * 100) : 0;

            const newLeadsCount = leads.filter((l) => l.status === 'new').length;
            const contactedLeadsCount = leads.filter(
              (l) => l.status === 'contacted'
            ).length;
            const archivedLeadsCount = leads.filter(
              (l) => l.status === 'archived'
            ).length;

            return (
              <div className="space-y-6">
                {/* Executive Welcome Banner */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-950/40 via-[#08080c] to-black p-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                        Live · semanticerror.digital
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-bold text-white">
                      Agency Executive Dashboard
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Track revenue, manage UK/US clients, issue PDF invoices, and customize every page.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('invoices')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-indigo-500"
                    >
                      <Plus className="h-4 w-4" /> New Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('clients')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                    >
                      <UserPlus className="h-4 w-4" /> Add Client
                    </button>
                  </div>
                </div>

                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/30 to-black p-5">
                    <div className="flex items-center justify-between text-xs text-emerald-300">
                      <span>Paid Revenue</span>
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      ${paidTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {paidInvoices.length} paid · {collectionRate}% collection rate
                    </p>
                  </div>

                  <div className="rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-950/30 to-black p-5">
                    <div className="flex items-center justify-between text-xs text-indigo-300">
                      <span>Outstanding</span>
                      <Receipt className="h-4 w-4" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      ${pendingTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {sentInvoices.length} sent · {overdueInvoices.length} overdue
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/12 bg-black p-5">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span>Clients CRM</span>
                      <Users className="h-4 w-4 text-indigo-400" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      {clients.length}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Active UK/US &amp; global accounts
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/12 bg-black p-5">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span>Lead Inquiries</span>
                      <Inbox className="h-4 w-4 text-emerald-400" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      {leads.length}
                    </p>
                    <p className="mt-1 text-[11px] text-emerald-400">
                      {newLeadsCount} new · {contactedLeadsCount} contacted
                    </p>
                  </div>
                </div>

                {/* Pipeline Breakdown Row */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-black p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">
                        Invoice Pipeline Breakdown
                      </h3>
                      <span className="text-xs text-zinc-500">
                        {invoices.length} total
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-900 flex">
                      {invoices.length > 0 && (
                        <>
                          <div
                            style={{
                              width: `${(paidInvoices.length / invoices.length) * 100}%`,
                            }}
                            className="bg-emerald-500"
                          />
                          <div
                            style={{
                              width: `${(sentInvoices.length / invoices.length) * 100}%`,
                            }}
                            className="bg-blue-500"
                          />
                          <div
                            style={{
                              width: `${(overdueInvoices.length / invoices.length) * 100}%`,
                            }}
                            className="bg-red-500"
                          />
                          <div
                            style={{
                              width: `${(draftInvoices.length / invoices.length) * 100}%`,
                            }}
                            className="bg-zinc-600"
                          />
                        </>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                      <div className="rounded-lg border border-white/10 bg-zinc-950 p-2">
                        <p className="font-bold text-emerald-400">{paidInvoices.length}</p>
                        <p className="text-zinc-500">Paid</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-zinc-950 p-2">
                        <p className="font-bold text-blue-400">{sentInvoices.length}</p>
                        <p className="text-zinc-500">Sent</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-zinc-950 p-2">
                        <p className="font-bold text-red-400">{overdueInvoices.length}</p>
                        <p className="text-zinc-500">Overdue</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-zinc-950 p-2">
                        <p className="font-bold text-zinc-300">{draftInvoices.length}</p>
                        <p className="text-zinc-500">Draft</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">
                        Lead Funnel &amp; Quick CMS
                      </h3>
                      <span className="text-xs text-zinc-500">
                        {config.specialties.items.length} services active
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="rounded-lg border border-white/10 bg-zinc-950 p-2.5">
                        <p className="text-base font-bold text-emerald-400">{newLeadsCount}</p>
                        <p className="text-zinc-500">New Leads</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-zinc-950 p-2.5">
                        <p className="text-base font-bold text-indigo-400">{contactedLeadsCount}</p>
                        <p className="text-zinc-500">Contacted</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-zinc-950 p-2.5">
                        <p className="text-base font-bold text-zinc-400">{archivedLeadsCount}</p>
                        <p className="text-zinc-500">Archived</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openTab('brand')}
                        className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
                      >
                        Brand &amp; SEO
                      </button>
                      <button
                        type="button"
                        onClick={() => openTab('specialties')}
                        className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
                      >
                        Edit Services
                      </button>
                      <button
                        type="button"
                        onClick={() => openTab('pages')}
                        className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
                      >
                        Manage Pages
                      </button>
                    </div>
                  </div>
                </div>

                {/* Recent Invoices & Recent Leads */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-black p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Recent Invoices</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('invoices')}
                        className="text-xs text-indigo-400 hover:underline"
                      >
                        View all →
                      </button>
                    </div>
                    {invoices.length === 0 ? (
                      <p className="text-xs text-zinc-500">No invoices yet.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {invoices.slice(0, 4).map((inv) => (
                          <div
                            key={inv.id}
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-white">
                                {inv.clientName}
                              </p>
                              <p className="font-mono text-[10px] text-zinc-500">
                                {inv.invoiceNumber} · /invoice/{inv.code}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-white">
                                {formatMoney(
                                  calculateInvoiceTotals(inv).total,
                                  inv.currency
                                )}
                              </p>
                              <p className="text-[10px] uppercase text-indigo-400">
                                {inv.status}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Recent Leads</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('leads')}
                        className="text-xs text-indigo-400 hover:underline"
                      >
                        View all →
                      </button>
                    </div>
                    {leads.length === 0 ? (
                      <p className="text-xs text-zinc-500">No inquiries yet.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {leads.slice(0, 4).map((lead) => (
                          <div
                            key={lead.id}
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-white">
                                {lead.name}
                              </p>
                              <p className="text-[11px] text-zinc-400">
                                {lead.specialty || 'Inquiry'}
                                {lead.company ? ` · ${lead.company}` : ''}
                              </p>
                            </div>
                            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase text-zinc-300">
                              {lead.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* INVOICES TAB */}
          {activeTab === 'invoices' && (
            <InvoicesManager
              invoices={invoices}
              setInvoices={setInvoices}
              clients={clients}
              specialties={config.specialties.items}
              notify={notify}
              draftFromClient={draftInvoiceClient}
              clearDraftClient={() => setDraftInvoiceClient(null)}
            />
          )}

          {/* CLIENTS CRM TAB */}
          {activeTab === 'clients' && (
            <ClientsManager
              clients={clients}
              setClients={setClients}
              notify={notify}
              onCreateInvoiceForClient={(cli) => {
                setDraftInvoiceClient(cli);
                setActiveTab('invoices');
              }}
            />
          )}

          {/* ADMIN USERS TAB */}
          {activeTab === 'users' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Authorized Team Users &amp; Page Permissions ({adminUsers.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  Add team Google accounts and choose exactly which dashboard pages each user can access.
                </p>
              </div>

              <form
                onSubmit={handleAddAdminUser}
                className="space-y-4 rounded-xl border border-indigo-500/25 bg-zinc-950 p-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="email"
                    required
                    value={newAdminGmail}
                    onChange={(e) => setNewAdminGmail(e.target.value)}
                    placeholder="teammate@gmail.com"
                    className="min-w-[240px] flex-1 rounded-lg border border-white/15 bg-black px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={addingUser}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-indigo-500 disabled:opacity-60"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {addingUser ? 'Adding...' : 'Add Team User'}
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Select Allowed Pages ({newAdminPerms.length} selected)
                    </span>
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() =>
                          setNewAdminPerms(ALL_PERMISSION_TABS.map((t) => t.id))
                        }
                        className="rounded border border-white/15 px-2 py-0.5 text-zinc-300 hover:bg-white/10"
                      >
                        Full Access
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setNewAdminPerms(['dashboard', 'invoices', 'clients', 'leads'])
                        }
                        className="rounded border border-white/15 px-2 py-0.5 text-zinc-300 hover:bg-white/10"
                      >
                        Sales &amp; CRM Only
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setNewAdminPerms(CMS_TABS.map((t) => t.id))
                        }
                        className="rounded border border-white/15 px-2 py-0.5 text-zinc-300 hover:bg-white/10"
                      >
                        Site Settings Only
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ALL_PERMISSION_TABS.map((tab) => (
                      <label
                        key={tab.id}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-black px-2.5 py-1.5 text-xs text-zinc-300 hover:border-white/25"
                      >
                        <input
                          type="checkbox"
                          checked={newAdminPerms.includes(tab.id)}
                          onChange={() =>
                            setNewAdminPerms((prev) => togglePerm(prev, tab.id))
                          }
                          className="accent-indigo-600"
                        />
                        <span className="truncate">{tab.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </form>

              <div className="space-y-3">
                {adminUsers.map((u) => {
                  const isEditingThis = editingUserEmail === u.email;
                  const perms = u.permissions || [];
                  return (
                    <div
                      key={u.email}
                      className="rounded-xl border border-white/10 bg-zinc-950 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {u.email}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {u.role === 'owner'
                              ? 'Full Owner Access (all pages)'
                              : perms.length === 0
                                ? 'No pages assigned'
                                : `Allowed: ${perms.join(', ')}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              u.role === 'owner'
                                ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-300'
                                : 'border border-white/15 bg-white/5 text-zinc-300'
                            }`}
                          >
                            {u.role}
                          </span>
                          {u.role !== 'owner' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditingThis) {
                                    setEditingUserEmail(null);
                                  } else {
                                    setEditingUserEmail(u.email);
                                    setEditingUserPerms(perms);
                                  }
                                }}
                                className="rounded-lg border border-white/15 px-2.5 py-1 text-xs text-zinc-200 hover:bg-white/10"
                              >
                                {isEditingThis ? 'Cancel' : 'Edit Pages'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveAdminUser(u.email)}
                                className="rounded p-1.5 text-red-400 hover:bg-red-500/10"
                                title="Revoke access"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {isEditingThis && (
                        <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {ALL_PERMISSION_TABS.map((tab) => (
                              <label
                                key={tab.id}
                                className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-black px-2.5 py-1.5 text-xs text-zinc-300"
                              >
                                <input
                                  type="checkbox"
                                  checked={editingUserPerms.includes(tab.id)}
                                  onChange={() =>
                                    setEditingUserPerms((prev) =>
                                      togglePerm(prev, tab.id)
                                    )
                                  }
                                  className="accent-indigo-600"
                                />
                                <span className="truncate">{tab.label}</span>
                              </label>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSaveUserPermissions(u.email)}
                            className="rounded-lg bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-zinc-200"
                          >
                            Save Permissions
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {/* 1. BRAND & SEO */}
          {activeTab === 'brand' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <h2 className="text-lg font-bold text-white">
                Brand Identity, Logo & SEO
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Company Name"
                  value={config.brand.name}
                  onChange={(v) =>
                    setConfig({ ...config, brand: { ...config.brand, name: v } })
                  }
                />
                <InputField
                  label="Tagline"
                  value={config.brand.tagline}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      brand: { ...config.brand, tagline: v },
                    })
                  }
                />
                <InputField
                  label="Contact Email"
                  value={config.brand.email}
                  onChange={(v) =>
                    setConfig({ ...config, brand: { ...config.brand, email: v } })
                  }
                />
                <InputField
                  label="Phone"
                  value={config.brand.phone}
                  onChange={(v) =>
                    setConfig({ ...config, brand: { ...config.brand, phone: v } })
                  }
                />
                <InputField
                  label="Location"
                  value={config.brand.location}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      brand: { ...config.brand, location: v },
                    })
                  }
                />
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Logo Display Mode (for dark background)
                  </label>
                  <select
                    value={config.brand.logoMode}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        brand: {
                          ...config.brand,
                          logoMode: e.target.value as LogoMode,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="invert">Invert to White (Best for Black-on-White logo)</option>
                    <option value="pill">White Pill Badge</option>
                    <option value="raw">Original Image As-Is</option>
                  </select>
                </div>
              </div>

              <ImageField
                label="Brand Logo"
                value={config.brand.logoUrl}
                onChange={(url) =>
                  setConfig({ ...config, brand: { ...config.brand, logoUrl: url } })
                }
              />

              <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                <InputField
                  label="Primary Accent Color (Hex)"
                  value={config.brand.accentColor}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      brand: { ...config.brand, accentColor: v },
                    })
                  }
                />
                <InputField
                  label="Secondary Accent Color (Hex)"
                  value={config.brand.accentSecondary}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      brand: { ...config.brand, accentSecondary: v },
                    })
                  }
                />
              </div>

              <div className="space-y-4 border-t border-white/10 pt-5">
                <h3 className="text-sm font-semibold text-white">Global SEO</h3>
                <InputField
                  label="Meta Title"
                  value={config.seo.title}
                  onChange={(v) =>
                    setConfig({ ...config, seo: { ...config.seo, title: v } })
                  }
                />
                <TextareaField
                  label="Meta Description"
                  value={config.seo.description}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      seo: { ...config.seo, description: v },
                    })
                  }
                />
                <ImageField
                  label="OpenGraph / Social Share Image"
                  value={config.seo.ogImage}
                  onChange={(url) =>
                    setConfig({ ...config, seo: { ...config.seo, ogImage: url } })
                  }
                />
              </div>
            </div>
          )}

          {/* 2. HEADER & FOOTER */}
          {activeTab === 'navigation' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  Header Navigation Links
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const next: NavLink = {
                      id: `nav-${Date.now()}`,
                      label: 'New Link',
                      href: '/',
                    };
                    setConfig({
                      ...config,
                      header: {
                        ...config.header,
                        navLinks: [...config.header.navLinks, next],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Link
                </button>
              </div>

              <div className="space-y-3">
                {config.header.navLinks.map((link, idx) => (
                  <div
                    key={link.id}
                    className="grid gap-3 rounded-xl border border-white/10 bg-zinc-950 p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-4">
                      <InputField
                        label="Label"
                        value={link.label}
                        onChange={(v) => {
                          const updated = [...config.header.navLinks];
                          updated[idx] = { ...link, label: v };
                          setConfig({
                            ...config,
                            header: { ...config.header, navLinks: updated },
                          });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <InputField
                        label="URL / Path"
                        value={link.href}
                        onChange={(v) => {
                          const updated = [...config.header.navLinks];
                          updated[idx] = { ...link, href: v };
                          setConfig({
                            ...config,
                            header: { ...config.header, navLinks: updated },
                          });
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-4 sm:col-span-3">
                      <label className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <input
                          type="checkbox"
                          checked={Boolean(link.hasDot)}
                          onChange={(e) => {
                            const updated = [...config.header.navLinks];
                            updated[idx] = { ...link, hasDot: e.target.checked };
                            setConfig({
                              ...config,
                              header: { ...config.header, navLinks: updated },
                            });
                          }}
                        />
                        Blue dot
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = config.header.navLinks.filter(
                            (_, i) => i !== idx
                          );
                          setConfig({
                            ...config,
                            header: { ...config.header, navLinks: updated },
                          });
                        }}
                        className="rounded p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                <InputField
                  label="Header CTA Button Text"
                  value={config.header.ctaText}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      header: { ...config.header, ctaText: v },
                    })
                  }
                />
                <InputField
                  label="Header CTA Button Link"
                  value={config.header.ctaHref}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      header: { ...config.header, ctaHref: v },
                    })
                  }
                />
              </div>

              <div className="space-y-4 border-t border-white/10 pt-5">
                <h2 className="text-lg font-bold text-white">Footer</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <InputField
                    label="Big Display Headline"
                    value={config.footer.bigHeadline}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        footer: { ...config.footer, bigHeadline: v },
                      })
                    }
                  />
                  <InputField
                    label="Email Label"
                    value={config.footer.emailLabel}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        footer: { ...config.footer, emailLabel: v },
                      })
                    }
                  />
                  <InputField
                    label="Copyright Text"
                    value={config.footer.copyright}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        footer: { ...config.footer, copyright: v },
                      })
                    }
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Social Links
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          footer: {
                            ...config.footer,
                            socials: [
                              ...config.footer.socials,
                              { id: `soc-${Date.now()}`, label: 'Instagram', href: 'https://instagram.com' },
                            ],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white hover:bg-white/10"
                    >
                      <Plus className="h-3 w-3" /> Add Social
                    </button>
                  </div>
                  {config.footer.socials.map((soc, idx) => (
                    <div
                      key={soc.id}
                      className="grid gap-2 rounded-lg border border-white/10 bg-zinc-950 p-3 sm:grid-cols-12 sm:items-center"
                    >
                      <div className="sm:col-span-4">
                        <InputField
                          label="Platform"
                          value={soc.label}
                          onChange={(v) => {
                            const socials = [...config.footer.socials];
                            socials[idx] = { ...soc, label: v };
                            setConfig({ ...config, footer: { ...config.footer, socials } });
                          }}
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <InputField
                          label="Profile URL"
                          value={soc.href}
                          onChange={(v) => {
                            const socials = [...config.footer.socials];
                            socials[idx] = { ...soc, href: v };
                            setConfig({ ...config, footer: { ...config.footer, socials } });
                          }}
                        />
                      </div>
                      <div className="pt-4 sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const socials = config.footer.socials.filter((_, i) => i !== idx);
                            setConfig({ ...config, footer: { ...config.footer, socials } });
                          }}
                          className="rounded p-1.5 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. HERO & PILLARS */}
          {activeTab === 'hero' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <h2 className="text-lg font-bold text-white">Hero Section</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Top Pill Badge"
                  value={config.hero.badgeText}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, badgeText: v },
                    })
                  }
                />
                <InputField
                  label="Showreel / Showcase Title"
                  value={config.hero.showreelTitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, showreelTitle: v },
                    })
                  }
                />
              </div>

              <InputField
                label="Hero Headline"
                value={config.hero.headline}
                onChange={(v) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, headline: v },
                  })
                }
              />

              <TextareaField
                label="Hero Subheadline"
                value={config.hero.subheadline}
                onChange={(v) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, subheadline: v },
                  })
                }
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Primary CTA Text"
                  value={config.hero.primaryCtaText}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, primaryCtaText: v },
                    })
                  }
                />
                <InputField
                  label="Primary CTA Link"
                  value={config.hero.primaryCtaHref}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, primaryCtaHref: v },
                    })
                  }
                />
                <InputField
                  label="Secondary CTA Text"
                  value={config.hero.secondaryCtaText}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, secondaryCtaText: v },
                    })
                  }
                />
                <InputField
                  label="Secondary CTA Link"
                  value={config.hero.secondaryCtaHref}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, secondaryCtaHref: v },
                    })
                  }
                />
              </div>

              <ImageField
                label="Hero Showcase Image (replaces interactive dashboard card if set)"
                value={config.hero.showreelImage}
                onChange={(url) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, showreelImage: url },
                  })
                }
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Showreel Caption"
                  value={config.hero.showreelCaption}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, showreelCaption: v },
                    })
                  }
                />
                <InputField
                  label="Hero Showreel Video URL (optional MP4)"
                  value={config.hero.showreelVideoUrl}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, showreelVideoUrl: v },
                    })
                  }
                />
              </div>

              {/* Client Logos Marquee */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">Hero Client Logo Marquee</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig({
                        ...config,
                        hero: {
                          ...config.hero,
                          clientLogos: [
                            ...config.hero.clientLogos,
                            { id: `cl-${Date.now()}`, name: 'New Client' },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1 text-xs text-white hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Client
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {config.hero.clientLogos.map((cl, idx) => (
                    <div
                      key={cl.id}
                      className="space-y-2 rounded-xl border border-white/10 bg-zinc-950 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1">
                          <InputField
                            label="Client Name"
                            value={cl.name}
                            onChange={(v) => {
                              const clientLogos = [...config.hero.clientLogos];
                              clientLogos[idx] = { ...cl, name: v };
                              setConfig({ ...config, hero: { ...config.hero, clientLogos } });
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const clientLogos = config.hero.clientLogos.filter((_, i) => i !== idx);
                            setConfig({ ...config, hero: { ...config.hero, clientLogos } });
                          }}
                          className="mt-4 rounded p-1.5 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <ImageField
                        label="Logo Image (Optional)"
                        value={cl.logoUrl}
                        onChange={(url) => {
                          const clientLogos = [...config.hero.clientLogos];
                          clientLogos[idx] = { ...cl, logoUrl: url };
                          setConfig({ ...config, hero: { ...config.hero, clientLogos } });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Proof Bar */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <h3 className="text-base font-bold text-white">Social Proof Bar (4.9 ★)</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Rating Score"
                    value={config.proofBar.rating}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        proofBar: { ...config.proofBar, rating: v },
                      })
                    }
                  />
                  <InputField
                    label="Rating Label"
                    value={config.proofBar.ratingLabel}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        proofBar: { ...config.proofBar, ratingLabel: v },
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">Value Pillars</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig({
                        ...config,
                        pillars: {
                          ...config.pillars,
                          items: [
                            ...config.pillars.items,
                            {
                              id: `pil-${Date.now()}`,
                              title: 'New Pillar',
                              description: 'Describe this core pillar...',
                              badge: `0${config.pillars.items.length + 1} / PILLAR`,
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1 text-xs text-white hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Pillar
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Pillars Section Title"
                    value={config.pillars.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pillars: { ...config.pillars, title: v },
                      })
                    }
                  />
                  <InputField
                    label="Pillars Section Subtitle"
                    value={config.pillars.subtitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pillars: { ...config.pillars, subtitle: v },
                      })
                    }
                  />
                </div>
                {config.pillars.items.map((pil, idx) => (
                  <div
                    key={pil.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InputField
                        label="Title"
                        value={pil.title}
                        onChange={(v) => {
                          const items = [...config.pillars.items];
                          items[idx] = { ...pil, title: v };
                          setConfig({
                            ...config,
                            pillars: { ...config.pillars, items },
                          });
                        }}
                      />
                      <InputField
                        label="Badge"
                        value={pil.badge}
                        onChange={(v) => {
                          const items = [...config.pillars.items];
                          items[idx] = { ...pil, badge: v };
                          setConfig({
                            ...config,
                            pillars: { ...config.pillars, items },
                          });
                        }}
                      />
                    </div>
                    <TextareaField
                      label="Description"
                      value={pil.description}
                      onChange={(v) => {
                        const items = [...config.pillars.items];
                        items[idx] = { ...pil, description: v };
                        setConfig({
                          ...config,
                          pillars: { ...config.pillars, items },
                        });
                      }}
                    />
                    <ImageField
                      label="Pillar Image (Optional)"
                      value={pil.imageUrl}
                      onChange={(url) => {
                        const items = [...config.pillars.items];
                        items[idx] = { ...pil, imageUrl: url };
                        setConfig({
                          ...config,
                          pillars: { ...config.pillars, items },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. SPECIALTIES */}
          {activeTab === 'specialties' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  Agency Specialties ({config.specialties.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const next: Specialty = {
                      id: `sp-${Date.now()}`,
                      title: 'New Specialty',
                      category: 'Marketing & Growth',
                      description: 'Describe this service offering...',
                      deliverables: ['Deliverable 1', 'Deliverable 2'],
                      iconName: 'Sparkles',
                    };
                    setConfig({
                      ...config,
                      specialties: {
                        ...config.specialties,
                        items: [...config.specialties.items, next],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Specialty
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Section Title"
                  value={config.specialties.title}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      specialties: { ...config.specialties, title: v },
                    })
                  }
                />
                <InputField
                  label="Section Subtitle"
                  value={config.specialties.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      specialties: { ...config.specialties, subtitle: v },
                    })
                  }
                />
              </div>

              <div className="space-y-4">
                {config.specialties.items.map((sp, idx) => (
                  <div
                    key={sp.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-indigo-400">
                        #{idx + 1} · {sp.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const items = config.specialties.items.filter(
                            (_, i) => i !== idx
                          );
                          setConfig({
                            ...config,
                            specialties: { ...config.specialties, items },
                          });
                        }}
                        className="rounded p-1 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InputField
                        label="Title"
                        value={sp.title}
                        onChange={(v) => {
                          const items = [...config.specialties.items];
                          items[idx] = { ...sp, title: v };
                          setConfig({
                            ...config,
                            specialties: { ...config.specialties, items },
                          });
                        }}
                      />
                      <div>
                        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
                          Category
                        </label>
                        <select
                          value={sp.category}
                          onChange={(e) => {
                            const items = [...config.specialties.items];
                            items[idx] = {
                              ...sp,
                              category: e.target.value as Specialty['category'],
                            };
                            setConfig({
                              ...config,
                              specialties: { ...config.specialties, items },
                            });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white"
                        >
                          <option value="Marketing & Growth">
                            Marketing & Growth
                          </option>
                          <option value="AI & Automation">
                            AI & Automation
                          </option>
                          <option value="Development & CRO">
                            Development & CRO
                          </option>
                        </select>
                      </div>
                    </div>
                    <TextareaField
                      label="Description"
                      value={sp.description}
                      onChange={(v) => {
                        const items = [...config.specialties.items];
                        items[idx] = { ...sp, description: v };
                        setConfig({
                          ...config,
                          specialties: { ...config.specialties, items },
                        });
                      }}
                    />
                    <InputField
                      label="Deliverables (comma-separated)"
                      value={sp.deliverables.join(', ')}
                      onChange={(v) => {
                        const items = [...config.specialties.items];
                        items[idx] = {
                          ...sp,
                          deliverables: v
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setConfig({
                          ...config,
                          specialties: { ...config.specialties, items },
                        });
                      }}
                    />
                    <ImageField
                      label="Specialty Card Image (Optional)"
                      value={sp.imageUrl}
                      onChange={(url) => {
                        const items = [...config.specialties.items];
                        items[idx] = { ...sp, imageUrl: url };
                        setConfig({
                          ...config,
                          specialties: { ...config.specialties, items },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. PORTFOLIO & RESULTS */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  Portfolio Projects
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const next: PortfolioItem = {
                      id: `pf-${Date.now()}`,
                      title: 'New Case Study',
                      client: 'Client Name',
                      category: 'Web & Software',
                      metric: '+150% Growth',
                      summary: 'Summary of the project and outcome.',
                      tags: ['Web Development'],
                    };
                    setConfig({
                      ...config,
                      portfolio: {
                        ...config.portfolio,
                        items: [next, ...config.portfolio.items],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Project
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <InputField
                  label="Portfolio Title"
                  value={config.portfolio.title}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      portfolio: { ...config.portfolio, title: v },
                    })
                  }
                />
                <InputField
                  label="Portfolio Subtitle"
                  value={config.portfolio.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      portfolio: { ...config.portfolio, subtitle: v },
                    })
                  }
                />
                <InputField
                  label="Filter Tabs (comma-separated)"
                  value={config.portfolio.tabs.join(', ')}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      portfolio: {
                        ...config.portfolio,
                        tabs: v.split(',').map((s) => s.trim()).filter(Boolean),
                      },
                    })
                  }
                />
              </div>

              <div className="space-y-4">
                {config.portfolio.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {item.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const items = config.portfolio.items.filter(
                            (_, i) => i !== idx
                          );
                          setConfig({
                            ...config,
                            portfolio: { ...config.portfolio, items },
                          });
                        }}
                        className="rounded p-1 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InputField
                        label="Project Title"
                        value={item.title}
                        onChange={(v) => {
                          const items = [...config.portfolio.items];
                          items[idx] = { ...item, title: v };
                          setConfig({
                            ...config,
                            portfolio: { ...config.portfolio, items },
                          });
                        }}
                      />
                      <InputField
                        label="Client Name"
                        value={item.client}
                        onChange={(v) => {
                          const items = [...config.portfolio.items];
                          items[idx] = { ...item, client: v };
                          setConfig({
                            ...config,
                            portfolio: { ...config.portfolio, items },
                          });
                        }}
                      />
                      <InputField
                        label="Category Tab"
                        value={item.category}
                        onChange={(v) => {
                          const items = [...config.portfolio.items];
                          items[idx] = { ...item, category: v };
                          setConfig({
                            ...config,
                            portfolio: { ...config.portfolio, items },
                          });
                        }}
                      />
                      <InputField
                        label="Headline Metric"
                        value={item.metric}
                        onChange={(v) => {
                          const items = [...config.portfolio.items];
                          items[idx] = { ...item, metric: v };
                          setConfig({
                            ...config,
                            portfolio: { ...config.portfolio, items },
                          });
                        }}
                      />
                    </div>
                    <TextareaField
                      label="Summary"
                      value={item.summary}
                      onChange={(v) => {
                        const items = [...config.portfolio.items];
                        items[idx] = { ...item, summary: v };
                        setConfig({
                          ...config,
                          portfolio: { ...config.portfolio, items },
                        });
                      }}
                    />
                    <ImageField
                      label="Project Image"
                      value={item.imageUrl}
                      onChange={(url) => {
                        const items = [...config.portfolio.items];
                        items[idx] = { ...item, imageUrl: url };
                        setConfig({
                          ...config,
                          portfolio: { ...config.portfolio, items },
                        });
                      }}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InputField
                        label="Live URL (Optional)"
                        value={item.liveUrl || ''}
                        onChange={(v) => {
                          const items = [...config.portfolio.items];
                          items[idx] = { ...item, liveUrl: v };
                          setConfig({
                            ...config,
                            portfolio: { ...config.portfolio, items },
                          });
                        }}
                      />
                      <InputField
                        label="Tags (comma-separated)"
                        value={item.tags.join(', ')}
                        onChange={(v) => {
                          const items = [...config.portfolio.items];
                          items[idx] = {
                            ...item,
                            tags: v.split(',').map((s) => s.trim()).filter(Boolean),
                          };
                          setConfig({
                            ...config,
                            portfolio: { ...config.portfolio, items },
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Results Wall */}
              <div className="space-y-4 border-t border-white/10 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">
                    Results Wall ({config.resultsWall.items.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig({
                        ...config,
                        resultsWall: {
                          ...config.resultsWall,
                          items: [
                            ...config.resultsWall.items,
                            {
                              id: `rw-${Date.now()}`,
                              brand: 'Client Brand',
                              handle: '@client',
                              metric: '+120% ROI',
                              quote: 'Verified result quote...',
                              platform: 'LinkedIn',
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Result Card
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <InputField
                    label="Section Title"
                    value={config.resultsWall.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        resultsWall: { ...config.resultsWall, title: v },
                      })
                    }
                  />
                  <InputField
                    label="Section Subtitle"
                    value={config.resultsWall.subtitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        resultsWall: { ...config.resultsWall, subtitle: v },
                      })
                    }
                  />
                  <InputField
                    label="CTA Button Text"
                    value={config.resultsWall.ctaText}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        resultsWall: { ...config.resultsWall, ctaText: v },
                      })
                    }
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {config.resultsWall.items.map((rw, idx) => (
                    <div
                      key={rw.id}
                      className="space-y-2 rounded-xl border border-white/10 bg-zinc-950 p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-300">
                          {rw.brand}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const items = config.resultsWall.items.filter((_, i) => i !== idx);
                            setConfig({
                              ...config,
                              resultsWall: { ...config.resultsWall, items },
                            });
                          }}
                          className="rounded p-1 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <InputField
                          label="Brand"
                          value={rw.brand}
                          onChange={(v) => {
                            const items = [...config.resultsWall.items];
                            items[idx] = { ...rw, brand: v };
                            setConfig({
                              ...config,
                              resultsWall: { ...config.resultsWall, items },
                            });
                          }}
                        />
                        <InputField
                          label="Handle"
                          value={rw.handle}
                          onChange={(v) => {
                            const items = [...config.resultsWall.items];
                            items[idx] = { ...rw, handle: v };
                            setConfig({
                              ...config,
                              resultsWall: { ...config.resultsWall, items },
                            });
                          }}
                        />
                        <InputField
                          label="Metric"
                          value={rw.metric}
                          onChange={(v) => {
                            const items = [...config.resultsWall.items];
                            items[idx] = { ...rw, metric: v };
                            setConfig({
                              ...config,
                              resultsWall: { ...config.resultsWall, items },
                            });
                          }}
                        />
                      </div>
                      <TextareaField
                        label="Quote"
                        rows={2}
                        value={rw.quote}
                        onChange={(v) => {
                          const items = [...config.resultsWall.items];
                          items[idx] = { ...rw, quote: v };
                          setConfig({
                            ...config,
                            resultsWall: { ...config.resultsWall, items },
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Framework */}
              <div className="space-y-4 border-t border-white/10 pt-6">
                <h2 className="text-lg font-bold text-white">Agency Framework</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Framework Title"
                    value={config.framework.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        framework: { ...config.framework, title: v },
                      })
                    }
                  />
                  <InputField
                    label="Framework Subtitle"
                    value={config.framework.subtitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        framework: { ...config.framework, subtitle: v },
                      })
                    }
                  />
                </div>
                {config.framework.steps.map((fw, idx) => (
                  <div
                    key={fw.id}
                    className="space-y-2 rounded-xl border border-white/10 bg-zinc-950 p-3.5"
                  >
                    <div className="grid gap-2 sm:grid-cols-3">
                      <InputField
                        label="Number"
                        value={fw.number}
                        onChange={(v) => {
                          const steps = [...config.framework.steps];
                          steps[idx] = { ...fw, number: v };
                          setConfig({ ...config, framework: { ...config.framework, steps } });
                        }}
                      />
                      <div className="sm:col-span-2">
                        <InputField
                          label="Phase Title"
                          value={fw.title}
                          onChange={(v) => {
                            const steps = [...config.framework.steps];
                            steps[idx] = { ...fw, title: v };
                            setConfig({ ...config, framework: { ...config.framework, steps } });
                          }}
                        />
                      </div>
                    </div>
                    <TextareaField
                      label="Description"
                      rows={2}
                      value={fw.description}
                      onChange={(v) => {
                        const steps = [...config.framework.steps];
                        steps[idx] = { ...fw, description: v };
                        setConfig({ ...config, framework: { ...config.framework, steps } });
                      }}
                    />
                    <TextareaField
                      label="Highlights (one per line)"
                      rows={3}
                      value={fw.highlights.join('\n')}
                      onChange={(v) => {
                        const steps = [...config.framework.steps];
                        steps[idx] = {
                          ...fw,
                          highlights: v.split('\n').map((s) => s.trim()).filter(Boolean),
                        };
                        setConfig({ ...config, framework: { ...config.framework, steps } });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. PRICING & PROCESS */}
          {activeTab === 'pricing' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Pricing Tiers ({config.pricing.tiers.length})
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Fully customize one-time sprints, monthly retainers, badges, prices, and features.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next: PricingTier = {
                      id: `pr-${Date.now()}`,
                      name: 'New Plan',
                      badge: 'POPULAR',
                      description: 'Describe who this plan is best for...',
                      originalPrice: '',
                      price: '$4,500',
                      priceNote: 'per month',
                      slotsText: 'Limited Availability',
                      ctaText: 'GET STARTED',
                      ctaHref: '#talk-to-us',
                      highlighted: false,
                      features: ['Feature 1', 'Feature 2', 'Feature 3'],
                    };
                    setConfig({
                      ...config,
                      pricing: {
                        ...config.pricing,
                        tiers: [...config.pricing.tiers, next],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Pricing Tier
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Pricing Section Title"
                  value={config.pricing.title}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pricing: { ...config.pricing, title: v },
                    })
                  }
                />
                <InputField
                  label="Pricing Section Subtitle"
                  value={config.pricing.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pricing: { ...config.pricing, subtitle: v },
                    })
                  }
                />
              </div>

              <div className="space-y-4">
                {config.pricing.tiers.map((tier: PricingTier, idx: number) => (
                  <div
                    key={tier.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                      <span className="text-xs font-bold text-indigo-300">
                        Plan #{idx + 1} · {tier.name}
                      </span>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                          <input
                            type="checkbox"
                            checked={Boolean(tier.highlighted)}
                            onChange={(e) => {
                              const tiers = [...config.pricing.tiers];
                              tiers[idx] = { ...tier, highlighted: e.target.checked };
                              setConfig({
                                ...config,
                                pricing: { ...config.pricing, tiers },
                              });
                            }}
                            className="accent-indigo-600"
                          />
                          Highlight Card (Indigo Glow)
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const tiers = config.pricing.tiers.filter((_, i) => i !== idx);
                            setConfig({
                              ...config,
                              pricing: { ...config.pricing, tiers },
                            });
                          }}
                          className="rounded p-1 text-red-400 hover:bg-red-500/10"
                          title="Delete Plan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <InputField
                        label="Tier Name"
                        value={tier.name}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, name: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                      <InputField
                        label="Badge (e.g. SAVE $2,000 / MO)"
                        value={tier.badge || ''}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, badge: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                      <InputField
                        label="Availability / Slots Text"
                        value={tier.slotsText}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, slotsText: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <InputField
                        label="Price (e.g. $3,500)"
                        value={tier.price}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, price: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                      <InputField
                        label="Original Strikethrough Price (Optional)"
                        value={tier.originalPrice || ''}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, originalPrice: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                      <InputField
                        label="Billing Period / Note (e.g. One-time sprint or per month)"
                        value={tier.priceNote}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, priceNote: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InputField
                        label="CTA Button Text"
                        value={tier.ctaText}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, ctaText: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                      <InputField
                        label="CTA Button Link"
                        value={tier.ctaHref}
                        onChange={(v) => {
                          const tiers = [...config.pricing.tiers];
                          tiers[idx] = { ...tier, ctaHref: v };
                          setConfig({
                            ...config,
                            pricing: { ...config.pricing, tiers },
                          });
                        }}
                      />
                    </div>

                    <TextareaField
                      label="Description"
                      value={tier.description}
                      onChange={(v) => {
                        const tiers = [...config.pricing.tiers];
                        tiers[idx] = { ...tier, description: v };
                        setConfig({
                          ...config,
                          pricing: { ...config.pricing, tiers },
                        });
                      }}
                    />
                    <TextareaField
                      label="Features (one per line)"
                      rows={4}
                      value={tier.features.join('\n')}
                      onChange={(v) => {
                        const tiers = [...config.pricing.tiers];
                        tiers[idx] = {
                          ...tier,
                          features: v
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setConfig({
                          ...config,
                          pricing: { ...config.pricing, tiers },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">Process Steps</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig({
                        ...config,
                        process: {
                          ...config.process,
                          steps: [
                            ...config.process.steps,
                            {
                              id: `ps-${Date.now()}`,
                              number: String(config.process.steps.length + 1).padStart(2, '0'),
                              title: 'New Step',
                              description: 'Describe this step...',
                              visualTag: 'STEP',
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1 text-xs text-white hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Step
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Process Section Title"
                    value={config.process.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        process: { ...config.process, title: v },
                      })
                    }
                  />
                  <InputField
                    label="Process Section Subtitle"
                    value={config.process.subtitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        process: { ...config.process, subtitle: v },
                      })
                    }
                  />
                </div>
                {config.process.steps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-indigo-400">
                        Step {step.number}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const steps = config.process.steps.filter((_, i) => i !== idx);
                          setConfig({
                            ...config,
                            process: { ...config.process, steps },
                          });
                        }}
                        className="rounded p-1 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <InputField
                        label="Number"
                        value={step.number}
                        onChange={(v) => {
                          const steps = [...config.process.steps];
                          steps[idx] = { ...step, number: v };
                          setConfig({
                            ...config,
                            process: { ...config.process, steps },
                          });
                        }}
                      />
                      <InputField
                        label="Step Title"
                        value={step.title}
                        onChange={(v) => {
                          const steps = [...config.process.steps];
                          steps[idx] = { ...step, title: v };
                          setConfig({
                            ...config,
                            process: { ...config.process, steps },
                          });
                        }}
                      />
                      <InputField
                        label="Visual Tag"
                        value={step.visualTag}
                        onChange={(v) => {
                          const steps = [...config.process.steps];
                          steps[idx] = { ...step, visualTag: v };
                          setConfig({
                            ...config,
                            process: { ...config.process, steps },
                          });
                        }}
                      />
                    </div>
                    <TextareaField
                      label="Description"
                      value={step.description}
                      onChange={(v) => {
                        const steps = [...config.process.steps];
                        steps[idx] = { ...step, description: v };
                        setConfig({
                          ...config,
                          process: { ...config.process, steps },
                        });
                      }}
                    />
                    <ImageField
                      label="Step Illustration Image (Optional)"
                      value={step.imageUrl}
                      onChange={(url) => {
                        const steps = [...config.process.steps];
                        steps[idx] = { ...step, imageUrl: url };
                        setConfig({
                          ...config,
                          process: { ...config.process, steps },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-white/10 pt-5">
                <h2 className="text-lg font-bold text-white">
                  Project Inquiry Form Text
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Form Section Title"
                    value={config.intakeForm.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        intakeForm: { ...config.intakeForm, title: v },
                      })
                    }
                  />
                  <InputField
                    label="Submit Button Text"
                    value={config.intakeForm.submitText}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        intakeForm: { ...config.intakeForm, submitText: v },
                      })
                    }
                  />
                </div>
                <TextareaField
                  label="Form Subtitle"
                  rows={2}
                  value={config.intakeForm.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      intakeForm: { ...config.intakeForm, subtitle: v },
                    })
                  }
                />
              </div>
            </div>
          )}

          {/* 7. REVIEWS & FAQ */}
          {activeTab === 'reviews' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Client Reviews</h2>
                <button
                  type="button"
                  onClick={() => {
                    const next: ReviewItem = {
                      id: `rv-${Date.now()}`,
                      quote: 'Great experience working with Semantic Error!',
                      author: 'Client Name',
                      role: 'Founder',
                      company: 'Company',
                    };
                    setConfig({
                      ...config,
                      reviews: {
                        ...config.reviews,
                        items: [next, ...config.reviews.items],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Review
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  label="Reviews Section Title"
                  value={config.reviews.title}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      reviews: { ...config.reviews, title: v },
                    })
                  }
                />
                <InputField
                  label="Reviews Section Subtitle"
                  value={config.reviews.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      reviews: { ...config.reviews, subtitle: v },
                    })
                  }
                />
              </div>

              <div className="space-y-4">
                {config.reviews.items.map((rev, idx) => (
                  <div
                    key={rev.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex justify-between">
                      <span className="text-xs font-semibold text-white">
                        {rev.author} · {rev.company}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const items = config.reviews.items.filter(
                            (_, i) => i !== idx
                          );
                          setConfig({
                            ...config,
                            reviews: { ...config.reviews, items },
                          });
                        }}
                        className="rounded p-1 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <TextareaField
                      label="Quote"
                      value={rev.quote}
                      onChange={(v) => {
                        const items = [...config.reviews.items];
                        items[idx] = { ...rev, quote: v };
                        setConfig({
                          ...config,
                          reviews: { ...config.reviews, items },
                        });
                      }}
                    />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <InputField
                        label="Author"
                        value={rev.author}
                        onChange={(v) => {
                          const items = [...config.reviews.items];
                          items[idx] = { ...rev, author: v };
                          setConfig({
                            ...config,
                            reviews: { ...config.reviews, items },
                          });
                        }}
                      />
                      <InputField
                        label="Role"
                        value={rev.role}
                        onChange={(v) => {
                          const items = [...config.reviews.items];
                          items[idx] = { ...rev, role: v };
                          setConfig({
                            ...config,
                            reviews: { ...config.reviews, items },
                          });
                        }}
                      />
                      <InputField
                        label="Company"
                        value={rev.company}
                        onChange={(v) => {
                          const items = [...config.reviews.items];
                          items[idx] = { ...rev, company: v };
                          setConfig({
                            ...config,
                            reviews: { ...config.reviews, items },
                          });
                        }}
                      />
                    </div>
                    <ImageField
                      label="Avatar (Optional)"
                      value={rev.avatarUrl}
                      onChange={(url) => {
                        const items = [...config.reviews.items];
                        items[idx] = { ...rev, avatarUrl: url };
                        setConfig({
                          ...config,
                          reviews: { ...config.reviews, items },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">FAQ Items</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const next: FaqItem = {
                        id: `fq-${Date.now()}`,
                        number: String(config.faq.items.length + 1).padStart(
                          2,
                          '0'
                        ),
                        question: 'New Question?',
                        answer: 'Answer here.',
                      };
                      setConfig({
                        ...config,
                        faq: {
                          ...config.faq,
                          items: [...config.faq.items, next],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add FAQ
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <InputField
                    label="FAQ Title"
                    value={config.faq.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        faq: { ...config.faq, title: v },
                      })
                    }
                  />
                  <InputField
                    label="FAQ Subtitle"
                    value={config.faq.subtitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        faq: { ...config.faq, subtitle: v },
                      })
                    }
                  />
                  <InputField
                    label="FAQ Bottom CTA Text"
                    value={config.faq.ctaText}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        faq: { ...config.faq, ctaText: v },
                      })
                    }
                  />
                </div>

                {config.faq.items.map((fq, idx) => (
                  <div
                    key={fq.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex justify-between">
                      <span className="font-mono text-xs text-indigo-400">
                        [ {fq.number} ]
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const items = config.faq.items.filter(
                            (_, i) => i !== idx
                          );
                          setConfig({
                            ...config,
                            faq: { ...config.faq, items },
                          });
                        }}
                        className="rounded p-1 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <InputField
                      label="Question"
                      value={fq.question}
                      onChange={(v) => {
                        const items = [...config.faq.items];
                        items[idx] = { ...fq, question: v };
                        setConfig({
                          ...config,
                          faq: { ...config.faq, items },
                        });
                      }}
                    />
                    <TextareaField
                      label="Answer"
                      value={fq.answer}
                      onChange={(v) => {
                        const items = [...config.faq.items];
                        items[idx] = { ...fq, answer: v };
                        setConfig({
                          ...config,
                          faq: { ...config.faq, items },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. ALL PAGES + CUSTOM PAGE BUILDER */}
          {activeTab === 'pages' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <h2 className="text-lg font-bold text-white">
                Built-in Pages Content & Images
              </h2>

              {/* About Page */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
                <h3 className="text-sm font-bold text-indigo-300">
                  /about Page
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="About Title"
                    value={config.pages.about.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          about: { ...config.pages.about, title: v },
                        },
                      })
                    }
                  />
                  <InputField
                    label="Story Heading"
                    value={config.pages.about.storyTitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          about: { ...config.pages.about, storyTitle: v },
                        },
                      })
                    }
                  />
                </div>
                <TextareaField
                  label="About Subtitle"
                  value={config.pages.about.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        about: { ...config.pages.about, subtitle: v },
                      },
                    })
                  }
                />
                <TextareaField
                  label="Story Body"
                  rows={4}
                  value={config.pages.about.storyBody}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        about: { ...config.pages.about, storyBody: v },
                      },
                    })
                  }
                />
                <div className="grid gap-2 sm:grid-cols-4">
                  {config.pages.about.stats.map((st, idx) => (
                    <div key={idx} className="space-y-1.5 rounded-lg border border-white/10 bg-black p-2.5">
                      <InputField
                        label={`Stat ${idx + 1} Value`}
                        value={st.value}
                        onChange={(v) => {
                          const stats = [...config.pages.about.stats];
                          stats[idx] = { ...st, value: v };
                          setConfig({
                            ...config,
                            pages: { ...config.pages, about: { ...config.pages.about, stats } },
                          });
                        }}
                      />
                      <InputField
                        label="Label"
                        value={st.label}
                        onChange={(v) => {
                          const stats = [...config.pages.about.stats];
                          stats[idx] = { ...st, label: v };
                          setConfig({
                            ...config,
                            pages: { ...config.pages, about: { ...config.pages.about, stats } },
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
                <ImageField
                  label="About Hero Image"
                  value={config.pages.about.heroImage}
                  onChange={(url) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        about: { ...config.pages.about, heroImage: url },
                      },
                    })
                  }
                />
              </div>

              {/* Services Page */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
                <h3 className="text-sm font-bold text-indigo-300">
                  /services Page
                </h3>
                <InputField
                  label="Services Title"
                  value={config.pages.services.title}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        services: { ...config.pages.services, title: v },
                      },
                    })
                  }
                />
                <TextareaField
                  label="Services Subtitle"
                  value={config.pages.services.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        services: { ...config.pages.services, subtitle: v },
                      },
                    })
                  }
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Bottom CTA Title"
                    value={config.pages.services.bottomCtaTitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          services: { ...config.pages.services, bottomCtaTitle: v },
                        },
                      })
                    }
                  />
                  <InputField
                    label="Bottom CTA Text"
                    value={config.pages.services.bottomCtaText}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          services: { ...config.pages.services, bottomCtaText: v },
                        },
                      })
                    }
                  />
                </div>
                <ImageField
                  label="Services Hero Image"
                  value={config.pages.services.heroImage}
                  onChange={(url) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        services: { ...config.pages.services, heroImage: url },
                      },
                    })
                  }
                />
              </div>

              {/* Case Studies Page */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
                <h3 className="text-sm font-bold text-indigo-300">
                  /case-studies Page
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Page Title"
                    value={config.pages.caseStudies.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          caseStudies: { ...config.pages.caseStudies, title: v },
                        },
                      })
                    }
                  />
                  <InputField
                    label="Featured Metric Badge"
                    value={config.pages.caseStudies.featuredMetric}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          caseStudies: { ...config.pages.caseStudies, featuredMetric: v },
                        },
                      })
                    }
                  />
                </div>
                <InputField
                  label="Page Subtitle"
                  value={config.pages.caseStudies.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        caseStudies: { ...config.pages.caseStudies, subtitle: v },
                      },
                    })
                  }
                />
                <InputField
                  label="Featured Case Study Title"
                  value={config.pages.caseStudies.featuredTitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        caseStudies: {
                          ...config.pages.caseStudies,
                          featuredTitle: v,
                        },
                      },
                    })
                  }
                />
                <TextareaField
                  label="Featured Summary"
                  value={config.pages.caseStudies.featuredSummary}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        caseStudies: {
                          ...config.pages.caseStudies,
                          featuredSummary: v,
                        },
                      },
                    })
                  }
                />
                <ImageField
                  label="Featured Image"
                  value={config.pages.caseStudies.featuredImage}
                  onChange={(url) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        caseStudies: {
                          ...config.pages.caseStudies,
                          featuredImage: url,
                        },
                      },
                    })
                  }
                />
              </div>

              {/* Contact Page */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
                <h3 className="text-sm font-bold text-indigo-300">
                  /contact Page
                </h3>
                <InputField
                  label="Contact Title"
                  value={config.pages.contact.title}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        contact: { ...config.pages.contact, title: v },
                      },
                    })
                  }
                />
                <TextareaField
                  label="Contact Subtitle"
                  rows={2}
                  value={config.pages.contact.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        contact: { ...config.pages.contact, subtitle: v },
                      },
                    })
                  }
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Office Hours"
                    value={config.pages.contact.officeHours}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          contact: { ...config.pages.contact, officeHours: v },
                        },
                      })
                    }
                  />
                  <InputField
                    label="Response Time"
                    value={config.pages.contact.responseTime}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          contact: { ...config.pages.contact, responseTime: v },
                        },
                      })
                    }
                  />
                </div>
              </div>

              {/* Privacy Policy */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
                <h3 className="text-sm font-bold text-indigo-300">
                  /privacy-policy Page
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Page Title"
                    value={config.pages.privacyPolicy.title}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          privacyPolicy: { ...config.pages.privacyPolicy, title: v },
                        },
                      })
                    }
                  />
                  <InputField
                    label="Effective Date"
                    value={config.pages.privacyPolicy.effectiveDate}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          privacyPolicy: { ...config.pages.privacyPolicy, effectiveDate: v },
                        },
                      })
                    }
                  />
                </div>
                <TextareaField
                  label="Privacy Policy Body"
                  rows={5}
                  value={config.pages.privacyPolicy.body}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        privacyPolicy: {
                          ...config.pages.privacyPolicy,
                          body: v,
                        },
                      },
                    })
                  }
                />
              </div>

              {/* Personal Branding Page */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
                <h3 className="text-sm font-bold text-indigo-300">
                  /personal-branding Page
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Badge"
                    value={config.pages.personalBranding.badge}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          personalBranding: {
                            ...config.pages.personalBranding,
                            badge: v,
                          },
                        },
                      })
                    }
                  />
                  <InputField
                    label="Retainer Price"
                    value={config.pages.personalBranding.packagePrice}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          personalBranding: {
                            ...config.pages.personalBranding,
                            packagePrice: v,
                          },
                        },
                      })
                    }
                  />
                </div>
                <InputField
                  label="Headline"
                  value={config.pages.personalBranding.title}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        personalBranding: {
                          ...config.pages.personalBranding,
                          title: v,
                        },
                      },
                    })
                  }
                />
                <TextareaField
                  label="Subtitle"
                  value={config.pages.personalBranding.subtitle}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        personalBranding: {
                          ...config.pages.personalBranding,
                          subtitle: v,
                        },
                      },
                    })
                  }
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Retainer Package Title"
                    value={config.pages.personalBranding.packageTitle}
                    onChange={(v) =>
                      setConfig({
                        ...config,
                        pages: {
                          ...config.pages,
                          personalBranding: {
                            ...config.pages.personalBranding,
                            packageTitle: v,
                          },
                        },
                      })
                    }
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {config.pages.personalBranding.stats.slice(0, 2).map((st, idx) => (
                      <InputField
                        key={idx}
                        label={st.label}
                        value={st.value}
                        onChange={(v) => {
                          const stats = [...config.pages.personalBranding.stats];
                          stats[idx] = { ...st, value: v };
                          setConfig({
                            ...config,
                            pages: {
                              ...config.pages,
                              personalBranding: {
                                ...config.pages.personalBranding,
                                stats,
                              },
                            },
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>
                <TextareaField
                  label="Retainer Package Features (one per line)"
                  rows={4}
                  value={config.pages.personalBranding.packageFeatures.join('\n')}
                  onChange={(v) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        personalBranding: {
                          ...config.pages.personalBranding,
                          packageFeatures: v
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      },
                    })
                  }
                />
                <ImageField
                  label="Personal Branding Hero Image (Optional)"
                  value={config.pages.personalBranding.heroImage}
                  onChange={(url) =>
                    setConfig({
                      ...config,
                      pages: {
                        ...config.pages,
                        personalBranding: {
                          ...config.pages.personalBranding,
                          heroImage: url,
                        },
                      },
                    })
                  }
                />
              </div>

              {/* Custom Dynamic Pages */}
              <div className="space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Custom Pages (/p/your-slug)
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Create unlimited landing pages and link them in your header.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next: CustomPage = {
                        id: `cp-${Date.now()}`,
                        slug: `landing-${config.customPages.length + 1}`,
                        title: 'New Custom Page',
                        subtitle: 'Subtitle goes here',
                        content: 'Write your page content here...',
                        published: true,
                      };
                      setConfig({
                        ...config,
                        customPages: [...config.customPages, next],
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Create Page
                  </button>
                </div>

                {config.customPages.map((cp, idx) => (
                  <div
                    key={cp.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/p/${cp.slug}`}
                        target="_blank"
                        className="text-xs font-mono text-indigo-400 hover:underline"
                      >
                        /p/{cp.slug} ↗
                      </Link>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                          <input
                            type="checkbox"
                            checked={cp.published}
                            onChange={(e) => {
                              const pages = [...config.customPages];
                              pages[idx] = { ...cp, published: e.target.checked };
                              setConfig({ ...config, customPages: pages });
                            }}
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const pages = config.customPages.filter(
                              (_, i) => i !== idx
                            );
                            setConfig({ ...config, customPages: pages });
                          }}
                          className="rounded p-1 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InputField
                        label="Page Title"
                        value={cp.title}
                        onChange={(v) => {
                          const pages = [...config.customPages];
                          pages[idx] = { ...cp, title: v };
                          setConfig({ ...config, customPages: pages });
                        }}
                      />
                      <InputField
                        label="URL Slug"
                        value={cp.slug}
                        onChange={(v) => {
                          const pages = [...config.customPages];
                          pages[idx] = {
                            ...cp,
                            slug: v.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                          };
                          setConfig({ ...config, customPages: pages });
                        }}
                      />
                    </div>
                    <InputField
                      label="Subtitle"
                      value={cp.subtitle}
                      onChange={(v) => {
                        const pages = [...config.customPages];
                        pages[idx] = { ...cp, subtitle: v };
                        setConfig({ ...config, customPages: pages });
                      }}
                    />
                    <TextareaField
                      label="Page Content"
                      rows={4}
                      value={cp.content}
                      onChange={(v) => {
                        const pages = [...config.customPages];
                        pages[idx] = { ...cp, content: v };
                        setConfig({ ...config, customPages: pages });
                      }}
                    />
                    <ImageField
                      label="Hero Image (Optional)"
                      value={cp.heroImage}
                      onChange={(url) => {
                        const pages = [...config.customPages];
                        pages[idx] = { ...cp, heroImage: url };
                        setConfig({ ...config, customPages: pages });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. BLOG POSTS */}
          {activeTab === 'blog' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Blog Posts</h2>
                <button
                  type="button"
                  onClick={() => {
                    const next: BlogPost = {
                      id: `bp-${Date.now()}`,
                      slug: `post-${Date.now()}`,
                      title: 'New Blog Post',
                      excerpt: 'Short summary...',
                      content: 'Write your article here...',
                      category: 'Growth Strategy',
                      author: config.brand.name,
                      publishedAt: new Date().toISOString().slice(0, 10),
                      published: true,
                    };
                    setConfig({
                      ...config,
                      blogPosts: [next, ...config.blogPosts],
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> New Post
                </button>
              </div>

              <div className="space-y-4">
                {config.blogPosts.map((post, idx) => (
                  <div
                    key={post.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-zinc-950 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {post.title}
                      </span>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                          <input
                            type="checkbox"
                            checked={post.published}
                            onChange={(e) => {
                              const posts = [...config.blogPosts];
                              posts[idx] = {
                                ...post,
                                published: e.target.checked,
                              };
                              setConfig({ ...config, blogPosts: posts });
                            }}
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const posts = config.blogPosts.filter(
                              (_, i) => i !== idx
                            );
                            setConfig({ ...config, blogPosts: posts });
                          }}
                          className="rounded p-1 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <InputField
                        label="Title"
                        value={post.title}
                        onChange={(v) => {
                          const posts = [...config.blogPosts];
                          posts[idx] = { ...post, title: v };
                          setConfig({ ...config, blogPosts: posts });
                        }}
                      />
                      <InputField
                        label="Category"
                        value={post.category}
                        onChange={(v) => {
                          const posts = [...config.blogPosts];
                          posts[idx] = { ...post, category: v };
                          setConfig({ ...config, blogPosts: posts });
                        }}
                      />
                      <InputField
                        label="Date"
                        value={post.publishedAt}
                        onChange={(v) => {
                          const posts = [...config.blogPosts];
                          posts[idx] = { ...post, publishedAt: v };
                          setConfig({ ...config, blogPosts: posts });
                        }}
                      />
                    </div>
                    <InputField
                      label="Excerpt"
                      value={post.excerpt}
                      onChange={(v) => {
                        const posts = [...config.blogPosts];
                        posts[idx] = { ...post, excerpt: v };
                        setConfig({ ...config, blogPosts: posts });
                      }}
                    />
                    <TextareaField
                      label="Article Content"
                      rows={4}
                      value={post.content}
                      onChange={(v) => {
                        const posts = [...config.blogPosts];
                        posts[idx] = { ...post, content: v };
                        setConfig({ ...config, blogPosts: posts });
                      }}
                    />
                    <ImageField
                      label="Cover Image (Optional)"
                      value={post.coverImage}
                      onChange={(url) => {
                        const posts = [...config.blogPosts];
                        posts[idx] = { ...post, coverImage: url };
                        setConfig({ ...config, blogPosts: posts });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. LEADS */}
          {activeTab === 'leads' && (() => {
            const filteredLeads = leads.filter((lead) => {
              const matchesStatus =
                leadStatusFilter === 'all' || lead.status === leadStatusFilter;
              const q = leadSearch.trim().toLowerCase();
              const matchesSearch =
                !q ||
                lead.name.toLowerCase().includes(q) ||
                lead.email.toLowerCase().includes(q) ||
                (lead.phone || '').toLowerCase().includes(q) ||
                (lead.company || '').toLowerCase().includes(q) ||
                (lead.specialty || '').toLowerCase().includes(q);
              return matchesStatus && matchesSearch;
            });

            return (
            <div className="space-y-4 rounded-2xl border border-white/10 bg-black p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-white">
                  Submitted Project Inquiries ({filteredLeads.length})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search name, email, service..."
                    className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                  />
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value)}
                    className="rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="all">All Status</option>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={fetchWorkspaceData}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
                  >
                    Refresh
                  </button>
                </div>
              </div>

              {loadingLeads ? (
                <p className="text-xs text-zinc-500">Loading inquiries...</p>
              ) : filteredLeads.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-zinc-950 p-8 text-center text-sm text-zinc-500">
                  No matching project inquiries found.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl border border-white/10 bg-zinc-950 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {lead.name}{' '}
                            <span className="text-xs font-normal text-zinc-400">
                              ({lead.email}
                              {lead.phone ? ` · ${lead.phone}` : ''})
                            </span>
                          </p>
                          <p className="text-xs text-indigo-400">
                            {lead.company ? `${lead.company} · ` : ''}
                            {lead.specialty || 'General Inquiry'}
                            {lead.budget ? ` · ${lead.budget}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => convertLeadToClient(lead)}
                            className="rounded border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/20"
                          >
                            + Convert to Client
                          </button>
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              handleLeadStatus(
                                lead.id,
                                e.target.value as LeadInquiry['status']
                              )
                            }
                            className="rounded border border-white/15 bg-black px-2 py-1 text-xs text-white"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="rounded p-1 text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                        {lead.message}
                      </p>
                      <p className="mt-2 text-[10px] text-zinc-600">
                        {new Date(lead.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            );
          })()}

          {/* 11. SECTION VISIBILITY */}
          {activeTab === 'visibility' && (
            <div className="space-y-4 rounded-2xl border border-white/10 bg-black p-6">
              <h2 className="text-lg font-bold text-white">
                Homepage Section Visibility
              </h2>
              <p className="text-xs text-zinc-400">
                Toggle any homepage section on or off. Click Publish Changes to apply.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  Object.keys(config.sectionVisibility) as Array<
                    keyof typeof config.sectionVisibility
                  >
                ).map((key) => (
                  <label
                    key={key}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-sm text-white"
                  >
                    <span className="capitalize">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <input
                      type="checkbox"
                      checked={config.sectionVisibility[key]}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          sectionVisibility: {
                            ...config.sectionVisibility,
                            [key]: e.target.checked,
                          },
                        })
                      }
                      className="h-4 w-4 accent-indigo-600"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* 12. BACKUP / IMPORT / RESET */}
          {activeTab === 'backup' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black p-6">
              <h2 className="text-lg font-bold text-white">
                Backup, Import & Reset
              </h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <Download className="h-4 w-4" />
                  Export Site Config (.json)
                </button>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10">
                  <Upload className="h-4 w-4" />
                  Import Site Config (.json)
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset to Semantic Error Defaults
                </button>
              </div>
            </div>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
      />
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
      />
    </div>
  );
}
