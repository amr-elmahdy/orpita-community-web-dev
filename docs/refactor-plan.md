# Refactor and simplification plan

Companion to `docs/code-analysis.md`. That document says what the code looks like now; this one is
the work, in order, with the check that proves each step did what it claims.

## Principles

1. **One PR per step.** Small enough to read, small enough to revert.
2. **Green CI before merge**, and a pixel guard that shows only the change the step intends.
3. **Never push to `main` directly**, never force push, never delete a repository.
4. **No visual change** unless the step is explicitly a visual one, and then before/after images
   go to the owner first.
5. **Every step moves a number in `styles/css-budget.json` downward**, and the budget is tightened
   in the same commit so it cannot drift back up.

## Where we are

| Phase | What | State |
| --- | --- | --- |
| 1 | Baseline: record what the site looks like, route by route | done |
| 2 | Expand the token set (font sizes, radii, spacing, z-index) | done |
| 3 | One `Button` component instead of per-page buttons | done |
| 4 | Dissolve the identity layer file by file | done 2026-12-20: behaviour in React, 9 component partials in the old slot, built CSS byte-identical |
| 5 | Merge the round files into one file per component | done: story, work-cycle, hero merged |
| 6 | Per-component scoping | not started |
| 7 | Stylelint gate in CI | done: `npm run lint` in CI, ceiling 63 warnings (measured 2026-12-20) |

Phases 1 to 3 and 5 landed as PRs #10 to #16 on `main`. The numbers in the phase sections below
were the measurements when the plan was written; each section now carries a status line with the
figure measured on 20 December 2026, from `npm run audit:css -- --check` and the source tree. The
identity layer no longer wins through `!important` (0 in the audit; the 4 source hits are comments)
or the `body:has(...)` gate (`:has()` selectors 0 in the audit, id hacks 0). Phase 4 closed on
20 December 2026: the silent coupling is gone, every behaviour lives with the component that
renders its markup, and `docs/identity-layer.md` is the record of where each part went.
`three` and `@types/three` were upgraded from 0.160 to 0.187 on 20 December 2026 with no code
changes: the mascot and wave scenes already used physical light units, `outputColorSpace` and
ACES tone mapping, so nothing in the r161–r187 migration notes touches the APIs they call. The
lazy three chunk grew from 494KB to 566KB raw (141KB gzip) and still appears in no page's
initial HTML; it loads only behind the dynamic imports in the mascot and wave components.

## Phase 6. Replace the `:has()` gate with a page attribute

**Status: done.** The audit counts 0 `:has()` selectors and 0 id hacks. Eight `:has()` uses remain
in the source and are legitimate local selectors (`:has(:focus-visible)`, `:has(> img)` and their
kind), not a page gate. The section below is the record of how it was planned.

**Why.** 446 selectors depend on `body:has(.hero9, nav)`. That is the single
largest source of unreadable specificity in the project, and it is a per-recalculation cost on every
page.

**How.**

1. In `app/[locale]/layout.tsx`, render `<body data-page={pageKey} data-locale={locale} dir={dir}>`.
   `pageKey` comes from the route: `home`, `games`, `game`, `news`, `article`, `join`, `about`,
   `contact`, `components`, `privacy`, `seasons`, `under-construction`.
2. Replace `body:has(.hero9, nav)` with `body[data-page="home"]`, one identity file per PR.
3. Then drop the `#zz` / `#zy` ids and rewrite the selectors that needed them to the plain
   descendant form, since the gate no longer supplies specificity through `:has()`.
4. After each file, confirm the audit's `has selectors` count dropped by exactly the number of
   `:has()` uses in that file.

**Verification.** `tests/visual-regression.mjs` at 320 / 390 / 1280 plus the 14-route EN and AR
comparison and the hover probe. Any diff above the noise floor (0.2%) means the specificity change
flipped a winner; that is a bug in this step, not an accepted change.

**Risk.** Medium-high per file, zero once a file is verified. Do the files in ascending order of
`:has()` count so the pattern is proven on `_16-phone-fixes` (13) and `_14-static-art-fallback`
before touching `_01-base-identity` (129).

**Expected result.** `has selectors` 446 → 0, `id hacks` 20 → 0.

## Phase 7. A colour token layer

