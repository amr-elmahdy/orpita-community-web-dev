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
i18n/ + content/            all text and numbers, never inside a component
styles/globals.scss          shared cascade order; styles/routes/ carries each route's page layer
out/                         static HTML, CSS, JS, images
```

## The two layers

**1. The React layer.** Routes in `app/`, components in `components/`, helpers in `lib/`, text in
`i18n/` and `content/`, numbers in `content/`. It renders the page markup at build time.

**2. The identity layer.** `styles/identity/` (<!--n:identityPartials-->11<!--/n:identityPartials--> SCSS partials) plus `identity-src/` (<!--n:identitySrcFiles-->8<!--/n:identitySrcFiles--> TypeScript
files, <!--n:identitySrcLines-->511<!--/n:identitySrcLines--> lines). `scripts/build-identity.mjs` reads a `manifest.json` per area, transpiles each part with
types stripped and joins them into `public/identity/{boot,home,site,uc}.js`. `app/[locale]/layout.tsx`
loads `boot.js`, which loads `home.js` on the home page and `site.js` on the inner pages.

The identity layer was written to override the React layer from outside: the navigation, the footer,
the theme, the hover rules and the work-tab SVG all live there. That is why the
CSS still carries the base/override layering; the audit counts 0 `:has()` gate selectors and 18 forced
declarations outside comments in the styles source, with 3 more inside comment prose; the built
stylesheet also measures 18.

## Cascade order

`styles/globals.scss` is <!--n:globalsLines-->113<!--/n:globalsLines--> lines and <!--n:globalsUse-->67<!--/n:globalsUse--> `@use` statements, counted as
lines matching an anchored `@use` with comment lines excluded; a looser search also matches the one
comment that mentions `@use`, which is where 97 comes from. **The order of those statements is the
cascade.** A rule in a later file beats an equal-specificity rule in an earlier one, so moving a file
up or down in that list changes the page. Current order:

1. `base/` (tokens, fonts, foundation, button), then the `home/` hero, sections and desktop
   partials that carry site-wide rules (h1, h2, `.wrap` padding, the gallery)
2. the shared pieces (closing card, accessibility, the `pages/` shell)
3. `identity/`, then `components/` (one owner per component)
4. the route's own sheet from `styles/routes/`, imported by its `page.tsx` and loaded after
   `globals.scss`: the page partials that route renders, shared ones included, in their old
   cascade order. A page rule therefore sits after identity and components now and must win
   by specificity, not by file order

Two rules for anyone editing styles:

- New page styles go in `styles/pages/<area>/`, never in `identity/`.
- Do not reorder `globals.scss` unless you have run the pixel guard before and after.

## Data flow for a page

```
app/[locale]/<route>/page.tsx
  validate locale (isLocale)
  getMessages(locale)              -> i18n/en.ts
  content/                         -> typed rows and page blocks
  generateMetadata()               -> title, description, canonical, JSON-LD from lib/site.ts
  render components/page/<Area>/<Area>Page.tsx
