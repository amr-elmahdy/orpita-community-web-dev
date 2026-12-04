# Site map

Every route, what renders it, and which styles apply. `…` stands for `/en` or `/ar`.

| Route | Page file | Renders | Styles |
| --- | --- | --- | --- |
| `/` | `app/(entry)/page.tsx` | language redirect to `/en/` or `/ar/` | none |
| `/…/` | `app/[locale]/page.tsx` | `Hero`, `Games`, `HowWeWork`, `Join`, `Nav`, `Footer` | `home/*`, `identity/*` |
| `/…/about/` | `about/page.tsx` | `page/about/AboutPage` | `pages/about/_about` |
| `/…/join/` | `join/page.tsx` | `page/join/JoinPage` | `pages/join/_join` |
| `/…/games/` | `games/page.tsx` | `page/games/GamesPage` | `pages/games/*` |
| `/…/games/<slug>/` | `games/[slug]/page.tsx` | `page/GamePage` + `page/game/*` | `pages/game/*` |
| `/…/news/` | `news/page.tsx` | `page/news/NewsPage` | `pages/news/*` |
| `/…/news/<slug>/` | `news/[slug]/page.tsx` | `page/ArticlePage` + `page/article/*` | `pages/article/*` |
| `/…/seasons/` | `seasons/page.tsx` | `page/seasons/SeasonsPage` | `pages/seasons/_seasons` |
| `/…/contact/` | `contact/page.tsx` | `page/contact/ContactPage` | `pages/contact/_contact` |
| `/…/privacy/` | `privacy/page.tsx` | `page/privacy/PrivacyPage` | `pages/shell` |
| `/…/components/` | `components/page.tsx` | `page/components/ComponentsPage` | `pages/components/_components` |
| `/…/under-construction/` | `under-construction/page.tsx` | `page/underconstruction/UnderConstructionPage` | `pages/shell` |
| `/404.html` | `app/global-not-found.tsx` | `page/notfound/NotFoundPage` | `pages/notfound/_notfound` |
| `/robots.txt`, `/sitemap.xml` | `app/robots.ts`, `app/sitemap.ts` | generated | none |

## Languages

`/en/` and `/ar/` are built from the same components. Arabic adds `dir="rtl"` on `<html>`, loads
`styles/base/_rtl.scss`, and uses `i18n/ar.ts`. Two routes are English only: `components` and
`under-construction`.

## Dynamic routes

| Route | Source of slugs | Count |
| --- | --- | --- |
| `/…/games/<slug>/` | `content/index.ts` `games` | 5 |
| `/…/news/<slug>/` | `content/index.ts` `articles` | see `content/news/` |

Both use `generateStaticParams`, so every entry is one static page per language.

## Page sections on the home page

`Hero` (with the animated word and the wave), `Games` (featured slider, grid), `HowWeWork` (phases,
tabs), `Join` (roles carousel), `Footer`. The identity layer then rewrites parts of all of them at
runtime through `public/identity/home.js`.

## Where a link can point

`lib/site.ts` holds `BUILT_PAGES`: the set of paths that exist on this site. Links to anything not in
that set fall back to the old domain, so adding a page means adding it there too.