**Status: largely done.** `styles/base/_colors.scss` holds 144 of the 153 hex literals the audit
counts (147 distinct, 32 `rgba()`); 9 hex literals remain outside it, in the games-card surface
stops and two `#fff` in the article panel. See `docs/quality.md` for why those 9 stay.

**Why.** 766 hex literals and 202 `rgba()`, 397 distinct values, with twelve near-identical white
alpha steps. There is no colour token set, so every new component invents its own grey.

**How.**

1. Add `styles/base/_colors.scss` with the scale actually in use: `$c-ink`, `$c-ink-soft`,
   `$c-surface`, `$c-surface-raised`, `$c-line`, `$c-accent`, `$c-accent-soft`, plus an alpha ramp
   `$c-white-04 / -06 / -08 / -0a / -12 / -14 / -1f / -26 / -33` and the same for black.
2. Map each of the 397 distinct literals to one token. The mapping is mechanical: group by computed
   colour, then by role (text, surface, border, accent, shadow).
3. Replace file by file, in this order: `base/`, `home/`, `pages/`, `identity/`. Identity last
   because its literals are the ones with `!important` attached.
4. Where two literals differ by less than a perceptible step (`#ffffff12` vs `#ffffff14`), collapse
   them to one token. That is the only intended visual change in this phase, and it needs
   before/after images.

**Verification.** Pixel guard plus a colour histogram diff: after the step, the built CSS must
contain no hex literal outside `_colors.scss`.

**Expected result.** `hex distinct` 397 → about 24, `hex` 766 → 0 outside the token file.

## Phase 8. One breakpoint scale

**Status: partial.** Raw `@media` is down from 98 to 40, against 288 mixin media, over 11 distinct
breakpoints rather than the 3 the plan aimed at. The remaining raw blocks are single-use widths and
hover-plus-width queries; folding them in moves layout at exactly those widths.

**Why.** 98 raw `@media` blocks over 15 breakpoints, with the same boundary written both ways
(`max-width: 759px` 20 times, `min-width: 760px` 8 times) and one-offs at 520, 560, 640, 700, 860,
1000, 1024, 1100, 1600.

**How.**

1. Pick the three breakpoints the site already effectively uses: 760 (small), 900 (tablet), 1024
   (wide). Keep `prefers-reduced-motion` and hover-capability queries as they are; those are not
   widths.
2. Add `@mixin below($bp)` and `@mixin above($bp)` in `styles/base/_breakpoints.scss` and convert
   every raw `@media` to the mixin. `760` and `759` become the same boundary, which removes the
   half-pixel gap between them.
3. Convert in the same order as phase 7.

**Verification.** Pixel guard at 320, 390, 760, 899, 900, 1024, 1280. The 760 and 899 widths are
where a mistake shows up.

**Expected result.** `raw media` 98 → 0, `breakpoints distinct` 15 → 3, `mixin media` 33 → 131.

## Phase 9. Kill the duplicate selectors and rename the two-letter classes

**Status: partial.** Duplicate selectors are down from 152 to 2 (`h1` and `h2`, a type rule and a
colour rule in different layers). Global classes measure 591. The two-letter names (`.gt`, `.nc`,
`.mq` and their neighbours) are still in the markup and the SCSS, so that half has not started.

**Why.** 130 real cross-file collisions, 46 files with internal repeats, and class names like `.gt`,
`.gs`, `.info`, `.sh` that mean nothing outside their page.

**How.**

1. Rename the colliding home classes to the area-prefix convention the rest of the project already
   uses: `.gt` → `.hs-gt` (home story), `.gs` → `.hgame-stage`, `.gside`, `.gstage`, `.gthumbs`,
   `.info` → `.hgame-info`, `.sh` → `.hsec-sh`, and so on. Rename in the SCSS and in the TSX in the
   same commit; the pixel guard proves the rename is complete.
2. Resolve the 46 files with internal repeats one file at a time. For each repeated selector, keep
   the winning declaration block, merge the rest into it, and delete what does not survive.
3. Re-run the cascade analyzer after each file to confirm no selector lost its winner.

**Verification.** Pixel guard, plus `duplicate selectors` in the audit must fall by the number of
pairs removed.

**Expected result.** `duplicate selectors` 152 → under 20 (media-query repeats only), `global
classes` 624 → about 480.

## Phase 10. Remove `!important`

**Status: done.** The audit counts 0; the 4 hits a grep finds in `styles/` are comments. Reduced
motion is handled by an unlayered sheet ordered after the base rules instead of forced declarations.

