/** sitemap.xml */
import type { MetadataRoute } from 'next';

import { articles, games } from '@/content';
import { SITEMAP_PATHS } from '@/lib/routes';
import { canonicalFor, SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const languages = { en: canonicalFor('en'), ar: canonicalFor('ar') };
  const home = [{ url: canonicalFor('en'), alternates: { languages } }, { url: canonicalFor('ar'), alternates: { languages } }];
  const dated: { path: string; lastModified?: string }[] = [
    ...SITEMAP_PATHS.map((path) => ({ path })),
    ...games.map((g) => {
      const d = new Date(g.text.en.info.published);
      return { path: `games/${g.slug}/`, ...(Number.isNaN(d.getTime()) ? {} : { lastModified: d.toISOString().slice(0, 10) }) };
    }),
    ...articles.map((a) => ({ path: `news/${a.slug}/`, lastModified: a.published })),
  ];
  const inner = dated.flatMap(({ path: p, lastModified }) =>
    ['en', 'ar'].map((l) => ({
      url: `${SITE.origin}/${l}/${p}`,
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: { en: `${SITE.origin}/en/${p}`, ar: `${SITE.origin}/ar/${p}` } },
    })),
  );
  return [...home, ...inner];
}
