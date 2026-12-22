import type { Metadata } from 'next';
import { isLocale, locales, type Locale } from '@/i18n/config';
import { games } from '@/content/games/entries';
import { articles } from '@/content/news';
import { BUILT_PATHS, PAGES, type PageRoute } from '@/lib/routes';
import { headMetadata } from '@/lib/head';
import { getMessages } from '@/i18n';

export { SITE, socialUrl } from '@/lib/origin';
export type { SocialChannel } from '@/lib/origin';
import { SITE } from '@/lib/origin';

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
const AR_LABELS: Record<string, string> = {
  About: 'عننا', Legal: 'قانوني', Join: 'انضم', Games: 'الألعاب', News: 'الأخبار', Seasons: 'السيزونات',
  Collaboration: 'تعاون', Contact: 'تواصل', 'Game industry research': 'بحث صناعة الألعاب',
  'Join Orpita': 'انضم لـOrpita', 'Orpita Game Jam': 'Orpita Game Jam', Presskit: 'Presskit',
};
const pageLink = (path: string, label?: string, locale: Locale = 'en'): FooterLink => {
  const en = label ?? route(path).label ?? path;
  return { label: locale === 'ar' ? (AR_LABELS[en] ?? en) : en, href: `/${locale}/${path}` };
};

/** The site navigation, in the order the bar shows it. */
export const navLinks = (locale: Locale): { label: string; href: string }[] => [
  pageLink('games/', undefined, locale),
  pageLink('news/', undefined, locale),
  pageLink('seasons/', undefined, locale),
  pageLink('about/', undefined, locale),
];
export const NAV_LINKS = navLinks('en');

/**
 * The nav link a page belongs to, so the bar can mark it current: the page's own
 * link, or the section it sits in (a game page marks Games, an article marks
 * News). Undefined for a page in no section, such as the legal pages, Join and
 * the 404, where the bar marks nothing.
 */
export const navSectionFor = (path: string, locale: Locale = 'en'): string | undefined => {
  const url = `/${locale}/${path}`;
  return navLinks(locale).find((link) => url === link.href || url.startsWith(link.href))?.href;
};

/** The footer columns, in order. */
export const footerColumns = (locale: Locale): { title: string; links: FooterLink[] }[] => [
  {
    title: locale === 'ar' ? 'اكتشف' : 'Explore',
    links: [
      pageLink('games/', undefined, locale),
      pageLink('news/', undefined, locale),
      pageLink('about/', undefined, locale),
    ],
  },
  {
    title: locale === 'ar' ? 'المجتمع' : 'Community',
    links: [
      pageLink('join/', 'Join Orpita', locale),
      pageLink('seasons/', undefined, locale),
      pageLink('collaboration/', undefined, locale),
      pageLink('under-construction/', 'Orpita Game Jam', locale),
    ],
  },
  {
    title: locale === 'ar' ? 'مصادر' : 'Resources',
    links: [
      pageLink('game-research/', undefined, locale),
      { label: 'Presskit', href: SITE.pressKit, external: true },
      pageLink('contact/', undefined, locale),
      pageLink('legal/', undefined, locale),
    ],
  },
 ];
export const FOOTER_COLUMNS = footerColumns('en');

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

/** One static params list for every [locale] route. */
export const staticLocaleParams = () => locales.map((locale) => ({ locale }));

/** generateMetadata for the simple [locale] routes: validates the locale, then pageMetadata. */
export async function localeMetadata(
  params: Promise<{ locale: string }>,
  opts: { path: string; title: string; description: string; image: CardImage; type: 'article' | 'website' },
): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({ locale, ...opts });
}

/** The share card image: the file the page already shows, with its real size so a scraper can lay the card out. */
export type CardImage = { src: string; width: number; height: number; alt?: string };

/** Metadata shared by every inner page: one title rule, canonical, both languages, the full social card, noindex on previews. */
const AR_META: Record<string, { title: string; description: string }> = {
  'about/': { title: 'عن Orpita Community', description: 'Orpita Community دي مين، بنعمل إيه، بنشتغل إزاي، والناس اللي بتقود لجاننا في مصر.' },
  'collaboration/': { title: 'تعاون', description: 'شارك Orpita Community: جامعات ومجتمعات ورعاة ومرشدين.' },
  'contact/': { title: 'تواصل مع Orpita', description: 'تواصل مع Orpita Community: اتعرف على الفريق، انضم للسيزون الجاي، شاركنا، أو اتكلم عن رعاية وبيزنس.' },
  'game-research/': { title: 'بحث صناعة الألعاب', description: 'بحث عن صناعة الألعاب من مجتمع Orpita: دراسات سوق واللاعبين بيفضلوا إيه.' },
  'games/': { title: 'الألعاب', description: 'كل الألعاب اللي مجتمع Orpita عملها في الجامز: The Last Lantern وCatastrophe وOne More Day وRewind وFinal Notice.' },
  'join/': { title: 'انضم لفريق Orpita', description: 'انضم لـOrpita Community: عداد السيزون، مين يقدر ينضم، الانضمام بيشتغل إزاي، وردود على أسئلة شايعة.' },
  'legal/': { title: 'قانوني', description: 'شروط الاستخدام والخصوصية وقواعد السلوك لـOrpita Community.' },
  'news/': { title: 'الأخبار', description: 'أخبار مجتمع Orpita: نتايج الجامز والفعاليات اللي شاركنا فيها وتحديثات ألعابنا.' },
  'seasons/': { title: 'السيزونات', description: 'كل سيزون في Orpita Community: التواريخ والألعاب والجامز والشراكات والمقالات اللي طلعت من كل واحد.' },
};
export function pageMetadata(opts: { locale: Locale; path: string; title: string; description: string; image: CardImage; type: 'article' | 'website'; ogTitle?: string }) {
  const { locale, path, image, type, ogTitle } = opts;
  const arMeta = locale === 'ar' ? AR_META[path] : undefined;
  const title = arMeta?.title ?? opts.title;
  const description = arMeta?.description ?? opts.description;
  const { meta } = getMessages(locale);
  /* Append the site name unless the page's own title already carries the brand, so /about does not read it twice. */
  const branded = title.includes(meta.siteName) ? title : `${title} | ${meta.siteName}`;
  return headMetadata({
    title: branded,
    ogTitle: ogTitle ?? branded,
    description,
    canonical: `${SITE.origin}/${locale}/${path}`,
    ogUrl: `${SITE.origin}/${locale}/${path}`,
    image: { url: `${SITE.assetOrigin}${image.src}`, width: image.width, height: image.height, alt: image.alt ?? title },
    type,
    ogLocale: meta.ogLocale,
    siteName: meta.siteName,
    indexable: INDEXABLE,
  });
}
