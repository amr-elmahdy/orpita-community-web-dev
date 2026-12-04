# Quality baseline

Numbers measured on this branch (main at `27bc889` plus the theme work) with
`node scripts/css-audit.mjs`, on a real clone. The same command runs in CI
(`npm run audit:css -- --check`) and compares against `styles/css-budget.json`.

## Current numbers

| Metric | Value | Budget |
| --- | --- | --- |
| Files | 58 | 74 |
| Lines | 15,167 | 15,167 |
| Rules | 2,822 | 2,829 |
| `!important` | 657 | 671 |
| Hex colours | 672 | 768 |
| Distinct hex | 360 | 397 |
| `rgba()` | 194 | 211 |
| Token references | 740 | 740 |
| Distinct font sizes | 65 | 76 |
| Font sizes in px | 353 | 354 |
| Distinct radii | 22 | 22 |
| Distinct z-index | 21 | 21 |
| Distinct breakpoints | 15 | 15 |
| Raw `@media` | 98 | 98 |
| Mixin media | 33 | 33 |
| Id hacks | 20 | 29 |
| `:has()` selectors | 0 | 0 |
| Duplicate selectors | 150 | 208 |
| Global classes | 623 | 624 |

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

The budget sits above the real numbers on every counter except the two pinned above, so today nothing pushes
a number down. Tightening the rest of the budget to the measured values is phase 13 of `docs/refactor-plan.md`,
and every refactor step tightens it
again in its own commit.

## The rules a change has to keep

1. **No new `!important`**, except in `styles/base/_accessibility.scss` and reduced-motion blocks.
2. **No new hex colour.** Colours come from tokens.
3. **No new id selector**, and no `#zz` style specificity hacks.
4. **No new raw `@media`.** Widths come from the breakpoint mixins.
5. **No selector deeper than four compound levels.**
6. **One file per component or page area, under 600 lines.**
7. **The pixel guard decides.** A change that moves a page without an approved reason is a bug.

## How to check a change

```bash
npm run audit:css -- --check     # the numbers above
npm run lint && npm run typecheck
npm run build
node tests/static-server.mjs out 4100 &
node tests/visual-regression.mjs --base http://localhost:4100
```

The visual regression compares home, the components gallery and join at 320, 390 and 1280 against
committed baselines, and fails above a 0.2% pixel difference. Join sits at 0.10 to 0.15% on an
unchanged build; that is its noise floor. For a change that touches shared styles, also sweep the 14
routes in both languages at 390 and 1280 and probe the hover states of the 28 buttons.

## Known weaknesses

- 446 `:has()` selectors, two gates, no page attribute to scope by.
- 130 cross-file selector collisions on short class names (`.info`, `.gt`, `.gs`, `.gside`).
- 46 files that define the same selector more than once internally.
- Colour tokens cover the dividers and the card surface now, but 360 distinct hex values remain in component-level rules.
- 20 id hacks, worst selector eight levels deep.
- Home declares 53 font sizes against 14 to 22 on every other page.
