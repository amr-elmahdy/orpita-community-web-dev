# Code analysis

> Historical snapshot, kept as written. Arabic was removed from the site on 5 Dec 2026; anything
> below that mentions `/ar/`, `i18n/ar.ts`, `dir="rtl"` or two languages describes the state before
> that change.

State: `main` at `296169cc` (after the phase 5 merges). Numbers come from the repo's own audit
(`node scripts/css-audit.mjs`) and from reading the source at that commit.

## What the project is

A Next.js 16 App Router site in TypeScript with SCSS, exported as static HTML (`output: 'export'`)
and served from Firebase Hosting. Two code layers live side by side:

1. **The React layer.** `app/`, `components/`, `lib/`, `data/`, `content/`, `i18n/`. Pages are
   server components rendered at build time; client components are opted in one file at a time.
2. **The identity layer.** `styles/identity/` (16 SCSS partials, 3,030 lines) and `identity-src/`
   (26 TypeScript files, 5,498 lines) which `scripts/build-identity.mjs` joins and transpiles into
   `public/identity/{boot,home,site,uc}.js`. It carries the navigation, the footer, the theme
   overrides, the hover rules, the WebGL tab art and its static fallback.

The second layer is why the CSS is hard to read. It was written to override the first layer from
outside, so almost every rule in it exists to beat a rule in the React layer.

## Size

| Area | Files | Lines |
| --- | --- | --- |
| `styles/` SCSS | 57 | 15,126 |
| `identity-src/` TS | 26 | 5,498 |
| `components/` TSX | 85 | 7,975 |
| `data/` | 11 | 2,826 |
| `content/` | 15 | 2,479 |
| `lib/` | 22 | 1,730 |
| `tests/` | 19 | 1,237 |
| `i18n/` | 5 | 519 |
| `scripts/` | 8 | 452 |
| `.github/workflows/` | 8 | 278 |

57 style files hold 2,825 rules over 624 global class names. 148 TypeScript files hold 13,155 lines,
of which 39 files are client components.

## The CSS layer, by layer

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| `base/` | 6 | 810 | 21 |
| `home/` | 9 | 4,576 | 118 |
| `identity/` | 16 | 3,030 | 474 |
| `pages/` | 26 | 6,710 | 44 |

The identity layer is 20% of the CSS and 72% of the `!important`.

### The five biggest files

| File | Lines |
| --- | --- |
| `styles/home/_hero.scss` | 1,173 |
| `styles/home/_work-cycle.scss` | 999 |
| `styles/home/_story.scss` | 953 |
| `styles/pages/game/_ratings.scss` | 815 |
| `styles/pages/join/_join.scss` | 728 |

### `!important`

657 uses across 31 files. The identity layer holds most of them:

`_glass-tabs` 128, `_page-theme` 109, `_closing-cta` 58, `_join-card` 40,
`_footer-and-navbar` 27, `_hero-overrides` 21, `_chips-spacing` 21, `_static-art` 18.

`!important` is doing two different jobs there: overriding the React layer (fixable by scoping) and
overriding the identity layer itself (a sign that file order, not intent, decides the winner).

### The `:has()` gate

446 `:has()` selectors across 18 files, and only **two** distinct gates:

- `body:has(.hero9, nav)` - "this is the home page"
- `body:has(.ar)` - "this is an Arabic page"

That is the identity layer's whole page-scoping mechanism: instead of a page class or a data
attribute on `<body>`, every rule is written as a descendant of a `:has()` test on the document
body. It costs selector matching on every style recalculation, it makes specificity unpredictable,
and it means a rule cannot be read without knowing what the page markup contains.

`_page-theme` alone has 129 of them, `_glass-tabs` 97, `_closing-cta` 52,
`_06-cta-and-join-card` 35, `_08-hover-and-cards` 27.

### Specificity hacks

The audit counts 0 id hacks. It counted 29 at the start: `#zz` and `#zy` are ids that exist nowhere in the
markup, written into a selector only to raise its specificity above a competing rule. The worst of them was

```scss
body:has(.hero9, nav) main > :is(.hero9, #zz) + :is(.mq, #zy)
```

