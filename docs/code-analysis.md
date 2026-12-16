# Code analysis

> **A snapshot, not a live figure.** Every number on this page was measured on the tree at
> `4a89f04` and belongs to that commit. None of it is maintained as the tree moves; the live
> figures are the generated ones in `docs/quality.md`, which `npm run docs-quality --check`
> keeps honest.

State: `main` at `4a89f04`. CSS numbers come from `node scripts/css-audit.mjs --json`, file and line
counts from the tree at that commit. The quality baseline in `docs/quality.md` is generated from the
same audit.

## What the project is

A Next.js 16 App Router site in TypeScript with SCSS, exported as static HTML (`output: 'export'`) and
served from Firebase Hosting. Two code layers live side by side:

1. **The React layer.** `app/`, `components/`, `lib/`, `content/`, `i18n/`. Pages are server
   components rendered at build time; client components opt in one file at a time.
2. **The identity layer.** `styles/identity/` (<!--n:identityPartials-->11<!--/n:identityPartials--> SCSS partials) and `identity-src/` (<!--n:identitySrcFiles-->8<!--/n:identitySrcFiles--> TypeScript
   files, <!--n:identitySrcLines-->511<!--/n:identitySrcLines--> lines) which `scripts/build-identity.mjs` joins and transpiles into
   `public/identity/{boot,home,site,uc}.js`. It carries the navigation, the footer, the theme overrides,
   the hover rules and the work-tab SVG.

## Size

| Area | Files | Lines |
| --- | --- | --- |
| `styles/` SCSS | 177 | 14,246 |
| `identity-src/` TS | 9 | <!--n:identitySrcLines-->511<!--/n:identitySrcLines--> |
| `components/` TSX | 94 | 7,310 |
| `data/` (folded into `content/` on 7 December) | 5 | 534 |
| `content/` | 29 | 2,046 |
| `lib/` | 22 | 1,838 |
| `tests/` | 32 | 15,093 |
| `i18n/` | 4 | 243 |
| `scripts/` | 17 | 2,967 |
| `.github/workflows/` | 3 | 113 |

177 style files hold 2,352 rules over 525 global class names. 175 TypeScript files hold 11,889 lines,
of which 42 are client components.

## The CSS layer, by layer

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| `base/` | 10 | 843 | 2 |
| `components/` | 58 | 5,125 | 11 |
| `entry/` | 1 | 137 | 0 |
| `home/` | 26 | 1,163 | 2 |
| `identity/` | 31 | 1,001 | 0 |
| `pages/` | 51 | 5,977 | 4 |

### The five biggest files

| File | Lines |
| --- | --- |
| `styles/components/_button-overrides.scss` | 435 |
| `styles/components/_elements.scss` | 424 |
| `styles/components/_work-tabs.scss` | 349 |
| `styles/pages/game/_hero.scss` | 332 |
| `styles/pages/notfound/_notfound.scss` | 321 |

### `!important`

22 tokens across 12 files, and 19 forced declarations in the built stylesheet, which is the figure the
budget holds. Two of the 22 are inside comments, and the source count does not expand mixins. The
identity layer holds none of them now; `components/` holds 11.

### `:has()`

The audit counts 0 `:has()` gate selectors: the `body:has(.hero9, nav)` page gate became
`body[data-ui="identity"]`, set once on `<body>` in the locale layout, with the same specificity.

Seven ordinary `:has()` selectors remain, each tied to markup it sits next to: `nav > a:has(> img)` in
`identity/_phone-fixes`, `nav:has(.orp-nm) .nl` in `components/_site-nav`, three `.gp-stats:has(.gp-stat-jam)`
rules in `pages/game/_hero`, `.gp-comment:has(.gp-comment-form)` in `pages/game/comments/_entry`, and
`.cp-figures:has(figure:nth-child(2))` in `pages/_shell`. They are not a page-scoping mechanism.

### Duplicate selectors

The audit reports 0: a selector written in the same media context in two or more files. It counted 171
before the 2026-12-06 parser fix, most of which were `@include` lines, keyframe steps and fragments of
multi-line selector lists rather than selectors.

What is left in the cascade is the override architecture: `base/` sets a rule and `home/` or `identity/`
overrides part of it later. That is documented in `docs/quality.md` rather than restructured.

### Tokens

`styles/base/_tokens.scss` owns the scale. The tree holds 687 token references, 141 hex literals (all
141 distinct) and 3 `rgba()`. Font sizes: 54 distinct, 285 written in `px`. Radii: 16 distinct. z-index:
18 distinct. Breakpoints: 10 distinct, reached through 309 mixin media calls and 32 raw `@media` blocks.

The raw blocks are single-use widths and a few queries that combine hover with a width; folding them
into the scale moves layout at exactly those widths.

## The component layer

- 42 of 175 TypeScript files are client components.
- Largest files: `components/page/seasons/SeasonTabs.tsx` 336, `identity-src/shared/workflow-outline.ts`
  306, `components/home/GamesShowcase.tsx` 304, `components/page/game/AvatarGlyphs.tsx` 281,
  `components/page/game/Comments.tsx` 247.
- Four `console` calls in `components/`, `lib/` and `app/` together.
- Text lives in `i18n/` and `content/`, never inside a component.

### Naming

`components/` follows its own rules well: one component per file, file name equals component name,
class prefixes per area (`gp-` game page, `ar-` article, `gm-` games overview). The home components do
not: their classes are two or three letters (`.gt`, `.gs`, `.gside`, `.gthumbs`, `.mq`, `.h9-*`), which
is where cross-file collisions come from. Renaming them is a component change, so it is left open in
`docs/quality.md`.

The identity partials are named for what they do (`_page-theme`, `_glass-tabs`, `_closing-cta`,
`_buttons`, `_hero-overrides`, `_join-card`, `_footer-and-navbar`, `_footer-flush`, `_chips-spacing`,
`_nav-groups`, `_nav-direct-links`, `_phone-fixes`), and `styles/globals.scss` imports them in a fixed
order, which is the cascade.

## Route layer

The page list lives in `lib/routes.ts`: `PAGES` holds every page with a folder under `app/[locale]/`
(path, sitemap flag, component, nav label), and `BUILT_PATHS` and `SITEMAP_PATHS` are derived from it.
`scripts/check-routes.mjs` fails the build when the folders and that list disagree. The list is not
repeated here; a copy in prose drifts.

The routing notes that do not fit in a list:

- `/` sends visitors to `/en/` (`app/(entry)/page.tsx`); `/404.html` comes from `app/global-not-found.tsx`.
- The per-game and per-article pages get their slugs from `content/`, so they are not in `PAGES`;
  `lib/site.ts` adds them to the built set.
- Route files are thin and consistent in shape, with one exception: seven routes use the shared
  `staticLocaleParams` helper, `join` builds its own list from `locales.map`, and `under-construction`
  filters to English.

## Documentation drift

The folder READMEs explain their own structure and how to add a game, an article, a style or a block
type. The numbers that used to drift were the ones in prose: `docs/quality.md` now generates its tables
from `styles/css-budget.json` through `scripts/docs-quality.mjs`, so the baseline cannot disagree with
the budget the audit enforces.

## What this costs

- **Reading cost.** To know what a page looks like you resolve the base/override layering and the file
  order in `styles/globals.scss` in your head or in DevTools.
- **Change cost.** A new rule that has to beat an existing one either lands later in the cascade or
  pays for it with specificity.
- **Regression risk.** The audit gates CI (`npm run audit:css -- --check`), and the budget is pinned to
  the real numbers, so a new rule, colour, selector or media query has to be paid for by removing one.
