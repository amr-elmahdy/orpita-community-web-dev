/** sitemap.xml */
import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/config';
import { articles, games } from '@/content';
import { canonicalFor, SITE } from '@/lib/site';
import { fetchActiveProfiles } from '@/lib/profiles/server';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const languages = Object.fromEntries(locales.map((l) => [l, canonicalFor(l)]));
  const home = locales.map((locale) => ({ url: canonicalFor(locale), alternates: { languages } }));
  const paths = [...games.map((g) => `games/${g.slug}/`), ...articles.map((a) => `news/${a.slug}/`)];
  // Member pages: build-time read of approved profiles; a failed read never breaks the build.
  let members: string[] = [];
  try {
    members = ['members/', ...(await fetchActiveProfiles()).map((p) => `members/${p.slug}/`)];
  } catch {
    members = [];
  }
  const inner = [...paths, ...members].flatMap((p) => {
    const alt = Object.fromEntries(locales.map((l) => [l, `${SITE.origin}/${l}/${p}`]));
    return locales.map((l) => ({ url: `${SITE.origin}/${l}/${p}`, alternates: { languages: alt } }));
  });
  return [...home, ...inner];
}
