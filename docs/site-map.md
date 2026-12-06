# Site map

The pages are declared in one place: `lib/routes.ts`. This file describes the route model and points
there; it does not repeat the list, because a second copy is a copy that drifts.

## The one list

`lib/routes.ts` holds:

- `PAGES` — every page with a folder under `app/[locale]/`: its path, whether `sitemap.xml` lists it,
  the component that renders it, and the short label the nav bar and footer show when they link to it.
- `BUILT_PATHS` — the set `lib/site.ts` checks a link against.
- `SITEMAP_PATHS` — the paths the sitemap lists before the per-game and per-article pages.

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
| `/` | `app/(entry)/page.tsx` | Sends visitors to `/en/`; it has no content of its own. |
| `/404.html` | `app/global-not-found.tsx` | The host serves it for an address that does not exist. |
| `/robots.txt`, `/sitemap.xml` | `app/robots.ts`, `app/sitemap.ts` | Generated from `lib/site.ts` and `lib/routes.ts`. |

## Languages

One language: `/en/`. `app/[locale]/` keeps the locale segment so routes and links stay as they are,
and `locales` in `i18n/config.ts` holds `['en']`.

## Page sections on the home page

`Hero` (with the animated word and the wave), `Games` (featured slider, grid), `HowWeWork` (phases,
tabs), `Join` (roles carousel), `Footer`. The identity scripts then restate parts of all of them at
runtime from `public/identity/`.

## Where a link can point

`pageUrl()` in `lib/site.ts` reads the built set from `lib/routes.ts`: a path in that set goes to the
page itself, and anything else goes to `/en/under-construction/`. That is why a page is added to
`PAGES` and not only to `app/`.