```

`content/` holds game and article bodies (JSON per slug) and the home page's numbers,
icons and structure. `i18n/` holds every other visible string, typed by `en.ts`, so a missing key
fails typecheck.

## Adding a page

1. `app/[locale]/<route>/page.tsx` using `staticLocaleParams`, `getMessages`, and a component from
   `components/page/<route>/`.
2. Text in `i18n/en.ts`.
3. Styles in `styles/pages/<route>/_<route>.scss`, listed in a new `styles/routes/<route>.scss`
   sheet imported by the route's `page.tsx`.
4. Add the route to `docs/site-map.md` and, if it is a new page type, to `components/README.md`.
5. Run the pixel guard; a new page should not move any existing one.

## Folder map

| Folder | What lives there | Read |
| --- | --- | --- |
| `app/` | routes, layout, metadata, sitemap, robots | `app/README.md` |
| `components/` | home sections, page templates, shared chrome | `components/README.md` |
| `content/` | game and article bodies, one JSON per slug | `content/README.md` |
| `i18n/` | English strings, typed | `i18n/README.md` |
| `lib/` | Three.js scenes, formatting, Firebase, site constants | `lib/README.md` |
| `styles/` | SCSS, shared order in `globals.scss`, page layer per route in `styles/routes/` | `styles/README.md`, `styles/BASELINE.md` |
| `identity-src/` | TypeScript parts compiled into `public/identity/*.js` | `identity-src/README.md` |
| `scripts/` | build-identity, css-audit, importers | `scripts/README.md` |
| `tests/` | browser tests, static server, visual regression | `tests/README.md` |
| `docs/` | this folder | `docs/README.md` |

## Icon families

The line icons share a frame but not one component, and that is deliberate. There are 51 `<svg>` tags
in the files that draw them, 46 of them carrying `viewBox="0 0 24 24"`
(`components/shared/roles.tsx:13`, `components/page/article/ArticlePage.tsx:40`,
`components/page/game/GameGallery.tsx:90`), in 19 distinct attribute shapes. Sixteen carry the full
common shape: 24 viewBox, `aria-hidden="true"`, `fill="none"`, `stroke="currentColor"`, round cap and
round join, and no other attribute. `components/shared/Icon.tsx` owns exactly that frame, with
`strokeWidth` as a prop.

Adoption stopped at the eleven whose rendered attribute order already matched the component:
`components/shared/roles.tsx:13-138` (eight, strokeWidth 1.4) and
`components/page/article/ArticlePage.tsx:40-56` (three, strokeWidth 1.5). The other five of the
sixteen put `viewBox` first or `strokeWidth` before the cap - `components/page/join/ApplySteps.tsx:83`,
`components/page/join/ApplySteps.tsx:94`, `components/shared/Pager.tsx:2`,
`components/shared/SliderControls.tsx:5`, `components/shared/Nav.tsx:96` - so a component with one
fixed order would reorder their attributes in the built markup. They keep their own tag.

The remaining 35 differ by shape, not by order, and none of them is a candidate: 7 bare svgs with no
fill or stroke at all (`components/home/Hero.tsx:54`, `components/shared/ModalDialog.tsx:38`,
`components/shared/PauseChip.tsx:31`), two that inject their paths with `dangerouslySetInnerHTML`
(`components/shared/Footer.tsx:52`, `components/shared/DiscordWidget.tsx:48`), the platform-switching
one (`components/page/icons/Icons.tsx:15`), five spreads (`components/page/join/StageIcons.tsx:17-50`),
and the rest carry a className, a width and height, a ref or a style.

The proof for any change here is the ordered attribute list of every svg tag on every built page: 22
pages, 872 tags, compared before and after. Attribute order is part of the markup, so a reorder is a
change even when every value is identical.

## Copy

New visible copy goes to `i18n/en.ts`; no new string literals in components. Measured at `22bfb7b`:
128 visible JSX text nodes in 28 files, 125 distinct strings. The three legal documents carry 71 of
the 128 (`components/page/legal/CodeOfConductPage.tsx`, `components/page/legal/TermsPage.tsx`,
`components/page/privacy/PrivacyPage.tsx`), and moving those is a structure decision - one string per
paragraph or per section - not a string move, so they stay put for now.

Two strings are asserted against rendered output. "Season 2" is the season tab's label
(`components/page/seasons/SeasonsPage.tsx:36`) and asserted at `tests/seasons.mjs:66`, which finds
the tab by its text. "Your comment" is a literal in the comments UI
(`components/page/game/CommentForm.tsx:84`) and is asserted at `tests/comment-lifecycle-ui.mjs:16`.
Both render inside client components that take no `messages` prop, which is why they stay parked.
The home h1 aria-label is asserted at `tests/run.mjs:77` and is already in `i18n/en.ts`. No test
asserts footer copy, and "Join page" is not asserted either: `tests/about.mjs:90` asserts the link's
href, not its words. Asserting rendered text constrains what the page renders, not where the literal
lives.
