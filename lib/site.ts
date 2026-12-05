import type { Metadata } from 'next';
import { isLocale, locales, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n';

/** One public channel the site links to. The URL lives here; the page supplies the mark. */
export type SocialChannel = { name: string; url: string };

/** Public identifiers shared by every language. Page text lives in i18n/. */
export const SITE = {
  origin: 'https://orpita-community.web.app',
  email: 'orpitastudios@gmail.com',
  /** The Discord server: the public invite, and the id the footer widget reads. */
  discord: {
    invite: 'https://discord.gg/9afUNNWVM6',
    serverId: '1546927242896998442',
  },
  /** The press kit is a Drive folder, not a page: absolute, opened in its own tab. */
  pressKit: 'https://drive.google.com/drive/folders/1AbD3GUGil3eUmGOLwBDCExIrHnAJOb4M',
  /** Public profiles, in the order the contact page shows them. */
  socials: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/orpita-community/' },
    { name: 'Instagram', url: 'https://www.instagram.com/orpita_community/' },
    { name: 'Facebook', url: 'https://www.facebook.com/OrpitaCommunity' },
    { name: 'YouTube', url: 'https://www.youtube.com/@orpita-community' },
    { name: 'GitHub', url: 'https://github.com/Orpita-Community' },
    { name: 'itch.io', url: 'https://orpita-community.itch.io/' },
  ] as SocialChannel[],
  /** Origin that serves /og-community.webp. Set NEXT_PUBLIC_ASSET_ORIGIN for a preview deploy. */
  assetOrigin: process.env.NEXT_PUBLIC_ASSET_ORIGIN || 'https://orpita-community.web.app',
} as const;

/** The URL of one public profile, by the name the site shows. */
export const socialUrl = (name: string): string => SITE.socials.find((s) => s.name === name)?.url ?? '';

/** The site navigation, in the order the bar shows it. */
export const NAV_LINKS: { label: string; href: string }[] = [
  { label: 'Games', href: '/en/games/' },
  { label: 'News', href: '/en/news/' },
  { label: 'Seasons', href: '/en/seasons/' },
  { label: 'About', href: '/en/about/' },
];

/** One footer link. An external link keeps its absolute address and opens in its own tab. */
export type FooterLink = { label: string; href: string; external?: boolean };

/** The footer columns, in order. */
export const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Games', href: '/en/games/' },
      { label: 'News', href: '/en/news/' },
      { label: 'Our Story', href: '/en/#story' },
      { label: 'About', href: '/en/about/' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Join Orpita', href: '/en/join/' },
      { label: 'Seasons', href: '/en/seasons/' },
      { label: 'Collaboration', href: '/en/under-construction/' },
      { label: 'Orpita Game Jam', href: '/en/under-construction/' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Game industry research', href: '/en/game-research/' },
      { label: 'Presskit', href: SITE.pressKit, external: true },
      { label: 'Contact', href: '/en/contact/' },
      { label: 'Privacy', href: '/en/privacy/' },
    ],
  },
];

/** The footer's social row, in the footer's order: the address, the six profiles, Discord. */
export const FOOTER_SOCIALS: SocialChannel[] = [
  { name: 'Email', url: `mailto:${SITE.email}` },
  { name: 'Facebook', url: socialUrl('Facebook') },
  { name: 'Instagram', url: socialUrl('Instagram') },
  { name: 'LinkedIn', url: socialUrl('LinkedIn') },
  { name: 'YouTube', url: socialUrl('YouTube') },
  { name: 'itch.io', url: socialUrl('itch.io') },
  { name: 'GitHub', url: socialUrl('GitHub') },
  { name: 'Discord', url: SITE.discord.invite },
];

/** Search engines may index only when the production build sets NEXT_PUBLIC_INDEXABLE=1. Previews stay noindex. */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';

/**
 * Pages already built in this app. Links to these open the page itself; anything
 * still unbuilt goes to the under-construction page, never to the retired site.
 */
const BUILT_PAGES = new Set(['about/', 'join/', 'contact/', 'seasons/', 'under-construction/', 'games/', 'news/', 'games/the-last-lantern/', 'games/one-more-day/', 'games/catastrophe/', 'games/rewind/', 'games/final-notice/', 'news/fcai-gd-club-jam-3/', 'news/gmtk-game-jam-2026/', 'news/brackeys-game-jam-2026-2/', 'news/orpita-mini-game-jam-2026/', 'news/gmtk-game-jam-2025/']);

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
      /* The site is English-only: the canonical is the English page. */
      canonical: `${SITE.origin}/en/${path}`,
      languages: { en: `${SITE.origin}/en/${path}`, 'x-default': `${SITE.origin}/en/${path}` },
    },
    openGraph: { type, siteName: 'Orpita Community', title, description, url, images: [{ url: img }] },
    twitter: { card: 'summary_large_image' as const, title, description, images: [img] },
  };
}
