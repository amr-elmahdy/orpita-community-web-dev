# Quality baseline

Numbers measured on this branch (main at `27bc889` plus the theme work) with
`node scripts/css-audit.mjs`, on a real clone. The same command runs in CI
(`npm run audit:css -- --check`) and compares against `styles/css-budget.json`.

## Current numbers

| Metric | Value | Budget |
| --- | --- | --- |
| Files | 59 | 59 |
| Lines | 15,165 | 15,165 |
| Rules | 2,810 | 2,810 |
| `!important` | 652 | 652 |
| Hex colours | 401 | 401 |
| Distinct hex | 358 | 358 |
| `rgba()` | 164 | 164 |
| Token references | 734 | 734 |
| Distinct font sizes | 65 | 65 |
| Font sizes in px | 343 | 343 |
| Distinct radii | 22 | 22 |
| Distinct z-index | 21 | 21 |
| Distinct breakpoints | 12 | 12 |
| Raw `@media` | 30 | 30 |
| Mixin media | 162 | 162 |
| Id hacks | 0 | 0 |
| `:has()` selectors | 0 | 0 |
| Duplicate selectors | 145 | 145 |
| Global classes | 622 | 622 |

Two counters moved up, both on purpose and both expected:

- **Token references 647 -> 740.** The theme work replaced about 106 literal border colours with `var(--line)` and
  the card surface with one shared fill. Every one of those is a token reference where a literal used to be, so the
  count rises while the literal counts (hex 766 -> 672, distinct hex 397 -> 360, rgba 202 -> 194) fall. The budget
  for this counter moved with that change, from 647 to 740.
- **Lines 15,159 -> 15,167.** Eight lines of net growth for the whole theme pass: new tokens, the focus and hit-area
  rules, and the 404 chrome. The budget moved from 15,159 to 15,167.

Every other counter is at or below its budget, and most fell: files 74 -> 58, rules 2,829 -> 2,822,
`!important` 671 -> 657, distinct font sizes 76 -> 65, `:has()` selectors 463 -> 446,
duplicate selectors 208 -> 147.

The `:has()` count is now zero: the 445-selector `body:has(.hero9, nav)` gate became `body[data-ui="identity"]`,
set once on `<body>` in the locale layout, with the same specificity, so no rule changed winner.

63 declarations that were the same property and value re-declared later for the same selector, and two
identical rule blocks in the footer, are gone. Nothing was reordered and no rule changed winner: only the
declarations that could never take effect were removed. Pixel guard 0.000% on home and components, worst
0.153% on join (noise floor). Lines 15,248 -> 15,165, rules 2,830 -> 2,810, `!important` 657 -> 652,
token references 740 -> 734, font sizes in px 353 -> 343, duplicate selectors 147 -> 145.

33 literals that were exactly equal to a token that already existed (`rgba(255, 255, 255, 0.035)` for
`$c-white-09`, `#c9b8ff` for `$c-accent`, and 31 more) now reference the token. The colour multiset in
the built stylesheet is unchanged, so no pixel moved: hex 403 -> 401, distinct hex 360 -> 358,
`rgba()` 194 -> 164.

What is left in phase 7 is not a rename. The tree holds 446 distinct colour literals in 550 uses, and
only 33 of those uses match a token that already exists; the other 517 are bespoke. Turning them into a
palette means choosing a new colour for most of them, which changes what every page looks like and
cannot be checked by the pixel guard, because the change is the point. That needs the site owner's eye
on before/after per page, so it is written up rather than done.

The breakpoint scale is partly in: 76 raw `@media` blocks became the existing mixins
(`below-tablet`, `desktop-up`, `tablet-up`, `below-desktop`, `reduced-motion`) plus four new ones for
pointer capability (`hover`, `hover-pointer`, `motion-ok`, `hover-motion`), in 38 files. The built
stylesheet is byte-identical to the build before it, so no pixel moved. `raw media` 98 -> 30,
`mixin media` 33 -> 162, distinct breakpoints 15 -> 12. The 20 blocks left are the one-off widths
(520, 560, 640, 700, 860, 1000, 1024, 1100, 1600) and three bespoke hover-plus-width queries; folding
those into the scale moves real layout, so it is a separate change with its own before/after images.

