import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/config';
import { canonicalFor } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((l) => [l, canonicalFor(l)]));
  return locales.map((locale) => ({ url: canonicalFor(locale), alternates: { languages } }));
}