Eight compound levels deep, and nothing in it says what it styles. All 29 are gone. The `body:has(...)`
gate became `body[data-ui="identity"]` with the same specificity, so the rules that only needed `#zz` to
outrank that gate lost the id without losing a winner. The two that were genuinely outranking a
sibling rule were resolved by fixing the sibling rather than keeping the boost: the `.mq` ticker was
dropped from the two spacing lists that would otherwise have applied their padding reset to it once the
boost was gone, and it keeps the margin it had from the one sibling rule that already covered it.

Every removal was checked with the pixel guard at 320 / 390 / 1280 on home, components and join. The
hover-only rules cannot show up in a static capture, so those were checked against the compiled CSS
instead: no rule declaring `translate` or `box-shadow` on `.nc`, `.closing-path`, `.game-dossier` or
`.work-panel` can outrank them now.

### Duplicate selectors

- The audit counts 152 selectors defined in more than one file. Part of that count is keyframe steps
  (`to`, `100%`, `50%`) which are not duplicates at all; the real class collisions are 130.
- The worst collisions: `.info`, `.gt`, `.gs`, `.gside`, `.gstage`, `.gthumbs` (four files each,
  across `_desktop`, `_sections`, `games/_details`, `games/_detail-schema`), and `.sh` (three files).
  `body:has(.hero9` itself is repeated across 14 files.
- **46 files define the same selector more than once internally.** `_work-cycle` repeats 48
  distinct selectors in 146 blocks, `_story` 42 in 120, `_hero` 35 in 111, `game/_ratings` 28 in 86.

A selector repeated inside different media queries is legitimate. At this density, though, the file
no longer tells you the final value; you have to resolve the cascade in your head or in DevTools.

### Tokens are only half used

`styles/base/_tokens.scss` is 108 lines and defines 11 font sizes, 10 spaces, 7 z-indexes,
6 radii, 3 breakpoints and 2 font families, 647 token references in all.

What the tokens do not cover:

- **Colour.** 766 hex literals, 397 distinct, plus 202 `rgba()`. `#fff` 93 times, `#000` 44, then a
  family of twelve white-alpha variants (`#ffffff14` 20, `#ffffff1f` 19, `#ffffff12` 16,
  `#ffffff05` 11 and so on). There is no colour token set.
- **Font size.** 76 distinct values, 354 of them written in `px` rather than through a token.
- **Radius.** 22 distinct values, most of them tokens, plus `50%` 38 times and `999px` 7 times.
- **z-index.** 21 distinct values, mostly tokens, plus raw `2`, `3`, `5`, `60`, `-2`.

### Breakpoints

30 raw `@media` blocks and 162 mixin media, over 12 distinct breakpoints. It was 98 raw and 33 mixin
over 15: the boundary used to be written both ways (`max-width: 759px` 20 times and `min-width: 760px`
8 times, `max-width: 899px` 3 times and `min-width: 900px` 10 times), and every one of those is now a
mixin call. `styles/base/_tokens.scss` owns the scale: `below-tablet` (759), `tablet-up` (760),
`below-desktop` (899), `desktop-up` (900), `small-screen` (350), `reduced-motion`, and the pointer
capability set `hover`, `hover-pointer`, `motion-ok`, `hover-motion`.

What is left is deliberate: one-off widths at 520, 560, 640, 700, 860, 1000, 1024, 1100 and 1600,
which are single-use and would only hide their number behind a name, and three queries that combine
hover with a width.

## The component layer

- 39 of 148 TypeScript files are client components. The split is deliberate and documented.
- Largest files: `components/page/components/ComponentsPage.tsx` 1,114 lines,
  `identity-src/shared/nav-builder.ts` 374, `components/home/GamesShowcase.tsx` 316,
  `components/page/seasons/SeasonTabs.tsx` 316, `identity-src/shared/workflow-outline.ts` 286,
  `components/page/game/AvatarGlyphs.tsx` 281, `data/phases.tsx` 268.
- No `any` in the codebase, no `TODO` or `FIXME` markers, four `console` calls (three in hero
  animation components, one in `lib/app-check.ts`).
- Text never lives in components. `i18n/` holds 241 lines of English and 242 of Arabic; `content/`
  holds the game and article bodies in both languages.

### Naming

`components/` follows its own rules well: one component per file, file name equals component name,
class prefixes per area (`gp-` game page, `ar-` article, `gm-` games overview).

