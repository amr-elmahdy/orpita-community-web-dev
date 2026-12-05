# Identity scripts

The two scripts the site loads from `public/identity/` are built from the parts in this folder.

| Bundle | Loaded on | Parts |
| --- | --- | --- |
| `home.js` | `/en/` | `home/manifest.json` |
| `site.js` | every other `/en/` page | `site/manifest.json` |

`public/identity/boot.js` picks the bundle from the address and loads it.

The footer and the navigation are not built here any more. `components/shared/Footer.tsx` and
`components/shared/Nav.tsx` render them, so their markup and every link are in the page before a
script runs. Only what needs the browser is a client component: the phone sheet
(`components/shared/NavBehaviour.tsx`), the Discord block (`components/shared/DiscordWidget.tsx`) and
the back-to-top link (`components/shared/BackToTop.tsx`). The addresses they use live in
`lib/site.ts`.

## How a bundle is built

`scripts/build-identity.mjs` reads a manifest, strips the types from each TypeScript part, and joins
the results into one file in the listed order. The parts are written as plain scripts, not modules:
each one is an IIFE, and a later part can use what an earlier part defined, because they share one
scope in the joined file. That is why order matters in a manifest.

```bash
npm run identity                          # rebuild the served files
node scripts/build-identity.mjs --check   # fail if a served file is out of date
npx tsc -p identity-src                   # type-check the parts (strict)
```

## Things to know

- The parts run after React hydrates. Where a part changes an element React renders, it waits for a
  `__reactFiber` key on that element first, so it never fights the renderer.
- The parts are intentionally not linted as application code; `public/identity/` is generated and
  ignored by ESLint.
