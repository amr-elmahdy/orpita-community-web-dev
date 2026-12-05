/** sitemap.xml */
import type { MetadataRoute } from 'next';

import { articles, games } from '@/content';
import { canonicalFor, SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  /* The site is English-only, so the map lists English URLs only. */
  const languages = { en: canonicalFor('en') };
  const home = [{ url: canonicalFor('en'), alternates: { languages } }];
  const paths = [
    'about/',
    'privacy/',
    'join/',
    'games/',
    ...games.map((g) => `games/${g.slug}/`),
    'news/',
    'game-research/',
    ...articles.map((a) => `news/${a.slug}/`),
  ];
  const inner = paths.map((p) => ({ url: `${SITE.origin}/en/${p}`, alternates: { languages: { en: `${SITE.origin}/en/${p}` } } }));
  return [...home, ...inner];
}
