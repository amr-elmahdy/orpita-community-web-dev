# Quality baseline

The numbers below are written by `node scripts/docs-quality.mjs` from `styles/css-budget.json`, the same
file `npm run audit:css -- --check` compares against in CI. Editing them by hand does nothing: the next
run rewrites the block, and `--check` fails when the two disagree.

## Current numbers

<!-- generated:quality -->

| Metric | Value | Budget |
| --- | --- | --- |
| Files | 174 | 170 |
| Lines | 15,334 | 15,128 |
| Rules | 2,436 | 2,392 |
| `!important` | 3 | 0 |
| Hex colours | 147 | 153 |
| Distinct hex | 136 | 147 |
| `rgba()` | 53 | 32 |
| Token references | 680 | 652 |
| Distinct font sizes | 60 | 62 |
| Font sizes in px | 299 | 297 |
| Distinct radii | 19 | 18 |
| Distinct z-index | 18 | 18 |
| Distinct breakpoints | 12 | 11 |
| Raw `@media` | 52 | 40 |
| Mixin media | 278 | 278 |
| Id hacks | 0 | 0 |
| `:has()` selectors | 0 | 0 |
| Duplicate selectors | 14 | 2 |
| Global classes | 571 | 578 |

By layer:

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| `base/` | 10 | 774 | 0 |
| `components/` | 72 | 6,493 | 3 |
| `entry/` | 1 | 121 | 0 |
| `home/` | 21 | 1,031 | 0 |
| `motion.scss/` | 1 | 84 | 0 |
| `pages/` | 56 | 6,659 | 0 |
| `routes/` | 13 | 172 | 0 |

<!-- /generated:quality -->

The `!important` figure counts forced declarations in the built stylesheet, which is what ships. A grep
over `styles/` is a different measurement: it also reads comments and the notes in `styles/BASELINE.md`,
and the build expands mixins, so the two counts differ and neither is wrong. Quote the figure in the block
above, not a grep count.

## What is left, and why it is left

Four things in the refactor plan are open, plus two follow-ups from the structure pass and the merges. None of them is half-finished work; each stops where
continuing changes something a person has to sign off on, or where the cost is not worth the risk.

**The palette.** The audit counts 153 hex literals, 147 of them distinct, plus 32 `rgba()`. Almost
all of the hex now lives in the token file: 144 literals in `styles/base/_colors.scss` and 9 outside
it (the games-card surface stops in `_game-card-surface.scss` and `pages/games/_grid.scss`, and two
`#fff` in the article panel). Naming those 9 means either adding token steps for colours nothing else
uses or choosing a nearer existing colour, which changes what renders. That is the owner's decision.

**The one-off widths.** 40 raw `@media` blocks remain against 288 mixin media over 11 distinct
breakpoints. The raw ones are single-use widths and a few queries that combine hover with a width;
folding them into the scale moves layout at exactly those widths, which needs before/after images at each
one.

**The two-letter class names.** `.gs`, `.gt`, `.nc`, `.mq` and their neighbours are named in the TSX
markup, so renaming them is a component change with the pixel guard as the only safety net. Not started.

**The layering behind the duplicate selectors.** The audit reports 2 duplicate selectors, `h1` and
`h2`, each a type rule and a colour rule in different layers rather than the same rule written twice.
What is left in the cascade is the base/override architecture, where `base/` sets a rule and `home/`
or a folded identity partial overrides part of it later. The identity layer itself folded into
React on 20 December 2026 (`docs/identity-layer.md` records where each behaviour and partial
went, with the built CSS byte-identical across the fold). Flattening that means moving rules between
files while preserving which declaration wins, one guard run each. It is documented rather than
restructured.

**The Join page copy.** `content/join.ts` is 59 lines of copy read by `Faq.tsx`, `JoinPage.tsx` and
`Showcase.tsx`, and it sits outside `i18n/en.ts`, so copy edits land where the translation path never
sees them. That only mattered while a second language was possible, and on 7 December Amr ruled the
site is English only and Arabic is not coming, so the reason to move the copy is gone and the file
stays where it is. Closed, not deferred.

**A dead-rule check.** Closed on 20 December 2026: `scripts/check-dead-css.mjs` runs at the end of
`npm run build`, next to the route and link checks, and standalone as `npm run check:dead-css` against an
existing `out/`. It reads the built stylesheet and fails on any selector naming a class, id or attribute
that neither the built HTML nor a string in the app source or built JS can emit, so runtime states
(motion classes, `classList` toggles, comment markup) count as emittable without being enumerated. It is
conservative on purpose: `:not()` is stripped, selectors using `:is()`/`:where()`/`:has()` are skipped
(36 of 2,121 on the day it landed), and tag-only selectors are not judged. The first run found 35 dead
selectors across 13 classes whose markup is already gone (`nc-copy`, `archive-caption`, `as-card`,
`gm-card-stats`/`-jam`/`-view`, `jn-alt`/`jn-alt-head`, and five `sn-*` seasons classes). Those are
recorded with a reason each in `scripts/dead-css-allow.json` as a baseline that only ratchets down — a
new dead selector fails the build, and so does an allowlist entry that stops describing a dead rule.
The route-level CSS split later the same day deleted all 35 rules and emptied the allowlist, so the
check now fails on any dead selector at all. That split also took per-page CSS from 192KB raw /
36KB gzip on every page to 92–145KB raw / 19–29KB gzip by route: `styles/globals.scss` carries the
shared layers and each route imports its page partials from `styles/routes/`.

