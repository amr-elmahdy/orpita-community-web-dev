/** Public identifiers for the page. Kept the same as the static v43 page. */
export const SITE = {
  name: 'Orpita Community',
  title: 'Orpita Community | Game Development Community in Egypt',
  description:
    'An Egyptian game development community bringing developers, artists and designers together to learn, collaborate and make games. Explore our games, story and team roles.',
  socialDescription: 'Learn, collaborate and make games with an Egyptian game development community. Explore our games, story and team roles.',
  twitterDescription: 'Learn, collaborate and make games with an Egyptian game development community.',
  canonical: 'https://orpita-studio.web.app/en/',
  origin: 'https://orpita-studio.web.app',
  email: 'orpitastudios@gmail.com',
  /** Origin that serves /og-community.webp. Set NEXT_PUBLIC_ASSET_ORIGIN for a preview deploy. */
  assetOrigin: process.env.NEXT_PUBLIC_ASSET_ORIGIN || 'https://orpita-studio.web.app',
} as const;

/** Search engines may index only when the production build sets NEXT_PUBLIC_INDEXABLE=1. Previews stay noindex. */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';

export const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE.origin}/#organization`,
      name: SITE.name,
      url: SITE.canonical,
      description:
        'An Egyptian game development community bringing developers, artists and designers together to learn, collaborate and make games.',
      email: SITE.email,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.origin}/#website`,
      url: SITE.canonical,
      name: SITE.name,
      publisher: { '@id': `${SITE.origin}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${SITE.canonical}#webpage`,
      url: SITE.canonical,
      name: SITE.title,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE.origin}/#website` },
      about: { '@id': `${SITE.origin}/#organization` },
    },
  ],
};