The home components do not. Their classes are two or three letters: `.gt`, `.gs`, `.gside`,
`.gthumbs`, `.sh`, `.fl`, `.ti`, `.tl`, `.r2`, `.c1` to `.c4`, `.mq`, `.h9-*`. That is where the
cross-file collisions come from, and three of them (`.fl`, `.ti`, `.tl`) do not appear in any TSX
file at all.

16 identity style files used to carry a sequence number (`_01-base-identity` to `_16-phone-fixes`)
and two carried a version suffix (`_07-footer-and-navbar-v14`, `_11-tab-art-css-v21`). The number said when
a file arrived, not what it does. Phase 11 of `docs/refactor-plan.md` renamed all sixteen to their purpose
(`_page-theme`, `_glass-tabs`, `_closing-cta`, `_buttons`, `_hero-overrides`, `_join-card`, `_footer-and-navbar`,
`_hover-and-cards`, `_footer-flush`, `_chips-spacing`, `_tab-art`, `_webgl-canvas`, `_nav-groups`, `_static-art`,
`_nav-direct-links`, `_phone-fixes`), and `styles/globals.scss` imports them in the same order as before, so the
cascade is unchanged.

## Route layer

The app has twelve routes, each built once per language unless noted:

| Route | Page file | Component |
| --- | --- | --- |
| `/` | `app/(entry)/page.tsx` | language redirect |
| `/en/`, `/ar/` | `app/[locale]/page.tsx` | `Hero`, `Games`, `HowWeWork`, `Join`, `Nav`, `Footer` |
| `/…/about/` | `about/page.tsx` | `page/about/AboutPage` |
| `/…/components/` | `components/page.tsx` | `page/components/ComponentsPage` (English only) |
| `/…/contact/` | `contact/page.tsx` | `page/contact/ContactPage` |
| `/…/games/` | `games/page.tsx` | `page/games/GamesPage` |
| `/…/games/[slug]/` | `games/[slug]/page.tsx` | `page/GamePage` |
| `/…/join/` | `join/page.tsx` | `page/join/JoinPage` |
| `/…/news/` | `news/page.tsx` | `page/news/NewsPage` |
| `/…/news/[slug]/` | `news/[slug]/page.tsx` | `page/ArticlePage` |
| `/…/privacy/` | `privacy/page.tsx` | `page/privacy/PrivacyPage` |
| `/…/seasons/` | `seasons/page.tsx` | `page/seasons/SeasonsPage` |
| `/…/under-construction/` | `under-construction/page.tsx` | `page/underconstruction/UnderConstructionPage` (English only) |

Route files are thin and consistent in shape, with one exception: seven routes use the shared
`staticLocaleParams` helper, `join` builds its own list from `locales.map`, and `components` and
`under-construction` hardcode English.

## Documentation drift

The folder READMEs are unusually good: `app`, `components`, `content`, `data`, `i18n`, `lib`,
`scripts`, `styles`, `tests` and `identity-src` each explain their structure and how to add a game,
an article, a style or a block type. Two are out of date:

- The root `README.md` describes `app/` as "routes: layout (metadata, JSON-LD, noindex), home,
  games, news". There are twelve.
- `app/README.md` lists only home, games and news, and does not mention `about`, `components`,
  `contact`, `join`, `privacy`, `seasons` or `under-construction`.

There is no document that describes the site as a whole: no site map, no architecture overview, and
no quality baseline to hold the numbers above from creeping back up.

## What this costs

- **Reading cost.** To know what a page looks like you resolve 130 cross-file collisions, 46 files
  of internal repeats and 446 `:has()` gates in your head.
- **Change cost.** Every new rule in the identity layer has to out-specify an existing one, which is
  how `!important` and `#zz` accumulate.
- **Browser cost.** 446 `:has()` selectors are matched on every style recalculation. On a mid-range
  phone that is measurable.
- **Regression risk.** The audit script does gate CI (`npm run audit:css -- --check` is the first
  step of `.github/workflows/ci.yml`), but its budget file is loose: it allows 74 files, 15,159
  lines, 671 `!important` and 463 `:has()` against actuals of 57, 15,126, 657 and 446. The budget
  was written above the real numbers, so nothing currently pushes them down.