**Why.** 657 uses, 474 of them in the identity layer. Each one is a lost argument about scope.

**How.** After phase 6, most of the identity layer's `!important` has nothing left to beat. Remove
them file by file, highest count first (`_02-glass-tabs` 128, `_01-base-identity` 109,
`_03-closing-cta` 58), and only keep the ones that guard accessibility and reduced motion, which is
the exception the stylelint rule in phase 13 will encode.

**Verification.** Pixel guard per file. If removing an `!important` changes the page, the rule that
was supposed to win is mis-scoped: fix the scope, do not put the `!important` back.

**Expected result.** `important` 657 → under 30 (accessibility only).

## Phase 11. Functional file names

**Status: done.** All sixteen files renamed as below and `styles/globals.scss` updated in the same commit;
the built stylesheet is byte-identical to the build before the rename.

**Why.** `_07-footer-and-navbar-v14.scss` and `_11-tab-art-css-v21.scss` name a version, not a
purpose. `_01` to `_16` name an order of arrival.

**How.** Pure renames with the `@use` lines updated in `styles/globals.scss` in the same commit:

| Now | Becomes |
| --- | --- |
| `identity/_01-base-identity` | `identity/_page-theme` |
| `identity/_02-glass-tabs` | `identity/_glass-tabs` |
| `identity/_03-closing-cta` | `identity/_closing-cta` |
| `identity/_04-buttons` | `identity/_buttons` |
| `identity/_05-hero` | `identity/_hero-overrides` |
| `identity/_06-cta-and-join-card` | `identity/_join-card` |
| `identity/_07-footer-and-navbar-v14` | `identity/_footer-and-navbar` |
| `identity/_08-hover-and-cards` | `identity/_hover-and-cards` |
| `identity/_09-footer-flush-and-uc` | `identity/_footer-flush` |
| `identity/_10-perf-chips-spacing` | `identity/_chips-spacing` |
| `identity/_11-tab-art-css-v21` | `identity/_tab-art` |
| `identity/_12-webgl-canvas` | `identity/_webgl-canvas` |
| `identity/_13-nav-groups-and-sheet` | `identity/_nav-groups` |
| `identity/_14-static-art-fallback` | `identity/_static-art` |
| `identity/_15-nav-direct-links` | `identity/_nav-direct-links` |
| `identity/_16-phone-fixes` | `identity/_phone-fixes` |

**Verification.** A rename cannot change pixels; still run the guard, because a missed `@use` line
fails the build rather than the pixels.

## Phase 12. Delete what is not used

**Status: partial, and the class-removal half is closed.** `_lv.mjs` is gone, and the `console`
calls that remain are development-only warnings in the mascot/wave components plus the App Check
initialisation warning in `lib/app-check.ts`. Removing classes the markup no longer uses was tried,
broke the cascade, and was reverted; `docs/quality.md` records it as closed pending a
class-by-class pass, and the dead-rule check that would guard it is still open there.

**Why.** Dead CSS and dead files are read by every person who opens the folder.

**How.**

1. Cross-reference every class in the SCSS against the TSX **and** against `identity-src/` and
   `public/identity/` (the identity scripts build DOM and apply classes at runtime, so a class that
   is missing from TSX may still be live). Checked today: `.fl`, `.ti`, `.tl`, `.r2`, `.sw`, `.mesh`,
   `.phase-label`, `.cg-article-part`, `.cg-sub` and `.c1` to `.c4` appear in no TSX file and in no
   identity script, so they are dead. `.orp-gl` and `.orp-gl-cv` look dead by the same test but are
   created by the vendored WebGL script, so they stay.
2. Remove the scratch script `_lv.mjs` at the repository root: it hardcodes a preview URL, writes
   screenshots to `/downloads`, and nothing imports it.
3. Check the four `console` calls: keep the one in `lib/app-check.ts` (it reports a failed
   initialisation), drop the three in the hero animation components or put them behind a debug flag.
4. Re-run the unused-token scan after phase 7: with a colour layer in place, unused tokens become
   visible.

**Verification.** Pixel guard plus `npm run build` (an unused Sass variable or a removed class the
markup still references shows up as a build warning or a pixel diff).

## Phase 13. Make the gate bite

