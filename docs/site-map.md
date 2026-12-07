# Site map

The pages are declared in one place: `lib/routes.ts`. This file describes the route model and points
there. The page table below is generated from that registry by `scripts/gen-site-map.mjs`, and
`npm test` fails when it is stale, so it cannot drift.

## The one list

`lib/routes.ts` holds:

- `PAGES` — every page with a folder under `app/[locale]/`: its path, whether `sitemap.xml` lists it,
  the component that renders it, and the short label the nav bar and footer show when they link to it.
- `BUILT_PATHS` — the set `lib/site.ts` checks a link against.
- `SITEMAP_PATHS` — the paths the sitemap lists before the per-game and per-article pages.

The pages it lists, generated (`npm run site-map` writes this table; do not edit it by hand):

<!-- generated:pages:begin -->
| Path | Label | Component | In sitemap.xml |
| --- | --- | --- | --- |
| `about/` | About | `components/page/about/AboutPage.tsx` | yes |
| `privacy/` | Privacy | `components/page/privacy/PrivacyPage.tsx` | yes |
| `terms/` | Terms | `components/page/legal/TermsPage.tsx` | yes |
| `code-of-conduct/` | Code of Conduct | `components/page/legal/CodeOfConductPage.tsx` | yes |
| `join/` | Join | `components/page/join/JoinPage.tsx` | yes |
| `games/` | Games | `components/page/games/GamesPage.tsx` | yes |
| `news/` | News | `components/page/news/NewsPage.tsx` | yes |
| `seasons/` | Seasons | `components/page/seasons/SeasonsPage.tsx` | yes |
| `contact/` | Contact | `components/page/contact/ContactPage.tsx` | yes |
| `game-research/` | Game industry research | `components/page/research/ResearchPage.tsx` | yes |
| `under-construction/` | none | `components/page/underconstruction/UnderConstructionPage.tsx` | no |
<!-- generated:pages:end -->

One page per game and one per article are not in `PAGES`, because their folders are `[slug]` rather
than a folder per page. Their slugs come from the content registries (`content/index.ts`), and
`lib/site.ts` adds them to the built set.

Adding a page is two edits: create its folder under `app/[locale]/`, and add one entry to `PAGES`.
`scripts/check-routes.mjs` runs on every build and fails when the list and the folders disagree, so
the two cannot drift apart.

## How a page becomes a route

Every route file stays thin: it validates the locale, loads data from `content/`, `data/` and
`i18n/`, sets metadata, and renders a component from `components/`. Slug pages use
`generateStaticParams`, so each game and each article is one static page in `out/`.

## What is not a page

| What | Where | Why it is not in `PAGES` |
| --- | --- | --- |
| `/` | `firebase.json` (hosting redirect) | Sends visitors to `/en/`; it has no page of its own. |
| `/404.html` | `app/global-not-found.tsx` | The host serves it for an address that does not exist. |
| `/robots.txt`, `/sitemap.xml` | `app/robots.ts`, `app/sitemap.ts` | Generated from `lib/site.ts` and `lib/routes.ts`. |

## Known thin pages

`under-construction/` is thin on purpose, and it is the only page in this state. It carries its own
title and its own robots meta, it is not in `sitemap.xml`, and it inherits the layout's social card, so
its `og:title` is the site title rather than the page's own. It has no description of its own and none
is written for it: the page is a placeholder that a link to an unbuilt path lands on, and wording a
share card for it would mean inventing page text. That is a decision, not an unfinished page. It gets
its own card and description only if the placeholder is meant to be shared.

## Languages

One language: `/en/`. `app/[locale]/` keeps the locale segment so routes and links stay as they are,
and `locales` in `i18n/config.ts` holds `['en']`.

## Page sections on the home page

`Hero` (with the animated word and the wave), `Ticker`, `WhoWeAre`, `HowWeWork` (phases, tabs),
`Games` (featured slider, grid), `Story`, `Join` (roles carousel), `Footer`. The identity scripts
then restate parts of all of them at runtime from `public/identity/`.

## Where a link can point

`pageUrl()` in `lib/site.ts` reads the built set from `lib/routes.ts`: a path in that set goes to the
page itself, and anything else goes to `/en/under-construction/`. That is why a page is added to
`PAGES` and not only to `app/`.
