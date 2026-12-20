import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { defaultSiteData } from '@/data/defaultSiteData';
import {
  getAuthenticatedAdminUser,
  userHasAnyPermission,
} from '@/lib/auth';
import { getSiteConfig, saveSiteConfig } from '@/lib/storage';
import { AdminTab, SiteConfig } from '@/types/site';

export const dynamic = 'force-dynamic';

const CMS_EDIT_TABS: AdminTab[] = [
  'brand',
  'navigation',
  'hero',
  'specialties',
  'portfolio',
  'pricing',
  'reviews',
  'pages',
  'blog',
  'visibility',
  'backup',
];

export async function GET() {
  const config = await getSiteConfig();
  return NextResponse.json(config);
}

export async function PUT(req: Request) {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, CMS_EDIT_TABS)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = (await req.json()) as SiteConfig;
    const saved = await saveSiteConfig(body);
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, config: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save config';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getAuthenticatedAdminUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!userHasAnyPermission(user, CMS_EDIT_TABS)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const saved = await saveSiteConfig(defaultSiteData);
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, config: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reset config';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
