# Styles baseline (phase 0 of the refactor)

Measured on `main` on 4 December 2026, before any restructuring. Every later phase is
compared against this file, and `styles/css-budget.json` holds the same numbers as a gate.

```
npm run audit:css          # print the table
npm run audit:css -- --json  # machine-readable
npm run audit:css -- --check # fail when a number is worse than css-budget.json
```

Lower a budget value in the same PR that improves it. Never raise one without saying why in
the PR body.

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

The identity layer loads last in `globals.scss`, so it wins every tie without needing that
many overrides; most of its `!important` are there to beat the layer before it.

## Visual baseline

The styles have no pixel tests that run here (`npm run test:visual` needs the v43 build in
`V43_DIR`). Until one exists, the visual reference is the deployed preview of `main`:
https://orpita-community-preview.web.app/en/ and /ar/. Capture it before touching a file.

## Order of work

1. Baseline and the budget gate (this PR).
2. Tokens: type scale, spacing, radii, z-index layers, colour names.
3. One Button component instead of 27 `.btn` definitions.
4. Take the identity layer apart, file by file.
5. Merge the round-by-round partials and rename them for what they style.
6. Scope styles per component.
7. stylelint in CI so none of it comes back.
