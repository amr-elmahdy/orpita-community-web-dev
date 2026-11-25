import type { Locale } from '@/i18n/config';
import type { Messages } from '@/i18n';

/** Public identifiers shared by every language. Page text lives in i18n/. */
export const SITE = {
  origin: 'https://orpita-studio.web.app',
  email: 'orpitastudios@gmail.com',
  /** Origin that serves /og-community.webp. Set NEXT_PUBLIC_ASSET_ORIGIN for a preview deploy. */
  assetOrigin: process.env.NEXT_PUBLIC_ASSET_ORIGIN || 'https://orpita-studio.web.app',
} as const;

/** Search engines may index only when the production build sets NEXT_PUBLIC_INDEXABLE=1. Previews stay noindex. */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';

/** Public URL of the home page in one language. */
export const canonicalFor = (locale: Locale): string => `${SITE.origin}/${locale}/`;

export function jsonLdFor(locale: Locale, m: Messages) {
  const url = canonicalFor(locale);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE.origin}/#organization`,
        name: 'Orpita Community',
        url,
        description: m.meta.organizationDescription,
        email: SITE.email,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE.origin}/#website`,
        url,
        name: 'Orpita Community',
        publisher: { '@id': `${SITE.origin}/#organization` },
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: m.meta.title,
        inLanguage: locale,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        about: { '@id': `${SITE.origin}/#organization` },
      },
    ],
  };
}
