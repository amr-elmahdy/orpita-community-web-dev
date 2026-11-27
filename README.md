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
app/           layout (metadata, JSON-LD, noindex) and the home page
components/    home/ (one file per home section; Games, Timeline, WorkCycle, Hero* are client components),
               page/ (game, article and Games overview pages), shared/ (nav, footer, arrows, scroll progress)
data/          games, timeline, ticker, phases, roles (rendered into the HTML at build time)
lib/           wave and mascot Three.js scenes (with cleanup), hero word animation, timeline popovers
styles/        SCSS partials, ordered as the original cascade; styles/pages/ holds the inner-page sections
public/        fonts, images, game-metrics.json, og image, robots.txt
tests/         browser tests and the v43 pixel comparison
```

## Notes

- Game cards, the first game dossier, the timeline and news cards are in the exported HTML, not built by script in the browser.
- The preview is `noindex` (meta and, on Firebase, an HTTP header). Remove both before launch.
- Set `NEXT_PUBLIC_ASSET_ORIGIN` at build time to the origin that serves `/og-community.webp`.
- Numbers and ratings are carried over from v43 unchanged. `public/game-metrics.json` is the last-good metrics file.
