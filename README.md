# Orpita Community website (Next.js)

Next.js (App Router) + TypeScript + SCSS port of the v43 Orpita Community home page.
Static export (`output: 'export'`, `trailingSlash: true`) so it runs on Firebase Hosting with no server.

## Commands

```
npm install
npm run dev         # http://localhost:3000
npm run build       # writes the static site to out/
npm run typecheck
npm test            # builds nothing; serves out/ and runs the browser tests (run build first)
npm run test:visual # pixel compare with the v43 static page (set V43_DIR to its preview-site folder)
```

## Structure

```
app/           routes: layout (metadata, JSON-LD, noindex), home, games, news
components/    home/ (one file per home section; Games, Timeline, WorkCycle, Hero* are client components),
               page/ (game, article and Games overview pages), shared/ (nav, footer, arrows, scroll progress)
content/       game and article data (JSON + types)
data/          home page data: games facts, story, phases, roles
i18n/          English and Arabic text
lib/           wave and mascot Three.js scenes (with cleanup), hero word animation, timeline popovers
styles/        SCSS partials: base/, home/ and pages/ (one folder per page type); globals.scss sets the cascade order
public/        fonts, images, game-metrics.json, og image, robots.txt
tests/         browser tests and the v43 pixel comparison
```

Each of app, components, content, data, i18n, lib, scripts, styles and tests has its own README with the structure and how to add things (a game, an article, a style, a block type).

## Notes

- Game cards, the first game dossier, the timeline and news cards are in the exported HTML, not built by script in the browser.
- The preview is `noindex` (meta and, on Firebase, an HTTP header). Remove both before launch.
- Set `NEXT_PUBLIC_ASSET_ORIGIN` at build time to the origin that serves `/og-community.webp`.
- Numbers and ratings are carried over from v43 unchanged. `public/game-metrics.json` is the last-good metrics file.

## Identity layer

`styles/identity/` (16 SCSS partials, loaded last in `styles/globals.scss`) and `public/identity/` (`boot.js`, `home.js`, `site.js`) carry the identity work: theme, shared navigation with grouped menu, shared footer, card hover rules, WebGL tab art with a static fallback. `app/[locale]/layout.tsx` loads `boot.js`, which picks `home.js` (/en/ and /ar/) or `site.js` (other /en pages). Known gap: the `/en/join/` page of the deployed preview is not in this source.
