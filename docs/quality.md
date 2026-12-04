# Quality baseline

Numbers measured on this branch (main at `27bc889` plus the theme work) with
`node scripts/css-audit.mjs`, on a real clone. The same command runs in CI
(`npm run audit:css -- --check`) and compares against `styles/css-budget.json`.

## Current numbers

| Metric | Value | Budget |
| --- | --- | --- |
| Files | 59 | 59 |
| Lines | 15,210 | 15,210 |
| Rules | 2,822 | 2,822 |
| `!important` | 657 | 657 |
| Hex colours | 446 | 446 |
| Distinct hex | 360 | 360 |
| `rgba()` | 194 | 194 |
| Token references | 740 | 740 |
| Distinct font sizes | 65 | 65 |
| Font sizes in px | 353 | 353 |
| Distinct radii | 22 | 22 |
| Distinct z-index | 21 | 21 |
| Distinct breakpoints | 15 | 15 |
| Raw `@media` | 98 | 98 |
| Mixin media | 33 | 33 |
| Id hacks | 20 | 20 |
| `:has()` selectors | 0 | 0 |
| Duplicate selectors | 149 | 149 |
| Global classes | 622 | 622 |

Two counters moved up, both on purpose and both expected:

- **Token references 647 -> 740.** The theme work replaced about 106 literal border colours with `var(--line)` and
  the card surface with one shared fill. Every one of those is a token reference where a literal used to be, so the
  count rises while the literal counts (hex 766 -> 672, distinct hex 397 -> 360, rgba 202 -> 194) fall. The budget
  for this counter moved with that change, from 647 to 740.
- **Lines 15,159 -> 15,167.** Eight lines of net growth for the whole theme pass: new tokens, the focus and hit-area
  rules, and the 404 chrome. The budget moved from 15,159 to 15,167.

Every other counter is at or below its budget, and most fell: files 74 -> 58, rules 2,829 -> 2,822,
`!important` 671 -> 657, distinct font sizes 76 -> 65, id hacks 29 -> 20, `:has()` selectors 463 -> 446,
duplicate selectors 208 -> 150.

The `:has()` count is now zero: the 445-selector `body:has(.hero9, nav)` gate became `body[data-ui="identity"]`,
set once on `<body>` in the locale layout, with the same specificity, so no rule changed winner.

By layer:

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| `base/` | 6 | 792 | 21 |
| `entry` | 1 | 58 | 0 |
| `home/` | 9 | 4,571 | 118 |
| `identity/` | 16 | 3,022 | 474 |
| `pages/` | 26 | 6,724 | 44 |

The budget now sits on the real numbers: every counter is pinned to what the tree measures, so any new
rule, colour, selector or media query has to be paid for by removing one. That is phase 13 of
`docs/refactor-plan.md` in place. The two counters that the theme pass pushed up (token references 647 -> 740
and lines 15,159 -> 15,167) moved with it, and everything else ratcheted down to the improved numbers:
files 74 -> 58, `!important` 671 -> 657, hex 768 -> 672, distinct hex 397 -> 360, `rgba()` 211 -> 194,
distinct font sizes 76 -> 65, id hacks 29 -> 20, `:has()` 463 -> 0, duplicate selectors 208 -> 149.

A refactor that lowers a counter lowers the budget in the same commit, so the gate keeps the gain.

The colour layer is the first step of phase 7: `styles/base/_colors.scss` names white, black and the 32-step
white alpha ramp, and 226 literals across the tree now reference those names. The built stylesheet is
byte-identical to the build before the change, so no pixel moved; `hex` fell from 672 to 446 and the
remaining distinct colours (360) are the next increment.

## Before and after the refactor

Both columns measured with the same `scripts/css-audit.mjs`: the left on `main` at `296169cc`, before any
of the refactor phases; the right on this branch.

| Metric | Before | After |
| --- | --- | --- |
| SCSS files | 74 | 59 |
| Lines | 15,159 | 15,210 |
| Rules | 2,829 | 2,822 |
| `!important` | 671 | 657 |
| Hard-coded hex | 768 | 446 |
| Distinct hex | 397 | 360 |
| `rgba()` | 211 | 194 |
| `var(--…)` uses | 647 | 740 |
| Distinct font sizes | 76 | 65 |
| Font sizes in px | 354 | 353 |
| Distinct radii | 22 | 22 |
| Distinct z-index | 21 | 21 |
| Distinct breakpoints | 15 | 15 |
| Raw `@media` | 98 | 98 |
| Mixin media | 33 | 33 |
| `:is(#zz…)` id hacks | 29 | 20 |
| `body:has(…)` selectors | 463 | 0 |
| Duplicate selectors | 208 | 149 |
| Global classes | 624 | 622 |

What the movement means:

- **`:has()` 463 -> 0.** The identity layer no longer depends on `body:has(.hero9, nav)`. Every route renders
  `<nav>`, so the gate was only ever supplying specificity; `<body data-ui="identity">` now supplies the same
  specificity from an attribute.
- **Files 74 -> 59.** The eight hero partials, five story partials and five work-cycle partials became one
  file each, and six more merged pairs went the same way.
- **`!important` 671 -> 657, duplicate selectors 208 -> 149, rules 2,829 -> 2,822.** Dead overrides and
  repeated definitions, removed with the pixel guard on every step.
- **Hex 768 -> 446, `rgba()` 211 -> 194, `var(--…)` 647 -> 740.** Literal colours became token references:
  106 borders moved to `var(--line)`, the card surface became one fill, and white, black and the 32-step
  white alpha ramp now live in `styles/base/_colors.scss`.
- **Lines 15,159 -> 15,210.** Up 51 for the whole refactor: the colour token file and the shared tokens cost
  more lines than the merges saved, and every line that went in is a token definition rather than a copy.

Still open, and measured rather than guessed: the 20 remaining `:is(#zz, main)` id hacks (they need a cascade
restructure, not a rename: removing them moves the home page by 8%), the 360 distinct colours still written as
literals outside the token file, and the 98 raw `@media` blocks that phase 8 converts to the three-step
breakpoint mixins.