The id hacks are gone too, 29 -> 0. `#zz` and `#zy` were ids that existed only in selectors, written in to
lift a rule above a competitor. Most of them were only there to beat the `:has()` gate, and went with it;
the rest were checked one file at a time against the pixel guard, and the two that really were winning a
conflict were fixed at the competing rule instead of by keeping the boost. That is phase 6 of
`docs/refactor-plan.md`, and the detail is in `docs/code-analysis.md`.

By layer:

| Layer | Files | Lines | `!important` |
| --- | --- | --- | --- |
| `base/` | 7 | 869 | 21 |
| `entry` | 1 | 58 | 0 |
| `home/` | 9 | 4,527 | 116 |
| `identity/` | 16 | 3,008 | 471 |
| `pages/` | 26 | 6,703 | 44 |

The budget now sits on the real numbers: every counter is pinned to what the tree measures, so any new
rule, colour, selector or media query has to be paid for by removing one. That is phase 13 of
`docs/refactor-plan.md` in place. The two counters that the theme pass pushed up (token references 647 -> 740
and lines 15,159 -> 15,167) moved with it, and everything else ratcheted down to the improved numbers:
files 74 -> 58, `!important` 671 -> 657, hex 768 -> 672, distinct hex 397 -> 360, `rgba()` 211 -> 194,
distinct font sizes 76 -> 65, id hacks 29 -> 0, `:has()` 463 -> 0, duplicate selectors 208 -> 145.

A refactor that lowers a counter lowers the budget in the same commit, so the gate keeps the gain.

The colour layer is the first step of phase 7: `styles/base/_colors.scss` names white, black and the 32-step
white alpha ramp, and 226 literals across the tree now reference those names. The built stylesheet is
byte-identical to the build before the change, so no pixel moved; `hex` fell from 672 to 446 and the
remaining distinct colours (360) are the next increment. The accent and ink family followed (`$c-accent`,
`$c-accent-mid`, `$c-accent-deep`, `$c-ink-pale`, `$c-ink-mute`, `$c-mute`, `$c-violet-deep`, `$c-ink-deep` and
the three black alpha steps), another 56 literals, again byte-identical output.

## What is left, and why it is left

Four things in `docs/refactor-plan.md` are open. None of them is unfinished work in the sense of "half
done"; each one stops at a boundary where continuing changes something a person has to sign off on, or
where the cost is not worth the risk.

**The palette.** 446 distinct colour literals in 550 uses, of which 33 matched a token that already
existed and now use it. The other 517 are bespoke colours that appear once or twice each. Turning them
into a small palette means choosing a new colour for most of them, so every page changes appearance, and
the pixel guard cannot check it because the change is the point. That is the owner's decision, not a
refactor step.

**The one-off widths.** Nine widths outside the scale (520, 560, 640, 700, 860, 1000, 1024, 1100, 1600)
are used once or twice each. Folding them into a three-step scale moves layout at exactly those widths,
which needs before/after images at each one. Left as they are rather than folded on a guess.

**The two-letter class names.** `.gs`, `.gt`, `.nc`, `.mq` and their neighbours are named in the TSX
markup, so renaming them is a component change with the pixel guard as the only safety net. Not started.

**The layering behind the duplicate selectors.** 139 selectors are defined in more than one file, and
only 2 of those were literally identical blocks. The rest are the override architecture: `base/` sets a
rule, `home/` or `identity/` overrides part of it later. Flattening that means moving rules between
files while preserving which declaration wins, across about 30 files, one guard run each. It is real
architecture, not accidental duplication, so it is documented rather than restructured.

The same goes for phase 12, removing classes the markup no longer uses: the scripted attempt broke the
cascade (join +4.4%, home +1.0%) and was reverted, so it needs a class-by-class pass with the guard
behind it.
