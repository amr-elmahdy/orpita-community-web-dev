# lib/

Code that is not a component: helpers, browser-only scenes and the Firebase layer.

```
lib/
  routes.ts          every page the site builds: PAGES, BUILT_PATHS, SITEMAP_PATHS
  site.ts            site constants (origin, email), page metadata and JSON-LD, pageUrl()
  game-stats.ts      formatting and rank helpers (topPercent, RECORD_LIMIT, size labels)
  jams.ts            the jam each game was made for, with its logo
  timeline.ts        hover/focus/tap preview cards for the home timeline
  hero-word.ts       the animated word in the home hero
  motion.ts          reduced-motion check and the shared hero pause event
  wave/              Three.js wave scene for the hero (config, shaders, createWave)
  mascot/            Three.js voxel mascots for the hero and the work-cycle section
  firebase-app.ts    Firebase app and anonymous sign-in (emulator support)
  app-check.ts       App Check with the reCAPTCHA Enterprise provider (monitoring only)
  comment-name.ts    remembers the visitor's comment display name in localStorage
  comments.ts        comment types and the CommentsApi contract
  comments-firebase.ts   Firestore implementation of CommentsApi
  ratings/           general (non-jam) ratings: types and loading (general.ts), Firestore writes (firebase.ts)
```

## Notes

- The Three.js scenes (`wave/`, `mascot/`) export `create...` functions that return a cleanup function. Always call it when the component unmounts.
- Firebase is configured at build time through `NEXT_PUBLIC_FIREBASE_API_KEY`, `..._AUTH_DOMAIN`, `..._PROJECT_ID`, `..._APP_ID` (and `NEXT_PUBLIC_FIREBASE_EMULATOR` for local work). Without them the site still builds; ratings and comments show an empty state.
- Security rules for the data are in `firestore.rules` at the project root and are published.
- `NEXT_PUBLIC_INDEXABLE=1` lets search engines index the build. Previews stay `noindex`.
- `NEXT_PUBLIC_ASSET_ORIGIN` is the origin that serves `/og-community.webp`, for preview deploys.