**The two stale rules suites.** `tests/firestore-rules.mjs` and `tests/firestore-audit.mjs` could not run
until the emulator dependencies landed, so nobody knew what they said. They run now and they are out of
date: firestore-rules 54 pass and 10 fail, firestore-audit 20 pass and 5 fail, every failure about
comments and likes, which `tests/comment-lifecycle-rules.mjs` covers and passes 138 of 138.
`tests/comment-lifecycle-ui.mjs` loads and then dies on a page selector. They are kept and left
failing rather than quietly deleted. Bringing their expectations up to date, or retiring them, is
Amr's call and not a lane's, so they stay out of CI until he makes it.

Phase 12, removing classes the markup no longer uses, stays closed: the scripted attempt broke the
cascade (join +4.4%, home +1.0%) and was reverted, so it needs a class-by-class pass with the guard
behind it.

**The off-scale spacing literals.** Stylelint warns on 63 declarations whose spacing, radius or
z-index value is not a token step, and `npm run lint` holds the ceiling at that measured 63. The count
had drifted to 92, above the old ceiling of 66, so the gate was red; on 20 December 2026 the 29
declarations whose literal already equalled a token (8px as `$space-2`, 99px as `$radius-pill`, and
their kind) were written as those tokens, which changes no rendered value. The 63 that remain are
real layout numbers the scale has no step for (90px and 116px hero paddings, 48px gaps, a bare
`z-index: 30`), so retokenising them moves pixels and waits for a round with the pixel guard running.

A refactor that lowers a counter lowers the budget in the same commit, so the gate keeps the gain.

**The gRPC advisory with no fix.** `@grpc/grpc-js` 1.9.16 carries GHSA-m9gg-hp2v-232j (high, CWE-295: `getAuthContext`
can accept unauthorized certificates) and GHSA-f596-whhp-79r4 (low, CWE-550). No patched release exists on the 1.9
line; the fix lands in 1.13.6. `firebase` 13.4.0 pins it at `~1.9.0` through `@firebase/firestore` 4.20.0, and an
`overrides` entry would put Firestore outside its declared range, so it stays. What clears it is Firestore shipping
a newer `@grpc/grpc-js` range. It reaches the build as bundled code only: the `node` export condition puts it in the
SSR prerender chunk, it never executes during `next build`, and it is absent from the client bundle.

Installing the emulator suites adds 16 dev-only advisories from firebase-tools' own dependency tree, none of which reaches the site build or anything a visitor loads; the runtime split above is the figure that matters.

The ten advisories `npm audit` reported on the default branch at `ea6b56b`, and what was done about each. Ten
advisories, three packages: `firebase`, `@firebase/firestore` and `@firebase/firestore-compat` carry none of their
own and are flagged only because a dependency is vulnerable. The eight highs are 2 cross-spawn, 1 `@grpc/grpc-js`
and 5 `websocket-driver`.

| Advisory | Package | Severity | Vulnerable range | Where it sits | Pulled in by | Fix |
| --- | --- | --- | --- | --- | --- | --- |
| GHSA-ghv9-86vm-4v8m | cross-spawn 7.0.6 | critical | >=7.0.0 <7.1.0 | dev-only | eslint ^7.0.6 | 7.1.2, this branch |
| GHSA-m6qr-m48x-3xhh | cross-spawn 7.0.6 | high | >=7.0.4 <7.1.0 | dev-only | eslint ^7.0.6 | 7.1.2, this branch |
| GHSA-w3gc-668g-rf8f | cross-spawn 7.0.6 | high | >=7.0.0 <7.1.1 | dev-only | eslint ^7.0.6 | 7.1.2, this branch |
| GHSA-m9gg-hp2v-232j | @grpc/grpc-js 1.9.16 | high | <1.13.6 | runtime tree | firebase 13.4.0 -> @firebase/firestore 4.20.0 `~1.9.0` | refused, nothing on 1.9 |
| GHSA-f596-whhp-79r4 | @grpc/grpc-js 1.9.16 | low | <1.13.6 | runtime tree | same chain | refused, nothing on 1.9 |
| GHSA-7487-9gcw-9w8w | websocket-driver 0.8.0 | high | <0.8.1 | runtime tree | firebase -> @firebase/database-compat -> @firebase/database 1.1.6 -> faye-websocket 0.11.4 `>=0.5.1` | 0.8.3, this branch |
| GHSA-v674-7268-hvqh | websocket-driver 0.8.0 | high | <0.8.1 | runtime tree | same chain | 0.8.3, this branch |
| GHSA-j7r2-xppq-m353 | websocket-driver 0.8.0 | high | <0.8.2 | runtime tree | same chain | 0.8.3, this branch |
| GHSA-mxfr-rg9v-vp3c | websocket-driver 0.8.0 | high | <0.8.3 | runtime tree | same chain | 0.8.3, this branch |
| GHSA-pgmr-8h6h-x8vv | websocket-driver 0.8.0 | high | <0.8.3 | runtime tree | same chain | 0.8.3, this branch |

Nothing in the app imports `firebase/database`, so the websocket-driver chain is in the tree only because the
`firebase` umbrella declares `@firebase/database-compat`. Both bumps stay inside the declared range of the package
that requires them, so neither needs an `overrides` entry; `npm audit` reports 4 packages and 2 advisories after
them, both `@grpc/grpc-js`, and none critical.
