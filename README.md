<div align="center">

# Orpita Community website

**Learn. Collaborate. Make games.**

</div>

---

## What is this?

The source of the Orpita Community website: the games we shipped, the jams we entered, our seasons, the
news we post, and how someone joins.

It is a Next.js site exported to plain HTML and served by Firebase Hosting. There is no server at
runtime: every page is built once, then uploaded as files.

- 🎮 **Games**: one page per game, with credits, screenshots, ratings and the jam it came from
- 📰 **News**: one page per article, written as data so the template stays the same
- 🌟 **Seasons**: the community's chapters, with boards, best members and partners
- 🤝 **Join**: the roles, the application steps and the season countdown
- 💬 **Comments and ratings**: public, stored in Firestore, with App Check wired in monitor mode

The site is English only. Arabic was removed in December 2026.

---

## Where it lives

| | |
|---|---|
| 🚀 **Preview** | [orpita-community-preview.web.app](https://orpita-community-preview.web.app): published on every push to `main`, and `noindex` |
| 🌐 **Public origin** | `orpita-community.web.app`: the address the canonical links point at; the default site is switched off until launch (see [`docs/launch.md`](./docs/launch.md)) |
| 📦 **Hosting** | Firebase Hosting, static files only |
| 🗄️ **Data** | Firestore for comments and ratings; everything else is compiled into the build |

---

## Stack

<div align="center">

<img src="https://charmly.read-me.workers.dev/icons?i=nextjs,react,typescript,sass,firebase,nodejs&perline=6" alt="Next.js, React, TypeScript, Sass, Firebase, Node" height="48">

</div>

| Piece | What it does |
| --- | --- |
| **Next.js 16** (App Router) | Pages, metadata, static export |
| **React 19** | Components; client components opt in per file |
| **TypeScript** (strict) | The app and, as a second project, the identity scripts |
| **SCSS** | One partial per component under `styles/`, shared cascade in `styles/globals.scss`, page layer per route in `styles/routes/` |
| **Firebase** | Hosting, Firestore (comments, ratings), App Check |
| **Node scripts** | Build guards: routes, links, the site map, the CSS budget and the docs numbers |
| **Puppeteer** | Browser tests, visual regression and the reduced-motion guard |

The icon row above is drawn by [Charmly](https://github.com/amr-elmahdy/charmly), the icon and card
API for READMEs, from the same set of icons this project's own pages use.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export into out/
```

`npm run build` also runs the route and link guards, so a link to a page that does not exist fails the
build instead of shipping.

The Firebase keys live in `.env.production`, which the production build reads. `npm run dev` does not
read that file, so comments and ratings stay off locally. Put the same `NEXT_PUBLIC_FIREBASE_*` values
in an untracked `.env.local` if you need them, or point the app at the emulators with
`NEXT_PUBLIC_FIREBASE_EMULATOR=1` (see [`.env.example`](./.env.example), which names the file and line
that reads every variable).

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the identity scripts, then starts Next on port 3000 |
| `npm run build` | Static export into `out/`, then the route and link checks |
| `npm run typecheck` | `tsc` over the app, then over `identity-src/`, then confirms the built identity scripts match their sources |
| `npm run lint` | ESLint and Stylelint |
| `npm test` | The docs and site-map guards, then the browser suites over a built site |
| `npm run visual:regression` | Pixel compare against the committed baseline in `tests/visual-baseline/` |
| `npm run test:rules` | Firestore rules suite, against the emulator |
| `npm run check:docs` | Fails when a number in the docs no longer matches the tree |

---

## Project layout

```
app/           routes: the layout with metadata and JSON-LD, and one folder per page.
               The page list itself is lib/routes.ts, and scripts/check-routes.mjs keeps the two honest
components/    home/ (one file per home section), page/ (one folder per page type),
               shared/ (nav, footer, cards, sliders, the shared page shell)
content/       every game, article, season, team card and piece of join copy, as typed data
i18n/          the words of the shared chrome
lib/           Firebase, comments, ratings, routes, the site's addresses, and the Three.js scenes
styles/        SCSS: base/, components/, home/, pages/, identity/ and routes/ (per-route page sheets)
identity-src/  the TypeScript that becomes public/identity/*.js at build time
public/        fonts, images, licenses, game metrics and the OG image
scripts/       the build guards and one-off tools
tests/         browser suites, Firestore suites, and the visual baselines
docs/          the written reference: how it is built, how it is checked, what was decided
types/         ambient types for SCSS modules and globals
```

Each of `app/`, `components/`, `content/`, `i18n/`, `lib/`, `scripts/`, `styles/`, `tests/` and
`identity-src/` carries its own `README.md` with the structure and how to add a page, a game, an
article or a style.

---

## Documentation

| | |
| --- | --- |
| 🧱 **Structure** | [How the folders fit together](./docs/code-structure.md) |
| 🗺️ **Routes** | [The page model and the sitemap](./docs/site-map.md) |
| 🔍 **Code read** | [The tree measured: layers, sizes, duplication](./docs/code-analysis.md) |
| ✅ **Quality** | [The CSS shape and the budget it is held to](./docs/quality.md) |
| 🎨 **Theme** | [What each colour token means](./docs/theme-audit.md) |
| 🎬 **Motion** | [What stops when the reader asks for less motion](./docs/reduced-motion.md) |
| 🧩 **Identity layer** | [The second TypeScript project and the SCSS that restyles the pages](./docs/identity-layer.md) |
| 🚀 **Launch** | [What has to be true before the site goes public](./docs/launch.md) |
| 💬 **Comment rollout** | [The one-time rules and index release](./docs/comment-lifecycle-rollout.md) |
| 🔥 **Firestore audit** | [The rules and index audit of 30 November 2026](./docs/firestore-audit-2026-11-30.md) |
| 🧭 **Refactor plan** | [The restructure, in the order it was taken](./docs/refactor-plan.md) |
| 📚 **Restructure record** | [The styles restructure, lane by lane](./docs/restructure/README.md) |

---

## Adding content

Games and articles are data, not code. A new game is one folder under `content/games/<slug>/` with its
text, its verified numbers and its images, plus one line in the registry. A new article is one JSON file
under `content/news/`. Both are covered, step by step, in [`content/README.md`](./content/README.md).

Numbers on a game page (jam rank, entries, ratings, plays) are copied from the jam page and the itch.io
page, never estimated. If a number cannot be verified, it stays out of the page.

---

## Checks and deployment

`.github/workflows/ci.yml` holds two kinds of work.

- **On every push to `main`:** the `deploy` job builds the site with the deploy flags, asserts that
  those flags reached the output, and publishes it to the preview site. A commit that only touches
  `docs/` or a Markdown file starts nothing, because it cannot change the build.
- **On demand, from the Actions tab:** the `check` job (CSS audit, lint, typecheck, a build without the
  flags, a build with them, the test suite) and the `rules` job (the three Firestore emulator suites).

The deploy needs one repository secret, `FIREBASE_SERVICE_ACCOUNT`. It publishes the preview site and
nothing else: `firebase.json` pins `hosting.site` to the preview, and the public site is published by
hand, deliberately.

---

## House rules

These are enforced by the checks, not by good intentions.

- **No `!important`.** The built stylesheet measures zero, and the audit fails the build if one comes
  back. If a rule needs to win, it wins by being in the right place in the cascade.
- **One selector, one owner.** A selector is written in one file, and the audit counts duplicates so the
  budget can ratchet them down.
- **Tokens for colour, spacing and type.** No new literals; `styles/base/` is the palette.
- **Motion stops on request.** Anything that animates has to answer `prefers-reduced-motion`, and
  `tests/motion.mjs` fails the suite when something does not.
- **Numbers carry provenance.** A count in the docs names its commit, its file and line, or a marker the
  docs checker keeps in sync.

---

## Contact

- 📧 [hello.orpita@gmail.com](mailto:hello.orpita@gmail.com)
- 💬 [Discord](https://discord.gg/9afUNNWVM6)
- 🎮 [itch.io](https://orpita-community.itch.io/)
- 🐙 [GitHub](https://github.com/Orpita-Community)

---

## Licence

Proprietary. Copyright © 2026 Orpita Community, all rights reserved.

The repository is public so the code can be read and contributed to. It grants no permission to
copy, modify, distribute or reuse any part of it, in source or built form, in another project or
product. The full terms are in [LICENSE](./LICENSE).

Fonts, icons and other third-party assets keep their own licences, listed in
[`public/licenses/`](./public/licenses).