**Status: largely done, with a narrower rule set than planned.** `styles/css-budget.json` sits at
the measured actuals and `npm run audit:css -- --check` runs in CI next to `npm run lint`, which
runs eslint and stylelint. The stylelint config carries one project rule,
`declaration-property-value-allowed-list` for spacing, radius and z-index, held at a ceiling of 63
warnings after the 20 December 2026 exact-token pass brought the count down from 92; the broader
rules listed below (`color-no-hex`, `selector-max-id` and the rest) were not adopted, and the CSS
audit's counters cover most of what they would have caught.

**Why.** The audit already runs in CI, but its budget sits above the real numbers, so the numbers
can only grow. And nothing in CI objects to a new `!important` or a new hex literal.

**How.**

1. Tighten `styles/css-budget.json` to the actuals at the end of every phase above, so a step that
   does not move a number fails.
2. Add `stylelint` with `stylelint-config-standard-scss` and these project rules:
   - `declaration-no-important: true`, with a `disable` comment allowed only in
     `styles/base/_accessibility.scss` and reduced-motion blocks;
   - `color-no-hex: true`, with `styles/base/_colors.scss` ignored;
   - `max-nesting-depth: 3` and `selector-max-compound-selectors: 4`;
   - `selector-max-id: 0`;
   - `no-descending-specificity: true`;
   - `media-feature-name-no-unknown`, `at-rule-no-unknown` off for `@use`/`@mixin`.
3. Wire `stylelint` into `.github/workflows/ci.yml` next to `audit:css`.

**Verification.** Open a throwaway branch that adds one `!important` and one hex literal and confirm
CI fails on both, then delete the branch.

## Phase 14. Documentation

**Status: largely done.** `docs/code-structure.md`, `docs/site-map.md`, `docs/quality.md` and the
`docs/README.md` index all exist. The generated numbers in `docs/quality.md` are written by
`scripts/docs-quality.mjs` from the budget file; the prose numbers around them were refreshed
against the audit on 20 December 2026, as were the status lines in this plan.

**Why.** The folder READMEs are good and two of them are wrong; there is nothing that describes the
site as a whole.

**How.**

1. `docs/code-structure.md`: the two layers, how a page becomes HTML, where data and text come from,
   the build pipeline including `build-identity.mjs`.
2. `docs/site-map.md`: every route, per language, with the component that renders it and the style
   files that apply.
3. `docs/quality.md`: the audit numbers with a date, the budget, and the rules a change has to keep.
4. Fix the route lists in `README.md` and `app/README.md` (both still say home, games, news only).
5. Add `docs/README.md` as the index for the folder.

## Verification recipe, every step

```bash
npm ci
npm run audit:css -- --check
npm run lint && npm run typecheck
npm run build
node tests/static-server.mjs out 4100 &
node tests/visual-regression.mjs --base http://localhost:4100   # home, components, join at 320/390/1280
# plus the 14-route EN and AR sweep at 390 and 1280, and the hover probe on 28 buttons
```

The pass condition is a worst diff at or below the 0.2% threshold with no band of change larger
than a couple of pixels. `join` sits at 0.10 to 0.15% on an unchanged build, which is the noise
floor for that page; anything above it is a real change.

## Order, size and risk

| Phase | Files touched | Risk | Needs owner before merge |
| --- | --- | --- | --- |
| 6 | 16 identity files, one per PR | medium | no, if pixels are identical |
| 7 | all 57 style files | low | yes for the alpha collapse |
| 8 | all 57 style files | low | no |
| 9 | ~20 files | medium | no |
| 10 | 31 files | medium | no |
| 11 | 17 renames | none | no |
| 12 | ~10 files | low | no |
| 13 | CI and config | none | no |
| 14 | docs | none | no |

## Definition of done

- `has selectors` 0, `id hacks` 0, `important` under 30, `hex` 0 outside `_colors.scss`,
  `breakpoints distinct` 3, `duplicate selectors` under 20, `raw media` 0. Measured 2026-12-20:
  has selectors 0, id hacks 0, important 0 and duplicate selectors 2 are met; hex outside
  `_colors.scss` is 9, breakpoints distinct is 11 and raw media is 40, so those three are not.
- Every style file has a name that says what it styles, and no file over 600 lines.
- CI fails on a new `!important`, a new hex literal, an id selector or a selector deeper than four
  compound levels.
- A new page can be added without touching the cascade order in `globals.scss`.
- The site looks the same as it does today, except where the owner approved a change.
