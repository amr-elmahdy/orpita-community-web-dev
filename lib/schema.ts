import type { Locale } from '@/i18n/config';
import { SITE } from '@/lib/site';

/**
 * Every schema.org object the site publishes, in one place: the organization graph the layout
 * renders, one per game and one per article. The routes pass their page's own words in; the shape,
 * the @id the graph hangs off and the URLs are written once here.
 */

/** The organization, its web site and the page itself, as one graph. Rendered by the locale layout. */
export function organizationJsonLd(locale: Locale, messages: { meta: { title: string; organizationDescription: string } }) {
  const url = `${SITE.origin}/${locale}/`;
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

/** One game page. */
export function gameJsonLd(game: { title: string; slug: string; description: string }, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.title,
    description: game.description,
    url: `${SITE.origin}/${locale}/games/${game.slug}/`,
    inLanguage: locale,
    publisher: { '@id': `${SITE.origin}/#organization` },
  };
}

/** One news article. `image` is the site-relative path, as content/ writes it. */
export function articleJsonLd(article: { title: string; description: string; published: string; slug: string; image: string }, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    datePublished: article.published,
    image: `${SITE.assetOrigin}${article.image}`,
    inLanguage: locale,
    url: `${SITE.origin}/${locale}/news/${article.slug}/`,
    publisher: { '@id': `${SITE.origin}/#organization` },
  };
}
