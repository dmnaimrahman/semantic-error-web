import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { put, list } from '@vercel/blob';
import { defaultSiteData } from '@/data/defaultSiteData';
import {
  AdminUser,
  ClientRecord,
  Invoice,
  LeadInquiry,
  SiteConfig,
} from '@/types/site';

export type StorageBackend =
  | 'supabase'
  | 'upstash-redis'
  | 'vercel-blob'
  | 'local-file';

const SITE_CONFIG_KEY = 'semantic-error:site-config';
const LEADS_KEY = 'semantic-error:leads';
const LOCAL_DATA_DIR = path.join(process.cwd(), 'data');
const LOCAL_CONFIG_PATH = path.join(LOCAL_DATA_DIR, 'site-config.json');
const LOCAL_LEADS_PATH = path.join(LOCAL_DATA_DIR, 'leads.json');

function getSupabaseClient(): SupabaseClient | null {
  const url =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getRedisCreds(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return { url: url.replace(/\/$/, ''), token };
  return null;
}

export function getStorageBackend(): StorageBackend {
  if (getSupabaseClient()) return 'supabase';
  if (getRedisCreds()) return 'upstash-redis';
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'vercel-blob';
  return 'local-file';
}

export function isVercelReadOnlyWarning(): boolean {
  return Boolean(process.env.VERCEL) && getStorageBackend() === 'local-file';
}

export function isCloudinaryConfigured(): boolean {
  if (process.env.CLOUDINARY_URL) return true;
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

async function redisGet<T>(key: string): Promise<T | null> {
  const creds = getRedisCreds();
  if (!creds) return null;
  const res = await fetch(`${creds.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${creds.token}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return null;
  return JSON.parse(data.result) as T;
}

async function redisSet(key: string, value: unknown): Promise<void> {
  const creds = getRedisCreds();
  if (!creds) throw new Error('Redis credentials missing');
  const payload = JSON.stringify(value);
  const res = await fetch(`${creds.url}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${creds.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Failed to persist to Redis (${res.status})`);
  }
}

async function blobGetJson<T>(pathname: string): Promise<T | null> {
  try {
    const { blobs } = await list({ prefix: pathname, limit: 1 });
    const match = blobs.find((b) => b.pathname === pathname) || blobs[0];
    if (!match) return null;
    const res = await fetch(match.url, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function blobSetJson(pathname: string, value: unknown): Promise<void> {
  await put(pathname, JSON.stringify(value, null, 2), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

function mergeWithDefaults(partial: Partial<SiteConfig> | null): SiteConfig {
  if (!partial) return defaultSiteData;
  return {
    ...defaultSiteData,
    ...partial,
    brand: { ...defaultSiteData.brand, ...(partial.brand || {}) },
    seo: { ...defaultSiteData.seo, ...(partial.seo || {}) },
    header: { ...defaultSiteData.header, ...(partial.header || {}) },
    hero: { ...defaultSiteData.hero, ...(partial.hero || {}) },
    proofBar: { ...defaultSiteData.proofBar, ...(partial.proofBar || {}) },
    pillars: { ...defaultSiteData.pillars, ...(partial.pillars || {}) },
    specialties: {
      ...defaultSiteData.specialties,
      ...(partial.specialties || {}),
    },
    portfolio: { ...defaultSiteData.portfolio, ...(partial.portfolio || {}) },
    resultsWall: {
      ...defaultSiteData.resultsWall,
      ...(partial.resultsWall || {}),
    },
    framework: { ...defaultSiteData.framework, ...(partial.framework || {}) },
    pricing: { ...defaultSiteData.pricing, ...(partial.pricing || {}) },
    process: { ...defaultSiteData.process, ...(partial.process || {}) },
    intakeForm: {
      ...defaultSiteData.intakeForm,
      ...(partial.intakeForm || {}),
    },
    reviews: { ...defaultSiteData.reviews, ...(partial.reviews || {}) },
    faq: { ...defaultSiteData.faq, ...(partial.faq || {}) },
    sectionVisibility: {
      ...defaultSiteData.sectionVisibility,
      ...(partial.sectionVisibility || {}),
    },
    pages: {
      about: { ...defaultSiteData.pages.about, ...(partial.pages?.about || {}) },
      services: {
        ...defaultSiteData.pages.services,
        ...(partial.pages?.services || {}),
      },
      caseStudies: {
        ...defaultSiteData.pages.caseStudies,
        ...(partial.pages?.caseStudies || {}),
      },
      contact: {
        ...defaultSiteData.pages.contact,
        ...(partial.pages?.contact || {}),
      },
      privacyPolicy: {
        ...defaultSiteData.pages.privacyPolicy,
        ...(partial.pages?.privacyPolicy || {}),
      },
      personalBranding: {
        ...defaultSiteData.pages.personalBranding,
        ...(partial.pages?.personalBranding || {}),
      },
    },
    customPages: Array.isArray(partial.customPages)
      ? partial.customPages
      : defaultSiteData.customPages,
    blogPosts: Array.isArray(partial.blogPosts)
      ? partial.blogPosts
      : defaultSiteData.blogPosts,
    footer: { ...defaultSiteData.footer, ...(partial.footer || {}) },
  };
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const backend = getStorageBackend();
  try {
    if (backend === 'supabase') {
      const supabase = getSupabaseClient()!;
      const { data, error } = await supabase
        .from('semantic_error_config')
        .select('config')
        .eq('id', 'main')
        .maybeSingle();
      if (error || !data?.config) return defaultSiteData;
      return mergeWithDefaults(data.config as Partial<SiteConfig>);
    }
    if (backend === 'upstash-redis') {
      const saved = await redisGet<Partial<SiteConfig>>(SITE_CONFIG_KEY);
      return mergeWithDefaults(saved);
    }
    if (backend === 'vercel-blob') {
      const saved = await blobGetJson<Partial<SiteConfig>>(
        'config/site-config.json'
      );
      return mergeWithDefaults(saved);
    }
    const raw = await fs.readFile(LOCAL_CONFIG_PATH, 'utf-8');
    return mergeWithDefaults(JSON.parse(raw) as Partial<SiteConfig>);
  } catch {
    return defaultSiteData;
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<SiteConfig> {
  const merged = mergeWithDefaults(config);
  const backend = getStorageBackend();

  if (backend === 'supabase') {
    const supabase = getSupabaseClient()!;
    const { error } = await supabase.from('semantic_error_config').upsert(
      {
        id: 'main',
        config: merged,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      throw new Error(`Supabase save failed: ${error.message}`);
    }
    return merged;
  }
  if (backend === 'upstash-redis') {
    await redisSet(SITE_CONFIG_KEY, merged);
    return merged;
  }
  if (backend === 'vercel-blob') {
    await blobSetJson('config/site-config.json', merged);
    return merged;
  }
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_CONFIG_PATH, JSON.stringify(merged, null, 2), 'utf-8');
  return merged;
}

export async function getLeads(): Promise<LeadInquiry[]> {
  const backend = getStorageBackend();
  try {
    if (backend === 'supabase') {
      const supabase = getSupabaseClient()!;
      const { data, error } = await supabase
        .from('semantic_error_leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (error || !data) return [];
      return data.map((row) => {
        const rawBudget = row.budget ? String(row.budget) : '';
        const phoneFromBudget = rawBudget.startsWith('phone:')
          ? rawBudget.slice(6)
          : '';
        return {
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
          phone: row.phone ? String(row.phone) : phoneFromBudget,
          company: row.company ? String(row.company) : '',
          specialty: row.specialty ? String(row.specialty) : '',
          budget: rawBudget.startsWith('phone:') ? '' : rawBudget,
          message: String(row.message || ''),
          status: (row.status as LeadInquiry['status']) || 'new',
          createdAt: String(row.created_at),
        };
      });
    }
    if (backend === 'upstash-redis') {
      return (await redisGet<LeadInquiry[]>(LEADS_KEY)) || [];
    }
    if (backend === 'vercel-blob') {
      return (await blobGetJson<LeadInquiry[]>('config/leads.json')) || [];
    }
    const raw = await fs.readFile(LOCAL_LEADS_PATH, 'utf-8');
    return JSON.parse(raw) as LeadInquiry[];
  } catch {
    return [];
  }
}

export async function saveLeads(leads: LeadInquiry[]): Promise<void> {
  const backend = getStorageBackend();
  if (backend === 'upstash-redis') {
    await redisSet(LEADS_KEY, leads);
    return;
  }
  if (backend === 'vercel-blob') {
    await blobSetJson('config/leads.json', leads);
    return;
  }
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_LEADS_PATH, JSON.stringify(leads, null, 2), 'utf-8');
}

export async function createLead(lead: LeadInquiry): Promise<void> {
  const backend = getStorageBackend();
  if (backend === 'supabase') {
    const supabase = getSupabaseClient()!;
    const { error } = await supabase.from('semantic_error_leads').insert({
      id: lead.id,
      name: lead.name,
      email: lead.email,
      phone: lead.phone || '',
      company: lead.company || '',
      specialty: lead.specialty || '',
      budget: lead.budget || '',
      message: lead.message || '',
      status: lead.status,
      created_at: lead.createdAt,
    });
    if (error) {
      if (error.message.includes('phone')) {
        const { error: fallbackErr } = await supabase
          .from('semantic_error_leads')
          .insert({
            id: lead.id,
            name: lead.name,
            email: lead.email,
            company: lead.company || '',
            specialty: lead.specialty || '',
            budget: lead.phone ? `phone:${lead.phone}` : lead.budget || '',
            message: lead.message || '',
            status: lead.status,
            created_at: lead.createdAt,
          });
        if (fallbackErr) {
          throw new Error(`Supabase insert failed: ${fallbackErr.message}`);
        }
        return;
      }
      throw new Error(`Supabase insert failed: ${error.message}`);
    }
    return;
  }
  const existing = await getLeads();
  await saveLeads([lead, ...existing]);
}

export async function updateLeadStatus(
  id: string,
  status: LeadInquiry['status']
): Promise<LeadInquiry[]> {
  const backend = getStorageBackend();
  if (backend === 'supabase') {
    const supabase = getSupabaseClient()!;
    const { error } = await supabase
      .from('semantic_error_leads')
      .update({ status })
      .eq('id', id);
    if (error) throw new Error(`Supabase update failed: ${error.message}`);
    return getLeads();
  }
  const leads = await getLeads();
  const updated = leads.map((l) => (l.id === id ? { ...l, status } : l));
  await saveLeads(updated);
  return updated;
}

export async function deleteLead(id: string): Promise<LeadInquiry[]> {
  const backend = getStorageBackend();
  if (backend === 'supabase') {
    const supabase = getSupabaseClient()!;
    const { error } = await supabase
      .from('semantic_error_leads')
      .delete()
      .eq('id', id);
    if (error) throw new Error(`Supabase delete failed: ${error.message}`);
    return getLeads();
  }
  const leads = await getLeads();
  const filtered = leads.filter((l) => l.id !== id);
  await saveLeads(filtered);
  return filtered;
}

// ---------- Generic JSON collection helper (stored in semantic_error_config or local file) ----------
async function getCollection<T>(docId: string, localFilename: string): Promise<T[]> {
  const backend = getStorageBackend();
  try {
    if (backend === 'supabase') {
      const supabase = getSupabaseClient()!;
      const { data, error } = await supabase
        .from('semantic_error_config')
        .select('config')
        .eq('id', docId)
        .maybeSingle();
      if (error || !data?.config) return [];
      const parsed = data.config as { items?: T[] };
      return Array.isArray(parsed.items) ? parsed.items : [];
    }
    if (backend === 'upstash-redis') {
      return (await redisGet<T[]>(`semantic-error:${docId}`)) || [];
    }
    if (backend === 'vercel-blob') {
      return (await blobGetJson<T[]>(`config/${localFilename}`)) || [];
    }
    const raw = await fs.readFile(path.join(LOCAL_DATA_DIR, localFilename), 'utf-8');
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

async function saveCollection<T>(
  docId: string,
  localFilename: string,
  items: T[]
): Promise<void> {
  const backend = getStorageBackend();
  if (backend === 'supabase') {
    const supabase = getSupabaseClient()!;
    const { error } = await supabase.from('semantic_error_config').upsert(
      {
        id: docId,
        config: { items },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Supabase save failed: ${error.message}`);
    return;
  }
  if (backend === 'upstash-redis') {
    await redisSet(`semantic-error:${docId}`, items);
    return;
  }
  if (backend === 'vercel-blob') {
    await blobSetJson(`config/${localFilename}`, items);
    return;
  }
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(LOCAL_DATA_DIR, localFilename),
    JSON.stringify(items, null, 2),
    'utf-8'
  );
}

export async function getInvoices(): Promise<Invoice[]> {
  return getCollection<Invoice>('invoices', 'invoices.json');
}

export async function saveInvoices(invoices: Invoice[]): Promise<void> {
  await saveCollection<Invoice>('invoices', 'invoices.json', invoices);
}

export async function getInvoiceByCode(code: string): Promise<Invoice | null> {
  const invoices = await getInvoices();
  const normalized = code.trim().toUpperCase();
  return (
    invoices.find(
      (inv) =>
        inv.code.toUpperCase() === normalized ||
        inv.invoiceNumber.toUpperCase() === normalized
    ) || null
  );
}

export async function getClients(): Promise<ClientRecord[]> {
  return getCollection<ClientRecord>('clients', 'clients.json');
}

export async function saveClients(clients: ClientRecord[]): Promise<void> {
  await saveCollection<ClientRecord>('clients', 'clients.json', clients);
}

export const PRIMARY_OWNER_EMAIL = 'dmnaimrahman@gmail.com';

export async function getAdminUsers(): Promise<AdminUser[]> {
  const saved = await getCollection<AdminUser>('admin_users', 'admin-users.json');
  const hasOwner = saved.some(
    (u) => u.email.toLowerCase() === PRIMARY_OWNER_EMAIL
  );
  if (!hasOwner) {
    return [
      {
        email: PRIMARY_OWNER_EMAIL,
        role: 'owner',
        addedAt: '2026-01-01T00:00:00.000Z',
      },
      ...saved,
    ];
  }
  return saved;
}

export async function saveAdminUsers(users: AdminUser[]): Promise<void> {
  const normalized = users.map((u) => ({
    ...u,
    email: u.email.trim().toLowerCase(),
  }));
  await saveCollection<AdminUser>('admin_users', 'admin-users.json', normalized);
}

export async function getAdminUserByEmail(
  email: string
): Promise<AdminUser | null> {
  const clean = email.trim().toLowerCase();
  if (!clean) return null;
  if (clean === PRIMARY_OWNER_EMAIL) {
    return {
      email: PRIMARY_OWNER_EMAIL,
      role: 'owner',
      addedAt: '2026-01-01T00:00:00.000Z',
    };
  }
  const users = await getAdminUsers();
  return users.find((u) => u.email.toLowerCase() === clean) || null;
}

export async function isEmailAuthorizedAdmin(email: string): Promise<boolean> {
  const user = await getAdminUserByEmail(email);
  return Boolean(user);
}
