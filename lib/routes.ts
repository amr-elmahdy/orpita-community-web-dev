/**
 * Every page the site builds, in one list.
 *
 * Links, the sitemap, the under-construction fallback and the build check all
 * read this file, so adding a page is one edit here plus its folder in app/.
 * scripts/check-routes.mjs fails the build when the two disagree.
 */

export type PageRoute = {
  /** Path under the locale prefix, trailing slash included, as links write it. */
  path: string;
  /** Listed in sitemap.xml. */
  sitemap: boolean;
  /** The page component that renders it. */
  component: string;
  /** Short name the nav bar and footer show when they link to this page. */
  label?: string;
};

/** Pages with a folder in app/[locale]/, in the order the site lists them. */
export const PAGES: readonly PageRoute[] = [
  { path: 'about/', sitemap: true, component: 'components/page/about/AboutPage.tsx', label: 'About' },
  { path: 'privacy/', sitemap: true, component: 'components/page/privacy/PrivacyPage.tsx', label: 'Privacy' },
  { path: 'terms/', sitemap: true, component: 'components/page/legal/TermsPage.tsx', label: 'Terms' },
  { path: 'code-of-conduct/', sitemap: true, component: 'components/page/legal/CodeOfConductPage.tsx', label: 'Code of Conduct' },
  { path: 'join/', sitemap: true, component: 'components/page/join/JoinPage.tsx', label: 'Join' },
  { path: 'games/', sitemap: true, component: 'components/page/games/GamesPage.tsx', label: 'Games' },
  { path: 'news/', sitemap: true, component: 'components/page/news/NewsPage.tsx', label: 'News' },
  { path: 'seasons/', sitemap: true, component: 'components/page/seasons/SeasonsPage.tsx', label: 'Seasons' },
  { path: 'contact/', sitemap: true, component: 'components/page/contact/ContactPage.tsx', label: 'Contact' },
  { path: 'game-research/', sitemap: true, component: 'components/page/research/ResearchPage.tsx', label: 'Game industry research' },
  { path: 'under-construction/', sitemap: false, component: 'components/page/underconstruction/UnderConstructionPage.tsx' },
];

/** The built pages, as the set lib/site.ts checks a link against. */
export const BUILT_PATHS: ReadonlySet<string> = new Set(PAGES.map((page) => page.path));

/** The paths sitemap.xml lists, before the per-game and per-article pages. */
export const SITEMAP_PATHS: readonly string[] = PAGES.filter((page) => page.sitemap).map((page) => page.path);
