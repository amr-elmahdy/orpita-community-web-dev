# Identity scripts

One script, `public/identity/identity.js`, is loaded on every English page from the layout. It is
built from the parts in this folder.

| Bundle | Loaded on | Parts |
| --- | --- | --- |
| `identity.js` | every `/en/` page | `identity/manifest.json` |

The footer and the navigation are not built here at all. `components/shared/Footer.tsx` and
`components/shared/Nav.tsx` render them, so their markup and every link are in the page before a
script runs. Only what needs the browser is a client component: the phone sheet
(`components/shared/NavBehaviour.tsx`), the Discord block (`components/shared/DiscordWidget.tsx`) and
the back-to-top link (`components/shared/BackToTop.tsx`). The addresses they use live in
`lib/site.ts`.

Every part runs on every page and does nothing where its elements are absent, so the bundle can
stay one file.

## How the bundle is built

`scripts/build-identity.mjs` reads the manifest, strips the types from each TypeScript part, and
joins the results into one file in the listed order. The parts are written as plain scripts, not
modules: each one is an IIFE, and a later part can use what an earlier part defined, because they
share one scope in the joined file. That is why order matters in the manifest.

The output is generated, so it is not in git: `npm run build` makes it before `next build`.

```bash
npm run build                             # generate identity.js, then build the site
npm run identity                          # regenerate identity.js only
node scripts/build-identity.mjs --check   # fail if the served file is out of date
npx tsc -p identity-src                   # type-check the parts (strict)
```

## Things to know

- The parts no longer wait for React to hydrate: the markup they used to add is React's now. Each
  part still does nothing where its elements are absent, which is why one bundle can serve every page.
- `scripts/build-identity.mjs` fails when a `.ts` part in `identity-src/` is not listed in the
  manifest, so a new part cannot be left out by accident.
- The parts are intentionally not linted as application code; `public/identity/` is generated and
  ignored by ESLint.
