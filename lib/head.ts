import type { Metadata } from 'next';

/**
 * The one place a page's head is built: robots, canonical and the language alternates, the Open
 * Graph block and the Twitter card. Every route goes through here, so a change to how the site
 * describes itself (a new card size, a different robots policy) is one edit rather than one per
 * page family.
 *
 * It holds no site constants of its own: the caller passes the absolute URLs, so this module does
 * not import lib/site.ts and cannot form a cycle with it.
 */
export type HeadImage = {
  /** Absolute URL. */
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

export type HeadMetadataOptions = {
  /** The document title, exactly as the tab shows it. */
  title: string;
  description: string;
  /** The og:title, when the share card words it differently from the document title. */
  ogTitle?: string;
  /** The og:description, when the share card words it differently from the page description. */
  ogDescription?: string;
  /** The twitter:title and twitter:description, when the card words them differently again. */
  twitterTitle?: string;
  twitterDescription?: string;
  /** Absolute canonical URL. */
  canonical: string;
  /** hreflang alternates: every language version of this page, plus x-default. */
  languages: Record<string, string>;
  /** Article Open Graph fields, when type is 'article'. */
  article?: { publishedTime: string; modifiedTime?: string; authors?: string[]; tags?: string[]; section?: string };
  /** The og:url. Defaults to the canonical. */
  ogUrl?: string;
  image: HeadImage;
  type: 'article' | 'website';
  /** Only when the page is a locale root; inner pages carry none, as they always have. */
  ogLocale?: string;
  siteName?: string;
  /** Search engines may index only when the production build sets NEXT_PUBLIC_INDEXABLE=1. */
  indexable: boolean;
};

export function headMetadata(opts: HeadMetadataOptions): Metadata {
  const {
    title,
    description,
    ogTitle = title,
    ogDescription = description,
    twitterTitle = ogTitle,
    twitterDescription = ogDescription,
    canonical,
    languages,
    article,
    ogUrl = canonical,
    image,
    type,
    ogLocale,
    siteName,
    indexable,
  } = opts;

  return {
    title,
    description,
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    alternates: { canonical, languages },
    openGraph: {
      type,
      ...(siteName ? { siteName } : {}),
      ...(ogLocale ? { locale: ogLocale } : {}),
      title: ogTitle,
      description: ogDescription,
      url: ogUrl,
      images: [{ url: image.url, ...(image.width ? { width: image.width } : {}), ...(image.height ? { height: image.height } : {}), ...(image.alt ? { alt: image.alt } : {}) }],
      ...(article
        ? {
            publishedTime: article.publishedTime,
            ...(article.modifiedTime ? { modifiedTime: article.modifiedTime } : {}),
            ...(article.authors ? { authors: article.authors } : {}),
            ...(article.tags ? { tags: article.tags } : {}),
            ...(article.section ? { section: article.section } : {}),
          }
        : {}),
    },
    twitter: { card: 'summary_large_image', title: twitterTitle, description: twitterDescription, images: [image.url] },
  };
}
