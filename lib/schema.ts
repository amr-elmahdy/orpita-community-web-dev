import type { Locale } from '@/i18n/config';
import { SITE } from '@/lib/site';

/**
 * Every schema.org object the site publishes, in one place: the organization graph the layout
 * renders, one per game, one per article, the join FAQ and breadcrumbs. The routes pass their
 * page's own words in; the shape, the @id the graph hangs off and the URLs are written once here.
 */

const ORG_ID = `${SITE.origin}/#organization`;
const LOGO = `${SITE.assetOrigin}/images/orpita.webp`;

/** The organization and its web site, as one graph. Rendered by the locale layout on every page. */
export function organizationJsonLd(locale: Locale, messages: { meta: { title: string; organizationDescription: string } }) {
  const url = `${SITE.origin}/${locale}/`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: 'Orpita Community',
        alternateName: 'مجتمع Orpita لتطوير الألعاب',
        url,
        logo: LOGO,
        image: `${SITE.assetOrigin}/og-community.webp`,
        description: messages.meta.organizationDescription,
        email: SITE.email,
        areaServed: { '@type': 'Country', name: 'Egypt' },
        foundingDate: '2025-05',
        location: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Alexandria', addressCountry: 'EG' } },
        contactPoint: { '@type': 'ContactPoint', email: SITE.email, contactType: 'general' },
        sameAs: SITE.socials.filter((s) => !s.url.startsWith('mailto:')).map((s) => s.url),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE.origin}/#website`,
        url,
        name: 'Orpita Community',
        alternateName: 'مجتمع Orpita لتطوير الألعاب',
        inLanguage: locale === 'ar' ? 'ar-EG' : 'en',
        publisher: { '@id': ORG_ID },
      },
    ],
  };
}

/** Home page only: the page itself, so inner pages do not claim to be the home page. */
export function homePageJsonLd(locale: Locale, messages: { meta: { title: string; description: string } }) {
  const url = `${SITE.origin}/${locale}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: messages.meta.title,
    description: messages.meta.description,
    inLanguage: locale === 'ar' ? 'ar-EG' : 'en',
    isPartOf: { '@id': `${SITE.origin}/#website` },
    about: { '@id': ORG_ID },
  };
}

/** One game page. */
export function gameJsonLd(
  game: {
    title: string;
    slug: string;
    description: string;
    image: string;
    genre: string[];
    platforms: string[];
    published: string;
    playUrl: string;
  },
  locale: Locale,
) {
  const published = new Date(game.published);
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.title,
    description: game.description,
    url: `${SITE.origin}/${locale}/games/${game.slug}/`,
    image: `${SITE.assetOrigin}${game.image}`,
    genre: game.genre,
    gamePlatform: game.platforms,
    applicationCategory: 'Game',
    ...(Number.isNaN(published.getTime()) ? {} : { datePublished: published.toISOString().slice(0, 10) }),
    inLanguage: locale === 'ar' ? 'ar-EG' : 'en',
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    sameAs: game.playUrl,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', url: game.playUrl, availability: 'https://schema.org/InStock' },
  };
}

/** One news article. `image` is the site-relative path, as content/ writes it. */
export function articleJsonLd(
  article: { title: string; description: string; published: string; slug: string; image: string; section: string },
  locale: Locale,
) {
  const url = `${SITE.origin}/${locale}/news/${article.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    datePublished: article.published,
    dateModified: article.published,
    image: `${SITE.assetOrigin}${article.image}`,
    inLanguage: locale === 'ar' ? 'ar-EG' : 'en',
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    articleSection: article.section,
    author: { '@type': 'Organization', '@id': ORG_ID, name: 'Orpita Community', url: `${SITE.origin}/${locale}/` },
    publisher: { '@type': 'Organization', '@id': ORG_ID, name: 'Orpita Community', logo: { '@type': 'ImageObject', url: LOGO } },
  };
}

/** The join page FAQ, from the same questions the page shows. */
export function faqJsonLd(faqs: { q: string; a: string }[], locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale === 'ar' ? 'ar-EG' : 'en',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** Breadcrumb trail for a slug page: home, section, page. */
export function breadcrumbJsonLd(locale: Locale, section: { name: string; path: string }, pageName: string, pagePath: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Orpita Community', item: `${SITE.origin}/${locale}/` },
      { '@type': 'ListItem', position: 2, name: section.name, item: `${SITE.origin}/${locale}/${section.path}` },
      { '@type': 'ListItem', position: 3, name: pageName, item: `${SITE.origin}/${locale}/${pagePath}` },
    ],
  };
}
