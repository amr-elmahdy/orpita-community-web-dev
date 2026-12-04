# Code structure

How the site is built, in the order a page actually goes through.

## The build

`npm run build` runs Next.js with `output: 'export'`, so every route is written to plain HTML in
`out/`. Firebase Hosting serves that folder; there is no server at runtime. `npm run typecheck`
covers the app and, separately, `identity-src/`, then runs `scripts/build-identity.mjs --check` to
confirm the served identity scripts match their sources.

```
app/[locale]/page.tsx        route: validate locale, load data, render a component
components/...               server components by default, client components opt in per file
i18n/ + content/ + data/     all text and numbers, never inside a component
styles/globals.scss          the one place that decides cascade order
out/                         static HTML, CSS, JS, images
```

## The two layers

**1. The React layer.** Routes in `app/`, components in `components/`, helpers in `lib/`, text in
`i18n/` and `content/`, numbers in `data/`. It renders the page markup at build time.

**2. The identity layer.** `styles/identity/` (16 SCSS partials) plus `identity-src/` (26 TypeScript
files). `scripts/build-identity.mjs` reads a `manifest.json` per area, transpiles each part with
types stripped and joins them into `public/identity/{boot,home,site,uc}.js`. `app/[locale]/layout.tsx`
loads `boot.js`, which loads `home.js` on the home page and `site.js` on the inner pages.

The identity layer was written to override the React layer from outside: the navigation, the footer,
the theme, the hover rules, the WebGL tab art and its static fallback all live there. That is why the
CSS has 446 `:has()` selectors and 657 `!important` uses, and it is what `docs/refactor-plan.md`
takes apart.

## Cascade order

`styles/globals.scss` is 58 lines and 57 `@use` statements. **The order of those statements is the
cascade.** A rule in a later file beats an equal-specificity rule in an earlier one, so moving a file
up or down in that list changes the page. Current order:

1. `base/` (tokens, fonts, foundation, button, accessibility, rtl)
2. `home/` (hero, sections, desktop, work-cycle, games/*, story, closing)
3. `pages/` (shell, then one folder per page type)
4. `identity/` (16 partials, last, which is how they win)

Two rules for anyone editing styles:

- New page styles go in `styles/pages/<area>/`, never in `identity/`.
- Do not reorder `globals.scss` unless you have run the pixel guard before and after.

## Data flow for a page

```
app/[locale]/<route>/page.tsx
  validate locale (isLocale)
  getMessages(locale)              -> i18n/en.ts or i18n/ar.ts
  content/ or data/                -> typed rows and page blocks
  generateMetadata()               -> title, description, canonical, JSON-LD from lib/site.ts
  render components/page/<Area>/<Area>Page.tsx
```

`content/` holds game and article bodies (JSON per slug, both languages). `data/` holds the home
page's numbers, icons and structure. `i18n/` holds every other visible string, typed by `en.ts` so
a missing Arabic key fails typecheck.

## Adding a page

1. `app/[locale]/<route>/page.tsx` using `staticLocaleParams`, `getMessages`, and a component from
   `components/page/<route>/`.
2. Text in `i18n/en.ts` then `i18n/ar.ts`.
3. Styles in `styles/pages/<route>/_<route>.scss`, added to `styles/globals.scss` inside the `pages/`
   block.
4. Add the route to `docs/site-map.md` and, if it is a new page type, to `components/README.md`.
5. Run the pixel guard; a new page should not move any existing one.

## Folder map

| Folder | What lives there | Read |
| --- | --- | --- |
| `app/` | routes, layout, metadata, sitemap, robots | `app/README.md` |
| `components/` | home sections, page templates, shared chrome | `components/README.md` |
| `content/` | game and article bodies, one JSON per slug | `content/README.md` |
| `data/` | home page numbers, phases, roles, story | `data/README.md` |
| `i18n/` | English and Arabic strings, typed | `i18n/README.md` |
| `lib/` | Three.js scenes, formatting, Firebase, site constants | `lib/README.md` |
| `styles/` | SCSS, ordered by `globals.scss` | `styles/README.md`, `styles/BASELINE.md` |
| `identity-src/` | TypeScript parts compiled into `public/identity/*.js` | `identity-src/README.md` |
| `scripts/` | build-identity, css-audit, importers | `scripts/README.md` |
| `tests/` | browser tests, static server, visual regression | `tests/README.md` |
| `docs/` | this folder | `docs/README.md` |
