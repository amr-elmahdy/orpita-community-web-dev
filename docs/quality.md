# Quality baseline

The numbers below are written by `node scripts/docs-quality.mjs` from `styles/css-budget.json`, the same
file `npm run audit:css -- --check` compares against in CI. Editing them by hand does nothing: the next
run rewrites the block, and `--check` fails when the two disagree.

## Current numbers

<!-- generated:quality -->

| Metric | Value | Budget |
| --- | --- | --- |
| Files | 156 | 156 |
| Lines | 14,483 | 14,483 |
| Rules | 2,348 | 2,348 |
| `!important` | 14 | 18 |
| Hex colours | 141 | 141 |
| Distinct hex | 141 | 141 |
| `rgba()` | 3 | 3 |
| Token references | 695 | 695 |
| Distinct font sizes | 55 | 55 |
| Font sizes in px | 298 | 298 |
| Distinct radii | 16 | 16 |
| Distinct z-index | 18 | 18 |
| Distinct breakpoints | 12 | 10 |
| Raw `@media` | 35 | 35 |
| Mixin media | 284 | 289 |
| Id hacks | 0 | 0 |
| `:has()` selectors | 0 | 0 |
| Duplicate selectors | 3 | 3 |
| Global classes | 552 | 552 |

By layer:

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| `base/` | 10 | 743 | 0 |
| `components/` | 59 | 6,130 | 9 |
| `entry/` | 1 | 132 | 0 |
| `home/` | 21 | 1,051 | 0 |
| `identity/` | 11 | 292 | 0 |
| `motion.scss/` | 1 | 41 | 5 |
| `pages/` | 53 | 6,094 | 0 |

<!-- /generated:quality -->

The `!important` figure counts forced declarations in the built stylesheet, which is what ships. A grep
over `styles/` is a different measurement: it also reads comments and the notes in `styles/BASELINE.md`,
and the build expands mixins, so the two counts differ and neither is wrong. Quote the figure in the block
above, not a grep count.

## What is left, and why it is left

Four things in the refactor plan are open, plus two follow-ups from the structure pass and the merges. None of them is half-finished work; each stops where
continuing changes something a person has to sign off on, or where the cost is not worth the risk.

**The palette.** 141 hex literals, all 141 distinct, plus 3 `rgba()`. Turning them into a small palette
means choosing a new colour for most of them, so every page changes appearance, and the pixel guard
cannot check it because the change is the point. That is the owner's decision.

**The one-off widths.** 32 raw `@media` blocks remain against 309 mixin media over 10 distinct
breakpoints. The raw ones are single-use widths and a few queries that combine hover with a width;
folding them into the scale moves layout at exactly those widths, which needs before/after images at each
one.

**The two-letter class names.** `.gs`, `.gt`, `.nc`, `.mq` and their neighbours are named in the TSX
markup, so renaming them is a component change with the pixel guard as the only safety net. Not started.

**The layering behind the duplicate selectors.** The audit reports 0 duplicate selectors after the
2026-12-06 parser fix; what is left in the cascade is the base/override architecture, where `base/` sets
a rule and `home/` or `identity/` overrides part of it later. Flattening that means moving rules between
files while preserving which declaration wins, one guard run each. It is documented rather than
restructured.

**The Join page copy.** `data/join.ts` is the only file in `data/` that is nothing but copy: 91 lines,
41 fields, five committees and eight FAQs. `CommitteeBoard.tsx` and `Faq.tsx` read it, and it sits
outside `i18n/en.ts`, so copy edits land where the translation path never sees them. Moving it means
touching exactly `i18n/en.ts`, those two components and deleting `data/join.ts`, which is four
boundary crossings and a deletion for a change with no behaviour in it. That only mattered while a
second language was possible, and on 7 December Amr ruled the site is English only and Arabic is not
coming, so the reason to move the copy is gone and the file stays where it is. Closed, not deferred. The five files moved to `content/` on 7 December, and the empty `data/` folder was deleted in batch 5.

**A dead-rule check.** The dead sweep was measured by hand: a one-off probe asked, for each selector,
whether any page or script can emit it, and nothing in the repo runs that probe now. `scripts/css-audit.mjs`
counts files, lines, rules and tokens but never asks whether a rule can match, and
`scripts/keyframes-audit.mjs`, deleted in batch 5, only covered keyframes. So the next sweep starts from scratch, and a rule
brought back by a later refactor would not be caught. A check would need to build the site, collect every
class, id and attribute the HTML and the scripts can emit, and report the selectors in the built stylesheet
that cannot match any of them, with an allowlist for the ones that exist for a state the markup only
reaches at runtime.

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
