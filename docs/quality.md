# Quality baseline

The numbers below are written by `node scripts/docs-quality.mjs` from `styles/css-budget.json`, the same
file `npm run audit:css -- --check` compares against in CI. Editing them by hand does nothing: the next
run rewrites the block, and `--check` fails when the two disagree.

## Current numbers

<!-- generated:quality -->

| Metric | Value | Budget |
| --- | --- | --- |
| Files | 177 | 177 |
| Lines | 14,246 | 14,246 |
| Rules | 2,352 | 2,352 |
| `!important` | 19 | 19 |
| Hex colours | 141 | 141 |
| Distinct hex | 141 | 141 |
| `rgba()` | 3 | 3 |
| Token references | 687 | 687 |
| Distinct font sizes | 54 | 54 |
| Font sizes in px | 285 | 285 |
| Distinct radii | 16 | 16 |
| Distinct z-index | 18 | 18 |
| Distinct breakpoints | 10 | 10 |
| Raw `@media` | 32 | 32 |
| Mixin media | 309 | 309 |
| Id hacks | 0 | 0 |
| `:has()` selectors | 0 | 0 |
| Duplicate selectors | 0 | 0 |
| Global classes | 525 | 525 |

By layer:

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| `base/` | 10 | 843 | 2 |
| `components/` | 58 | 5,125 | 11 |
| `entry/` | 1 | 137 | 0 |
| `home/` | 26 | 1,163 | 2 |
| `identity/` | 31 | 1,001 | 0 |
| `pages/` | 51 | 5,977 | 4 |

<!-- /generated:quality -->

`!important` reads 19 because the budget counts forced declarations in the built stylesheet. The source
carries 22 `!important` tokens across 12 files; two of those hits are inside comments, and mixins are not
expanded in that count. 19 is the figure to quote.

## What is left, and why it is left

Four things in `docs/refactor-plan.md` are open. None of them is half-finished work; each stops where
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

Phase 12, removing classes the markup no longer uses, stays closed: the scripted attempt broke the
cascade (join +4.4%, home +1.0%) and was reverted, so it needs a class-by-class pass with the guard
behind it.

A refactor that lowers a counter lowers the budget in the same commit, so the gate keeps the gain.
