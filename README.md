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

## Docs

| File | What it covers |
| --- | --- |
| `docs/code-structure.md` | How the folders fit together: what each one owns and how a request flows through them. |
| `docs/site-map.md` | The route model, pointing at `lib/routes.ts` for the page list. |
| `docs/code-analysis.md` | Full read of the codebase: structure, naming, duplication, dead code, with the evidence behind each finding. |
| `docs/quality.md` | Where quality stands after the refactor: the audit numbers, what improved, what is still open. |
| `docs/refactor-plan.md` | The refactor that was executed, step by step, and the ones still worth doing. |
| `docs/theme-audit.md` | Theme drift across pages: the measured sizes, colours and spacings before the unification. |

Folder-level notes live next to the code in each `README.md` (`styles/`, `components/`, `app/`, `lib/`, `data/`,
`content/`, `i18n/`, `scripts/`, `tests/`, `identity-src/`).

## Structure

```
app/           routes: layout (metadata, JSON-LD, noindex) and one folder per page; the page list is
               lib/routes.ts
components/    home/ (one file per home section; Games, Timeline, WorkCycle, Hero* are client components),
               page/ (game, article and Games overview pages), shared/ (nav, footer, arrows, scroll progress)
content/       game and article data (JSON + types)
data/          home page data: games facts, story, phases, roles
i18n/          English text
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

`styles/identity/` (13 modules over 33 partial files, loaded last in `styles/globals.scss`) and `public/identity/identity.js` carry the identity work: theme, shared navigation with grouped menu, shared footer, card hover rules, and one plain SVG for the work tabs. `identity.js` is generated: its parts are the 9 TypeScript files listed in `identity-src/identity/manifest.json`, and `app/[locale]/layout.tsx` loads the one file.


## App Check (preview preparation)

- `lib/app-check.ts` initializes `ReCaptchaEnterpriseProvider` before Auth or Firestore, with automatic token refresh.
- Set the public `NEXT_PUBLIC_APPCHECK_SITE_KEY` at build time only after registering its matching secret in Firebase App Check. Static exports require a rebuild. The public Fraud Defense key is configured for the preview; matching Firebase App Check registration is still required. Without a key, initialization is skipped and the current unenforced site continues working.
- Initialization errors do not crash the UI. This is not a bypass: once enforcement is enabled, Firebase rejects missing/invalid tokens. Do not enable enforcement until every legitimate client is registered and metrics are checked. Enforcement and rules releases need separate owner approval.
- Local development only: put the public site key and `NEXT_PUBLIC_APPCHECK_DEBUG=true` in an untracked `.env.local`, then run `npm run dev` on localhost. Register the generated debug token privately in the Firebase console. No token strings go in source, chat or NEXT_PUBLIC variables. Debug mode is disabled in production builds and off localhost; emulator builds skip App Check.
- The English Privacy page covers browser storage, public comments, and reCAPTCHA only when configured. No disclosure is inserted beside comment forms.
- The anonymous Auth account remains the only voting identity. No visitorId, fingerprint library or device registry is used. Clearing storage, incognito, a different browser or device can create a new account. App Check reduces automated abuse; it does not guarantee one human or device per vote.
- Current Firebase guidance recommends reCAPTCHA Enterprise for new projects. This integration now uses its Enterprise provider: https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider


## Comment lifecycle

`NEXT_PUBLIC_COMMENT_LIFECYCLE=true` enables hidden-filtered queries, owner edit/soft-delete, versioned private history, and new document fields. It is ON in the hosted preview after the owner-approved rules release. Own-comment-first and accurate rating errors work without this flag.

Read `docs/comment-lifecycle-rollout.md` before any rules/index/data release. No rules deploy is wired into the preview hosting workflow.

