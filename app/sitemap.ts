/** sitemap.xml */
import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/config';
import { articles, games } from '@/content';
import { canonicalFor, SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const languages = Object.fromEntries(locales.map((l) => [l, canonicalFor(l)]));
  const home = locales.map((locale) => ({ url: canonicalFor(locale), alternates: { languages } }));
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
  const inner = paths.flatMap((p) => {
    const alt = Object.fromEntries(locales.map((l) => [l, `${SITE.origin}/${l}/${p}`]));
    return locales.map((l) => ({ url: `${SITE.origin}/${l}/${p}`, alternates: { languages: alt } }));
  });
  return [...home, ...inner];
}
