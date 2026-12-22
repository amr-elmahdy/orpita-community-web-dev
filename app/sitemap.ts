/** sitemap.xml */
import type { MetadataRoute } from 'next';

import { articles, games } from '@/content';
import { SITEMAP_PATHS } from '@/lib/routes';
import { canonicalFor, SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const languages = { en: canonicalFor('en'), ar: canonicalFor('ar') };
  const home = [{ url: canonicalFor('en'), alternates: { languages } }, { url: canonicalFor('ar'), alternates: { languages } }];
  const paths = [...SITEMAP_PATHS, ...games.map((g) => `games/${g.slug}/`), ...articles.map((a) => `news/${a.slug}/`)];
  const inner = paths.flatMap((p) => ['en', 'ar'].map((l) => ({ url: `${SITE.origin}/${l}/${p}`, alternates: { languages: { en: `${SITE.origin}/en/${p}`, ar: `${SITE.origin}/ar/${p}` } } })));
  return [...home, ...inner];
}
