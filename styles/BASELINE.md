# Styles baseline (phase 0 of the refactor)

> This is a snapshot of the tree at `2d322c6`, kept as a dated record. The live figures are the ones the checks enforce today: `npm run audit:css --check` against `styles/css-budget.json`, and `npm run docs-quality --check`.

Two tables live here. The first is the phase-0 record, measured on `main` on 4 December 2026
before any restructuring; it is kept as history. The second is the current shape of `styles/`,
measured on `main` at `2d322c6` (5 December 2026) after the identity cleanup merged. Every
later phase is compared against the current table, and `styles/css-budget.json` holds the same
numbers as a gate.

```
npm run audit:css          # print the table
npm run audit:css -- --json  # machine-readable
npm run audit:css -- --check # fail when a number is worse than css-budget.json
```

Lower a budget value in the same PR that improves it. Never raise one without saying why in
the PR body.

`lines` and `rules` carry 1% headroom over the measured shape (14,332 lines and 2,620 rules are
budgeted at 14,475 and 2,646) so ordinary work does not trip the gate; `!important` and every
other count are exact, so any new `!important` fails CI on the commit that adds it.

## stylelint

`stylelint.config.mjs` holds one rule against new free numbers in the properties that already
have a token scale: `z-index` (`$z-*`), `border-radius` (`$radius-*`), and `padding`, `margin`
and `gap` (`$space-*`). A declaration passes when it reads a token, a custom property or a
length function, or when it is a structural keyword. `npm run lint` runs it after eslint, and
CI runs `npm run lint`.

The rule reports at `warning`, never `error`, so the 139 literals that are still in the tree do
not fail CI. The ratchet to `error` happens per file as those literals are tokenised; until
then the warnings are the list of what is left.

## Current shape (main, 2d322c6)

| Metric | Now |
| --- | --- |
| SCSS files | 55 |
| Lines | 14,332 |
| `!important` | 566 |
| Rules (`{`) | 2,620 |
| Hard-coded hex colours | 222 (211 distinct) |
| `rgba()` values | 3 |
| `var(--…)` uses | 728 |
| Distinct font sizes | 65 (336 written as literal px) |
| Distinct border radii | 22 |
| Distinct z-index values | 21 |
| Distinct breakpoints | 10 |
| Raw `@media` blocks | 29 |
| `tokens.*` mixin uses | 156 |
| `:is(#zz…)` specificity hacks | 0 |
| `body:has(…)` selectors | 0 |
| Selectors defined in more than one file | 130 |
| Global class names | 568 |

By layer:

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| base | 7 | 1,127 | 23 |
| entry | 1 | 54 | 0 |
| home | 8 | 4,229 | 98 |
| identity | 13 | 2,578 | 419 |
| pages | 26 | 6,341 | 26 |

The identity layer still loads last in `globals.scss`, so it wins every tie without needing
that many overrides; most of its `!important` are there to beat the layer before it. 419 of the
566 remaining `!important` sit in `styles/identity/`, so that layer, not the others, is what
holds the number up.

The budget gate is only as useful as the number it holds: the earlier budget still carried
59 files, 15,344 lines and 629 `!important`, which was 63 `!important` looser than the code. It
now holds the measured values, so any new `!important` fails CI.

## Phase 0 record (main, 4 December 2026, before restructuring)

| Metric | Baseline |
| --- | --- |
| SCSS files | 73 |
| Lines | 15,041 |
| `!important` | 671 |
| Hard-coded hex colours | 769 (397 distinct) |
| `rgba()` values | 211 |
| `var(--…)` uses | 647 |
| Distinct font sizes | 127 (354 written as literal px) |
| Distinct border radii | 46 |
| Distinct z-index values | 21 |
| Distinct breakpoints | 15 |
| Raw `@media` blocks | 98 |
| `tokens.*` mixin uses | 33 |
| `:is(#zz…)` specificity hacks | 29 |
| `body:has(…)` selectors | 463 |
| Selectors defined in more than one file | 208 |
| Global class names | 622 |

By layer:

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| base | 5 | 727 | 21 |
| home | 25 | 4,554 | 118 |
| pages | 26 | 6,661 | 44 |
| identity | 16 | 3,026 | 488 |

## Phase 2: tokens (PR #7)

`styles/base/_tokens.scss` now holds the type scale (11 steps, 11px to 85px), the spacing
scale (10 steps, 4px to 72px), radii (6 steps), z-index layers (7 names) and colour names
that point at the existing custom properties. Every file that uses a token imports the
partial with `@use ".../base/tokens" as *;`.

509 literal declarations were replaced with a token in this pass: 171 `font-size`, 128 `gap`,
74 `border-radius`, 44 `z-index` and 92 spacing values. Only values that already equal a
token were replaced, so the compiled stylesheet is unchanged apart from one
`#ffffff14` becoming `var(--line)`, the same colour.

The audit now resolves token values before counting, so a tokenised declaration is measured
as the size it resolves to and `!important` no longer counts as a separate value.

| Metric | Baseline | After phase 2 |
| --- | --- | --- |
| Lines | 15,041 | 14,962 |
| `!important` | 671 | 667 |
| Hard-coded hex colours | 769 (397 distinct) | 755 (395 distinct) |
| Distinct font sizes | 127 | 108 |
| Distinct border radii | 46 | 40 |
| Distinct z-index values | 21 | 21 |
| Distinct breakpoints | 15 | 13 |

The counts that stay flat are the ones the next phases move: `z-index` and breakpoints are
already using scale values, so their distinct counts fall when the remaining odd values are
folded in, and `!important` falls with the identity layer in phase 4.

## Visual baseline

The styles have no pixel tests that run here (`npm run test:visual` needs the v43 build in
`V43_DIR`). Until one exists, the visual reference is the deployed preview of `main`:
https://orpita-community-preview.web.app/en/. Capture it before touching a file.

## Order of work

1. Baseline and the budget gate (this PR).
2. Tokens: type scale, spacing, radii, z-index layers, colour names.
3. One Button component instead of 27 `.btn` definitions.
4. Take the identity layer apart, file by file.
5. Merge the round-by-round partials and rename them for what they style.
6. Scope styles per component.
7. stylelint in CI so none of it comes back.
