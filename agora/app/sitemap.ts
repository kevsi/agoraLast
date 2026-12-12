import type { MetadataRoute } from 'next';
import { articlesAPI } from '@/lib/api';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/**
 * Sitemap : pages statiques + derniers articles (500 max, les plus
 * récents). Échec API -> sitemap minimal, la page reste servie.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statiques: MetadataRoute.Sitemap = [
    '',
    '/articles',
    '/pulse',
    '/savoir',
    '/avis',
    '/place',
    '/forum',
    '/hall-of-fame',
    '/chaos-board',
    '/contact',
    '/charte',
    '/mentions',
    '/privacy',
    '/cookies',
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '' ? 'hourly' : 'daily',
    priority: path === '' ? 1 : 0.7,
  }));

  try {
    const res = (await articlesAPI.getAll({ page: 1, limit: 500 })) as {
      data?: Array<{ slug: string; zone: string; updatedAt?: string }>;
    };
    const articles = (res.data ?? []).map((a) => ({
      url: `${siteUrl}/${a.zone}/${a.slug}`,
      lastModified: a.updatedAt ? new Date(a.updatedAt) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));
    return [...statiques, ...articles];
  } catch {
    return statiques;
  }
}
