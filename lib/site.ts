import type { Metadata } from 'next';
import { isLocale, locales, type Locale } from '@/i18n/config';
import { articles, games } from '@/content';
import { BUILT_PATHS, PAGES, type PageRoute } from '@/lib/routes';
import type { Messages } from '@/i18n';

/** One public channel the site links to. The URL lives here; the page supplies the mark. */
export type SocialChannel = { name: string; url: string };

/** Public identifiers shared by every language. Page text lives in i18n/. */
export const SITE = {
  origin: 'https://orpita-community.web.app',
  email: 'hello.orpita@gmail.com',
  /** The Discord server: the public invite, and the id the footer widget reads. */
  discord: {
    invite: 'https://discord.gg/9afUNNWVM6',
    serverId: '1546927242896998442',
  },
  /** The press kit is a Drive folder, not a page: absolute, opened in its own tab. */
  pressKit: 'https://drive.google.com/drive/folders/1AbD3GUGil3eUmGOLwBDCExIrHnAJOb4M',
  /**
   * Every public channel, in the order the footer shows them: the address, the six profiles,
   * Discord. The footer draws one mark per entry; nothing else lists them.
   */
  socials: [
    { name: 'Email', url: 'mailto:hello.orpita@gmail.com' },
    { name: 'Facebook', url: 'https://www.facebook.com/OrpitaCommunity' },
    { name: 'Instagram', url: 'https://www.instagram.com/orpita_community/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/orpita-community/' },
    { name: 'YouTube', url: 'https://www.youtube.com/@orpita-community' },
    { name: 'itch.io', url: 'https://orpita-community.itch.io/' },
    { name: 'GitHub', url: 'https://github.com/Orpita-Community' },
    { name: 'Discord', url: 'https://discord.gg/9afUNNWVM6' },
  ] as SocialChannel[],
  /** Origin that serves /og-community.webp. Set NEXT_PUBLIC_ASSET_ORIGIN for a preview deploy. */
  assetOrigin: process.env.NEXT_PUBLIC_ASSET_ORIGIN || 'https://orpita-community.web.app',
} as const;

/** The URL of one public profile, by the name the site shows. */
export const socialUrl = (name: string): string => SITE.socials.find((s) => s.name === name)?.url ?? '';

/**
 * One page from the route list, by path. Throws when the path is not a page the
 * site builds, so a nav or footer link can never point at a page that does not exist.
 */
const route = (path: string): PageRoute => {
  const page = PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`lib/site.ts links to "${path}", which is not in lib/routes.ts`);
  return page;
};

/** One footer link. An external link keeps its absolute address and opens in its own tab. */
export type FooterLink = { label: string; href: string; external?: boolean };

/** Link to a listed page. The label overrides the page's short name only where the context words it differently. */
const pageLink = (path: string, label?: string): FooterLink => ({ label: label ?? route(path).label ?? path, href: `/en/${path}` });

/** The site navigation, in the order the bar shows it. */
export const NAV_LINKS: { label: string; href: string }[] = [
  pageLink('games/'),
  pageLink('news/'),
  pageLink('seasons/'),
  pageLink('about/'),
];

/**
 * The nav link a page belongs to, so the bar can mark it current: the page's own
 * link, or the section it sits in (a game page marks Games, an article marks
 * News). Undefined for a page in no section, such as the legal pages, Join and
 * the 404, where the bar marks nothing.
 */
export const navSectionFor = (path: string): string | undefined => {
  const url = `/en/${path}`;
  return NAV_LINKS.find((link) => url === link.href || url.startsWith(link.href))?.href;
};

/** The footer columns, in order. */
export const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore',
    links: [
      pageLink('games/'),
      pageLink('news/'),
      { label: 'Our Story', href: '/en/#story' },
      pageLink('about/'),
    ],
  },
  {
    title: 'Community',
    links: [
      pageLink('join/', 'Join Orpita'),
      pageLink('seasons/'),
      pageLink('under-construction/', 'Collaboration'),
      pageLink('under-construction/', 'Orpita Game Jam'),
    ],
  },
  {
    title: 'Resources',
    links: [
      pageLink('game-research/'),
      { label: 'Presskit', href: SITE.pressKit, external: true },
      pageLink('contact/'),
      pageLink('terms/'),
      pageLink('code-of-conduct/'),
      pageLink('privacy/'),
    ],
  },
];

/** Search engines may index only when the production build sets NEXT_PUBLIC_INDEXABLE=1. Previews stay noindex. */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';

/**
 * Pages built per slug rather than per folder: one per game and one per article.
 * They are not in the route list because their folders are [slug], so they are
 * read from the content registries. Forgetting this is how every game link once
 * went to the placeholder, so scripts/check-routes.mjs checks it on every build.
 */
const BUILT_SLUGS = (): string[] => [...games.map((g) => `games/${g.slug}/`), ...articles.map((a) => `news/${a.slug}/`)];

/** Every path this app builds, folder-based and slug-based. Lazy: content/games calls pageUrl, so resolving at module scope would be a cycle. */
let BUILT: Set<string> | undefined;
const builtPaths = (): Set<string> => (BUILT ??= new Set<string>([...BUILT_PATHS, ...BUILT_SLUGS()]));

/** Link to a site page in one language: the new page when it exists, otherwise the placeholder. */
export const pageUrl = (locale: Locale, path: string): string =>
  builtPaths().has(path) ? `/${locale}/${path}` : `/${locale}/under-construction/`;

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
