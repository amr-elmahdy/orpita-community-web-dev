# Identity scripts

The three scripts the site loads from `public/identity/` are built from the parts in this folder.

| Bundle | Loaded on | Parts |
| --- | --- | --- |
| `home.js` | `/en/` and `/ar/` | `home/manifest.json` |
| `site.js` | every other `/en/` page | `site/manifest.json` |
| `uc.js` | `/en/under-construction/` | `uc/manifest.json` |

`public/identity/boot.js` picks the bundle from the address and loads it.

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

## Shared parts

- `shared/footer-builder.ts` builds the footer and puts it on `window.__orpBuildFoot`. It also
  renders the social icons the navigation reuses.
- `shared/nav-builder.ts` builds the desktop dropdowns, the phone button and sheet, and the
  scroll-spy dot, and puts it on `window.__orpBuildNavCore`. The two thin wrappers
  (`shared/nav-menu.ts` for home and under-construction, `site/nav-menu-inner-pages.ts` for inner
  pages) only pass their options.
- `shared/old-domain-links.ts` keeps links to the old domain on this site where the page exists.

`globals.d.ts` declares what the parts put on `window`, so the type checker sees the contract.

## Things to know

- The parts run before and after React hydrates. Several of them wait for a `__reactFiber` key on the
  element they are about to change, so they never fight the renderer.
- `home/13-vendor-ogl-and-tab-art.js` is the vendored OGL WebGL library plus Orpita's tab-art
  shaders. It stays plain JavaScript and is not edited by hand.
- The parts are intentionally not linted as application code; `public/identity/` is generated and
  ignored by ESLint.
