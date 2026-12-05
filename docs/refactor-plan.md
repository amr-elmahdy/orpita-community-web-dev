# Refactor and simplification plan

> Historical snapshot, kept as written. Arabic was removed from the site on 5 Dec 2026; anything
> below that mentions `/ar/`, `i18n/ar.ts`, `dir="rtl"` or two languages describes the state before
> that change.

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
| 4 | Dissolve the identity layer file by file | partially: 2 of 16 files cleaned (32 dead declarations removed) |
| 5 | Merge the round files into one file per component | done: story, work-cycle, hero merged |
| 6 | Per-component scoping | not started |
| 7 | Stylelint gate in CI | not started |

Phases 1 to 3 and 5 landed as PRs #10 to #16 on `main`. Phase 4 stalled for a real reason: the
identity layer wins its fights partly through `!important` and partly through the `body:has(...)`
gate and fake ids, so removing a declaration changes the page. That is why phase 6 (scoping) has to
come before the rest of phase 4. The order below reflects that.

## Phase 6. Replace the `:has()` gate with a page attribute

**Why.** 446 selectors depend on `body:has(.hero9, nav)` or `body:has(.ar)`. That is the single
largest source of unreadable specificity in the project, and it is a per-recalculation cost on every
page.

**How.**

1. In `app/[locale]/layout.tsx`, render `<body data-page={pageKey} data-locale={locale} dir={dir}>`.
   `pageKey` comes from the route: `home`, `games`, `game`, `news`, `article`, `join`, `about`,
   `contact`, `components`, `privacy`, `seasons`, `under-construction`.
2. Replace `body:has(.hero9, nav)` with `body[data-page="home"]` and `body:has(.ar)` with
   `[dir="rtl"]` (already set on `<html>`), one identity file per PR.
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
  `breakpoints distinct` 3, `duplicate selectors` under 20, `raw media` 0.
- Every style file has a name that says what it styles, and no file over 600 lines.
- CI fails on a new `!important`, a new hex literal, an id selector or a selector deeper than four
  compound levels.
- A new page can be added without touching the cascade order in `globals.scss`.
- The site looks the same as it does today, except where the owner approved a change.
