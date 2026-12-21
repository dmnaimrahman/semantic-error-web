import type { MetadataRoute } from 'next';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://www.semanticerror.digital';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = await getSiteConfig();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now },
    { url: `${BASE_URL}/services`, lastModified: now },
    { url: `${BASE_URL}/personal-branding`, lastModified: now },
    { url: `${BASE_URL}/case-studies`, lastModified: now },
    { url: `${BASE_URL}/about`, lastModified: now },
    { url: `${BASE_URL}/blog`, lastModified: now },
    { url: `${BASE_URL}/contact`, lastModified: now },
    { url: `${BASE_URL}/privacy-policy`, lastModified: now },
  ];

  const blogRoutes: MetadataRoute.Sitemap = (config.blogPosts || [])
    .filter((b) => b.published && b.slug)
    .map((b) => ({
      url: `${BASE_URL}/blog/${b.slug}`,
      lastModified: b.publishedAt ? new Date(b.publishedAt) : now,
    }));

  const customRoutes: MetadataRoute.Sitemap = (config.customPages || [])
    .filter((p) => p.published && p.slug)
    .map((p) => ({
      url: `${BASE_URL}/p/${p.slug}`,
      lastModified: now,
    }));

  return [...staticRoutes, ...blogRoutes, ...customRoutes];
}
