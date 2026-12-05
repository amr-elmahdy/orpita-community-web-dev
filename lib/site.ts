import type { Metadata } from 'next';
import { isLocale, locales, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n';

/** Public identifiers shared by every language. Page text lives in i18n/. */
export const SITE = {
  origin: 'https://orpita-community.web.app',
  email: 'orpitastudios@gmail.com',
  /** Public channels the site already links to: Discord invite and Instagram profile. */
  social: {
    discord: 'https://discord.gg/9afUNNWVM6',
    instagram: 'https://www.instagram.com/orpita_community/',
  },
  /** Origin that serves /og-community.webp. Set NEXT_PUBLIC_ASSET_ORIGIN for a preview deploy. */
  assetOrigin: process.env.NEXT_PUBLIC_ASSET_ORIGIN || 'https://orpita-community.web.app',
} as const;

/** Search engines may index only when the production build sets NEXT_PUBLIC_INDEXABLE=1. Previews stay noindex. */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';

/**
 * Pages already built in this app. Links to these open the page itself; anything
 * still unbuilt goes to the under-construction page, never to the retired site.
 */
const BUILT_PAGES = new Set(['about/', 'join/', 'contact/', 'terms/', 'code-of-conduct/', 'seasons/', 'under-construction/', 'games/', 'news/', 'games/the-last-lantern/', 'games/one-more-day/', 'games/catastrophe/', 'games/rewind/', 'games/final-notice/', 'news/fcai-gd-club-jam-3/', 'news/gmtk-game-jam-2026/', 'news/brackeys-game-jam-2026-2/', 'news/orpita-mini-game-jam-2026/', 'news/gmtk-game-jam-2025/']);

/** Link to a site page in one language: the new page when it exists, otherwise the old site. */
export const pageUrl = (locale: Locale, path: string): string =>
  BUILT_PAGES.has(path) ? `/${locale}/${path}` : `/${locale}/under-construction/`;

/** Public URL of the home page in one language. */
export const canonicalFor = (locale: Locale): string => `${SITE.origin}/${locale}/`;

export function jsonLdFor(locale: Locale, messages: Messages) {
  const url = canonicalFor(locale);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE.origin}/#organization`,
        name: 'Orpita Community',
        url,
        description: messages.meta.organizationDescription,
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
        name: messages.meta.title,
        inLanguage: locale,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        about: { '@id': `${SITE.origin}/#organization` },
      },
    ],
  };
}

/** One static params list for every [locale] route. */
export const staticLocaleParams = () => locales.map((locale) => ({ locale }));

/** generateMetadata for the simple [locale] routes: validates the locale, then pageMetadata. */
export async function localeMetadata(
  params: Promise<{ locale: string }>,
  opts: { path: string; title: string; description: string; image: string; type: 'article' | 'website' },
): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({ locale, ...opts });
}

/** Metadata shared by inner pages (games, news): canonical, both languages, social card, noindex on previews. */
export function pageMetadata(opts: { locale: Locale; path: string; title: string; description: string; image: string; type: 'article' | 'website' }) {
  const { locale, path, title, description, image, type } = opts;
  const url = `${SITE.origin}/${locale}/${path}`;
  const img = `${SITE.assetOrigin}${image}`;
  return {
    title: `${title} | Orpita Community`,
    description,
    robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
    alternates: {
      /* Arabic is closed: the canonical is the English page and no alternate points at /ar/. */
      canonical: `${SITE.origin}/en/${path}`,
      languages: { en: `${SITE.origin}/en/${path}`, 'x-default': `${SITE.origin}/en/${path}` },
    },
    openGraph: { type, siteName: 'Orpita Community', title, description, url, images: [{ url: img }] },
    twitter: { card: 'summary_large_image' as const, title, description, images: [img] },
  };
}
