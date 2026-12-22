# The styles restructure

The site's CSS was written page by page over a long time, so the same selector is often styled in two
or three files and which one wins depends on import order. That is the whole problem this stage solves.
Nothing about how the site looks should change. What changes is where a rule is written: one selector in
one place, one component in one file.

This folder is the record. Each lane keeps its own file and edits nobody else's. This file is the index.

> **Commit names in this folder.** These notes were written before the repository's history was rewritten
> on 16 December 2026. A commit named here refers to that earlier history, so the SHA no longer resolves on
> `main`; the work it describes is in the 48-commit history that replaced it.

## What was asked for

- The current look, exactly. The browser's computed values are the specification, not a reading of the
  source.
- One clean file per component, under `styles/components/`.
- One selector written in one place.
- No identity prefix on selectors, no `!important` added, tokens only for colour, spacing and type.
- Every fold proved before it lands, and every exception written down with its reason.

## What green means

A fold is green when both of these hold.

1. **The built site computes the same values.** A Next build is compared against a saved baseline
   element by element, in the browser, not in the source. The baseline is <!--n:baselineSnapshots-->48<!--/n:baselineSnapshots--> page snapshots: <!--n:baselineRoutes-->12<!--/n:baselineRoutes--> routes
   at 390, 768, 899 and 1280 pixels wide. Elements with a class or an id are keyed by their path, and
   so are bare tags such as `dt` or `p`, up to 80 of each tag per route. That is <!--n:baselineElements-->17,392<!--/n:baselineElements--> element rows in the saved baseline, and about 90 seconds including the build. Colour, type, spacing, size, position and shadow are all
   compared, plus `width`, `max-width`, `min-width` and the side margins.
2. **No moved rule changed its media context.** A declaration that moves from a `below-tablet` block
   into a `below-desktop` block wins the same declaration and applies in a different band, which is a
   change the element comparison can only see if that band is snapshotted. The 768 and 899 widths exist
   for exactly that, and every fold also records its before and after media context.

Each page is read twice, after the fonts have loaded and the page has stopped changing size, and the two
reads must agree before either one is used. If they never agree the run fails loudly, naming the page,
the width and the declaration, and keeps both reads instead of picking one. A capture taken mid-settle
can disagree with itself in either direction, which is worse than a slow guard: it can hide a real
change as easily as invent one.

## The files here

| File | What it covers | Kept by |
| --- | --- | --- |
| `duplicates.md` | The duplicate queue: what counts as a duplicate, every fold with its owner file, and every exception with its reason. | The duplicates lane |
| `ownership.md` | The component ownership map: which file owns which selector, the unit moves, and the rules that have to move with a neighbour. | The ownership lane |
| `components.md` | The component files created, the shared lists that were split, and the hover and reduced-motion checks. | The components lane |
| `what-changed.md` | What a visitor can see that differs from the old site, and the two differences that are not drift. | The components lane |
| `scan-items.md` | The scan findings and what became of each: status, the reason it changed, and the owner. | Main |

## Where the numbers stand

Measured by `node scripts/docs-quality.mjs --check`, which fails when one of these drifts from the tree:
duplicate selectors **<!--n:duplicateSelectors-->14<!--/n:duplicateSelectors-->**,
files <!--n:files-->173<!--/n:files--> of which <!--n:componentOwnerFiles-->64<!--/n:componentOwnerFiles--> are component owner files, rules <!--n:rules-->2442<!--/n:rules-->, lines <!--n:lines-->15351<!--/n:lines-->, forced declarations <!--n:important-->3<!--/n:important--> as
`docs/quality.md` counts them and none added by this stage, class selectors that only a page uses <!--n:globalClasses-->571<!--/n:globalClasses-->, and <!--n:identityPrefixSelectors-->29<!--/n:identityPrefixSelectors--> selectors
that still carry the `body[data-ui="identity"]` prefix across <!--n:identityPrefixFiles-->13<!--/n:identityPrefixFiles--> files. The paragraph was first stamped against `main`
at `2616981`. The duplicate queue is empty:
`duplicates.md` accounts for all 21 it carried at `95cfb59`, 8 held and 13 outstanding, and names where
each one went.

The identity-prefix line is a correction. When these notes were stamped at `95cfb59` it read "none left",
and the sheet has 27; the count is what the sheet holds, not what the stage intended.

Forced declarations are quoted from the built stylesheet only. `docs/quality.md` owns the rule for the
other count a grep produces and why the two differ, so that rule is written once, there.

The rule count is not a goal. Splitting a shared selector list and writing one block per source rule
both raise the rule count for the same declarations, so the duplicate count is the number that matters
and every rise in the rule count has a reason next to it in the lane files.

## Exceptions that stay

Each one is written up in full in the file that owns it, with the measurement that justifies it. The
short version:

- Selectors that share one forced reduced-motion rule with their neighbours move as a unit or not at
  all, because splitting them adds a second forced declaration.
- Selectors whose element carries two or three classes from different lanes move together, in the order
  the compiled sheet resolves them. The work heading is the worked example in `duplicates.md`.
- Sibling compounds move with the sibling that owns the shape, not alone.
- Selectors still being folded by another lane are listed in that lane's file, not here.

## Differences from main that are not drift

A pixel comparison against `main` will show these. Neither comes from this stage, and each one has a
commit that says what it did.

- **`--accent` is `#c9b8ff` here and `#7c5cff` on `main`.** Changed in `84a2a6f`, "One accent: --accent is
  #c9b8ff", where the Sass token and the custom property were brought to one value; the message records
  Amr's decision, the parts of the page it moves, and contrast going from 4.69:1 to 11.44:1. On `main`
  the custom property was a literal that the token never fed, so `$c-accent` read `#c9b8ff` on both sides
  while the rendered value differed. The accent feeds about forty-five `color-mix` glows and borders, so
  it shows on most pages; it is also the whole of the difference seen on `.ab-li:hover` on the about
  page, where the mix percentages are identical on both sides.
- **Forced declarations**: <!--n:important-->3<!--/n:important--> in the built stylesheet, the same number the audit reports. It read 19 built
  against 21 source-side before the dead sweep removed the `.static` forced declaration, which
  `styles/css-budget.json` records. The explanation of the two measurement methods is in `duplicates.md`.

## The done test: now works, and back to main

Amr set the test on 2026-12-06 at 12:26: "if they were supposed to work in the first place then make them
work". So the deliverable is two lists, not a diff count. **Now works** is every behaviour that was dead
on `main` and is meant to be alive here. **Back to main** is every value that rendered on `main` and has
to survive. A row only appears below if the verification behind it is already recorded in this folder or
in the lane file named beside it. Anything I could not tie to a recorded read is in the third list rather
than guessed at.

### Now works

| behaviour | verification behind the row |
|---|---|
| Hero pause button hover: violet, colour and border-colour together | `ownership.md`, "Verification of five items against the deployed build", build `6099857`: rest `rgb(210, 211, 218)` on both; hover `rgb(210, 211, 218)` on `main` and `rgb(230, 220, 255)` on the deployed build. Real pointer, 1280. |
| `.role:hover .role-icon` draws its shadow and lift | Same section: `main` rest and hover `none/none`; deployed rest `none/none`, hover `rgba(255,255,255,0.133) 0px 1px 0px 0px inset, rgba(160,137,214,0.533) 0px 13px 35px -20px` with `translateY(-4px)`. Mechanism: the `!important` pin is gone and `body[data-ui="identity"] .role-icon { box-shadow: none }` without it is outranked by `.role:hover .role-icon`. Commit `1eb5015`. |
| Closed work tab draws a 1px violet border at tablet-up | "Known dead states": measured across all 13 media boundaries. `main` computes `border: none / 0px / rgb(169,169,184)` at every width from 760 up; the tip computes `solid / 1px / rgba(201,184,255,0.18)` from 760 up. The rule is right and the effect is new. |
| Closed work tab's inset shadow and gradient show below tablet | Same row of "Known dead states": the `:167` block (border 0, 145deg gradient) was meant for below tablet only, and the tablet-up rule above it now leaves it the width it wanted. |
| The archive card's planet artwork paints, instead of a placeholder document icon | `37908a6`. `.archive-art`'s hiding rule lost to the svg rule above it, which still carried `display: block`; the dead declaration came off both svg rules after establishing that no route, state or variant shows the inline svg. Verified at 390 and 1280 on all twelve routes against `main`. |

### Back to main

| value that rendered on main | verification behind the row |
|---|---|
| `.work-tab:hover` | `4230193`. On `main` two equal-specificity rules disagreed and the later one won (`_work-cycle.scss:438` over `:126`); the fold had kept the loser, which changed the computed value. Restored. |
| `.journey-title` hover | `19da2c5`. The node sets `aria-expanded="true"` as soon as it is hovered, so the authored hover arm was never what a user saw; it is now inert the way `main` computes it. |
| Game-page buttons: `-2px` transform and `main`'s shadow | `850b943`. The specificity override that won the cascade was removed rather than reshaped; the generic rule already computes `main`'s values, checked on `/en/games/final-notice/` and `/en/games/the-last-lantern/` at 1280. |
| Timeline card CTA padding `8px 12px` | Restored after the button split let `.btn.sm` take it; the contract that keeps it is written in "The button file is split, and why" below. |
| The story paragraph's authored leading and measure | Restored in `4b2d1bf` / `267b7a4` with the budget ratchet in `1855c97`. |
| `.gt.on` has no border, in any state | "Known dead states": the tile has no border in any state on `main` and on the tip. Held as a design question for Amr, not restored, because ending the pin would give every resting tile a 1px border. |
| Work-cycle tab open, timeline orb hover, timeline orb expanded | `ownership.md`, the same five-item section: background-image none, box-shadow none, badge background `rgb(255, 255, 255)`, bottom border-colour `rgb(255, 255, 255)` on both builds; the orb's hover and expanded shadow `rgba(128, 91, 201, 0.69) 0px 0px 18px 0px` on both. Unchanged from `main`. |

### Not verified yet, so not claimed

These have commits behind them and no recorded read of the property they were meant to change. They are
not on either list until someone measures them.

- **The hero CTA's font fallback chain**, `f8b4f86`. The commit restores a fallback chain; I have no
  computed read of the CTA's `font-family` against `main` recorded anywhere.
- **The secondary button's 49px height**, `96a629a`. It was shaved to match the primary so the pair is
  one height. That is a change away from `main`, not a restore, and the pair was not re-read afterwards.
- **The news card's second painted surface**, `a7055bb`. The finding is recorded as a nesting fault the
  computed sweep could not see, with a screenshot at 390; there is no before/after computed read.

## Reproducing a check

```
npm run build
node tests/static-server.mjs out 4100 &
node scripts/css-audit.mjs
```

The snapshot script that produced the baseline was deleted in batch 5, after the section below
established that nothing runs it. `tests/css-computed-baseline.json.gz` stays because
`scripts/docs-quality.mjs` reads its numbers from it, and re-saving the baseline would now mean
restoring the script from git history. `tests/hover-compare.mjs` covers the hover and focus states,
which the element comparison deliberately leaves out.

## The baseline is not a main snapshot

Measured 2026-12-06, while restoring the button arrow size (0711299).

`tests/css-computed-baseline.json.gz` holds the values the tree computed when the baseline was last
saved, not the values main computes. Two checks show it:

- The baseline records the hero arrow at 20px at 1280 and 16px at 390. Main computes 16px and 14px.
  Those are the drifted sizes the arrow restore had to put back, so the baseline was saved after the
  drift, not before it.
- Comparing main's own build (2d322c6) against the baseline reports 48 diffs, and every one is
  `element count 568 -> 567, the page did not render` at 1280. Main renders one fewer tracked element
  per page than the baseline expects.

So a green comparison on this branch means "unchanged since the baseline was saved". It does not mean
"the same as main", and it did not catch a 208-row arrow drift across 16 buttons.

Until the baseline is re-saved from a main build, quote a green guard as a no-regression check since
that save, never as proof of parity with main. Re-saving needs the element-count gap at 1280 explained
first, or the new baseline records whatever that missing element is.

### Neither guard script is wired to anything

Neither script ran in CI or in `npm test`. No script in `package.json` named either of them, and no
workflow file did: `.github/workflows/` holds `ci.yml`, `audit-rules.yml` and `rollout-comments.yml`,
and the only test step in them is `npm test` in the `check` job of `.github/workflows/ci.yml`, which
runs on `workflow_dispatch` rather than on a push. Every mention of the two scripts outside their own
usage text was prose in this folder.

`scripts/css-computed-snapshot.mjs` was deleted in batch 5 for exactly that reason: nothing ran it, and
it was one of the three copies of the route list with no reader. `tests/hover-compare.mjs` stays,
because it is the only thing that reads hover and focus states. The baseline file stays too, because
`scripts/docs-quality.mjs` still derives numbers from it; its producer is gone, and the paragraphs below
are the record of what it did.

Their route lists disagreed with each other's baseline in five paths. The tools carried `/en/`,
`/en/games/final-notice/` and `/en/games/the-last-lantern/`, which `lib/routes.ts` does not, and
`lib/routes.ts` carries `/en/code-of-conduct/` and `/en/terms/`, which the tools did not
(`tests/hover-compare.mjs:63-67`).

A grown route set went green silently. The compare loop walked the baseline's own keys, so a route
added to a tool's list was never read and printed nothing, and a route dropped from it took the
element-count branch, which printed its unpaired elements without counting them as a diff. The run
exited 0 either way. The baseline file is live only through the numbers `scripts/docs-quality.mjs`
derives from it, not through the guard.

### What the wrong baseline cost, measured at the merge

Re-measured on `main` at `5cbc3d9`, after the restructure merged: comparing main's own build against
`tests/css-computed-baseline.json.gz` reports **1566 changed declarations** and two unpaired elements on
every page. The file was saved at `f0d1386`, which is **181 commits** behind that main, so the gap is the
whole restructure plus the token tiers, not a fault in the build being measured.

Which checks that touched, so the blast radius is on the record:

- Every guard result quoted in this folder names the commit it was compared against, and each of those was
  a fresh snapshot of that commit's own build: the per-group stamps in `ownership.md`, the
  "guard-identical on the 48 snapshots" line in `duplicates.md`, and the merge checks run from snapshots
  taken at `28eabbb`, `56d434e` and `5cbc3d9`. None of them compared against the repo file.
- The one comparison that did use the repo file was the legal-pages branch, where it reported the 1566
  against main itself. It was discarded and re-run against a fresh snapshot of main at `5cbc3d9`, which
  gave 224 declarations, every one of them footer geometry from the two added links.
- The standing risk is the recipe below, which points a reader at the repo file. Until it is re-saved from
  a main build, running it answers "unchanged since `f0d1386`", not "unchanged since main", and a green
  result there proves nothing about parity with main.


## What a computed snapshot cannot prove

A per-element computed read is blind to any change that leaves the computed style of the elements
it weighs identical. It compares values on elements that still exist; it cannot see an element or a
selector that stopped applying something invisible to those values.

c623689 is the clean example. It deleted the `section-primary` class from two buttons and deleted
its four rule blocks, and its message says "the computed snapshot is identical". The snapshot was
green and the box was 3px shorter: the class was still setting `min-height`, and `min-height: 46px`
against `auto` does not move a button whose content already fills it. The message is wrong and should
not be quoted as evidence; the fix is 2771fbc.

Two consequences.

- A fold that deletes a selector must prove that selector's declarations were losing, not that the
  page looked the same. "Nothing changed" is only a proof when the check could have failed.
- Box geometry has to be weighed separately from computed style. That is the leaf-rect check: border
  box rects for every tracked element, failing on a delta over 0.5px with no style delta.

The same blindness ran the other way on the arrow sizes: the baseline recorded the drifted values,
so a green comparison certified a tree that differed from main on 208 rows.

## How hover and state are measured

Mode A is mandatory for every state read. Before any state is forced or the pointer moves, inject `*,*::before,*::after{transition:none!important;animation:none!important}` and read in that state. The only exception is reading a transition or animation property itself. Hover is read with a real pointer. A forced `:hover` is allowed only where equivalence with the real pointer is proven for that rule. Proven so far: `.journey-title`. A forced read with transitions live is not a measurement.

A duplicate is only dead if the surviving rule wins over it. Every claim that a deleted rule was an already-losing copy must name the rule that beat it, by literal selector text, specificity and source order. A tie is recorded as a tie with both rules in order. Equal-specificity rules are decided by source order, so deleting or moving the later copy changes the computed value. `.work-tab:hover` was this case: `_work-cycle.scss:126` (0.035) and a later rule at `:438` (0.027) in main, the later one won, and the fold kept the loser. Restored in 4230193.

Hover-capability emulation, verified on tip 19da2c5, /en/join/, headless Chrome:
- launch flag: `--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4`
- width 390: innerWidth 390, clientWidth 390, min-width 560/768/900 false/false/false, hover:hover true, pointer:fine true
- width 1280: innerWidth 1280, clientWidth 1280, min-width 560/768/900 true/true/true, hover:hover true, pointer:fine true
- CDP `Emulation.setEmulatedMedia` with hover/pointer features was rejected: hover stayed false, and a `(min-width: 760px)` rule reported as applying at innerWidth 390, so it corrupts media evaluation. Launch flags leave viewport media queries correct.
- Effect on coverage, /en/join/ at 390: 13 hovered rows before emulation, 20 of 74 after.
- Every read logs innerWidth, hover:hover and pointer:fine alongside the value.

Reads taken before emulation were like-for-like but blind to rules inside a hover mixin. They are recorded as closed without hover emulation, not reopened as defects (main 2258 rows over 24 snapshots, tip 2182 over 24). `.journey-title` and `.role-icon` are the two rows closed that way.

Guard note: selectors with a leading combinator (for example `> svg:last-child`) crash a naive `querySelector` walk with a SyntaxError. Use `:scope` and return target-not-found. The guard walks the same selectors.

Winning a cascade without `!important` by raising specificity is a look change waiting to happen. The fold added `.wrap.gp-actions .btn:hover` to beat the shared button hover rule without `!important`; it declared its own transform and box-shadow and so changed the game-page buttons from main's -2px and rgba(124, 89, 210, 0.85) shadow to -3px and a color-mix shadow. The generic rule already computes main's values, so the override was removed rather than reshaped (checked on /en/games/final-notice/ and /en/games/the-last-lantern/ at 1280). It is the same hazard as stripping the identity prefix, one step earlier: a rule that used to lose, or that was never needed, starts to win.

## Known dead states, with the reason

Recorded so nobody rediscovers them. None of these changed between main and the restructure; Amr's rule is that a state meant to work should work, so each is either listed here as a deliberate or ambiguous case or fixed in its own commit.

- `.gt.on` border-color (`_gallery-tile-on.scss`). The winner is `body[data-ui="identity"] :is(main, header, nav) :is(.gt, .h21-stats, .hero10-pause, span.btn.sm) { border: 0 }` (0,3,3), with an unprefixed copy at 0,2,2. The tile has no border in any state on main and on the tip. Ending the pin would also give every resting tile a 1px border, a look change, so it stays. A design question for Amr, not a restore.
- `.work-tab[aria-expanded="true"]` below tablet (`_work-tabs.scss:258`). The block declares a mobile gradient and inset shadow. `.work-phase:nth-last-child(n) .work-tab[aria-expanded="true"]` at `:279` declares `background: none` and `box-shadow: none` at higher specificity in the same file, so the gradient never shows on either build. Two rules in one file disagree; left as is.
- `.work-tab:not([aria-expanded="true"])::after` (`_work-tabs.scss:167`). The file wants a width split: a tablet-up rule gives it a 1px border and its own gradient, and the `:167` block (border 0, 145deg gradient) should show only below tablet. Measured across all 13 media boundaries, main computes `border: none / 0px / rgb(169,169,184)` at every width from 760 up, so the split never showed there; the tip computes `solid / 1px / rgba(201,184,255,0.18)` from 760 up, so the split shows now. The rule is right and the effect is new: a closed work tab draws a 1px violet border at tablet-up on this branch and drew none on main. Row, not a note.
- `.timeline-node:hover .journey-title`. The component sets `aria-expanded="true"` on the node as soon as it is hovered, and the `[aria-expanded="true"]` rule (later, same specificity) holds `var(--v5)`. A hydrated hover read on node 5 gives rgb(237,232,255) at rest and on hover at both widths, with aria-expanded true when hovered. The authored hover arm (`$c-violet-80`) is never what a user sees, whatever its value; changing it is invisible. The `.journey-step:nth-last-child(2)` rule at `_timeline.scss:164` is a per-step pin to `var(--v5)`.
- `.role:hover .role-icon` (`_accents-and-art.scss:70`). Beaten by `#who-can-join .role .role-icon { box-shadow: none; transform: none }` (`_roles-grid.scss:36-37`, 1,2,0). A state-blind pin; the two declarations come out (AI 3's file).

A deploy must name the commit it was built from, and the tree must be clean at build time. A local edit in `out/` is invisible in a deploy log, so build, check `git status`, and then deploy the same commit.

A read must record the commit the build reports, not the one `git HEAD` claims. During a bisect the
working tree sits on another commit and the build follows it, so a pass can look clean, blocked,
fonts-settled and repeatable while measuring the wrong commit. Reset any bisect before reading a
lane's tip, and check the build timestamp against the commit being measured.

### Re-committing another lane's change

A lane that needs another lane's change in its own tree has two ways to take it, and they leave
different fingerprints:

- **Cherry-pick** (`git cherry-pick`) keeps the original author and stamps the person doing the pick
  as committer, and adds an `-x` trailer naming the source commit. The patch-id matches the original.
- **Re-commit with `--author`** (apply the change, then commit it with `--author` set) keeps the
  original author and stamps the picker as committer too, but the patch is rebuilt, so the patch-id
  does not match, there is no trailer, and a line of prose can drift on the way. 1de8943 and b4fe615
  are this: AI 2 authored, AI 1a committed two to five minutes later, the same change as 48a2e9e and
  eb0d19c with two prose lines shortened.

Neither is wrong. What is wrong is leaving the next reader to work out which one happened from the
committer date. A lane that re-commits another lane's change says so in the commit body, and names
the commit it came from.

## Three faults the build did not catch

Each of these compiled, passed the route and link checks, and shipped nothing visibly wrong to
the person who ran the build. They were found by reading the result, not by the toolchain, and
they are the argument for the checks above rather than for more care.

- **A rule that could not win.** The archive card's hiding rule lost to `display: block` on the
  svg rule two rules above it in the same file, so every archive card painted a placeholder
  document over the planet artwork. The build was green.
- **A button pair one pixel apart.** Two buttons that sat side by side at 50px and 49px, where
  the eye reads a pair as a mistake. The build was green.
- **A word boundary inside a name.** Replacing `$c-accent` with `var(--accent)` also rewrote
  `$c-accent-text` into `var(--accent)-text` in thirteen places, because a hyphen counts as a
  word boundary. That produced an invalid declaration, which the browser dropped silently: the
  build stayed green and the only sign was a colour move on the role badges in the computed
  snapshot. When replacing a token name, anchor the pattern on both sides - `(?![-\w])` after
  the name - and let the snapshot, not the build, tell you whether it worked.

## The follow-up worth building: a same-file dead-rule check

Three rules in this restructure existed and could not win, and each was beaten by another
rule in the same file. One of them was visible: the archive card artwork above. The other
two were found by reading, not by a check.

A computed snapshot finds that class of fault only when the losing rule was doing visible
work, and a screenshot finds it only when someone happens to look at that card. The check
itself is static and cheap: for each stylesheet, for each rule, ask whether every
declaration in it is outmatched by another rule in the same file - later in the file at
equal specificity, or more specific anywhere in the file - and report those rules as dead.
It needs no browser, no build and no baseline, so it belongs in the lint step beside
stylelint, and it would have caught all three before any of them reached a screenshot.

## Colour tokens: what was merged, and what stays separate

Tiers 1 to 3 of the colour audit are applied. 35 names nothing referenced were deleted; ten
groups that held one colour under a Sass name and a custom property were merged to the custom
property; and ten tokens whose base colour is identical and whose alpha differs by a couple of
percent were merged inside their ramp. Every merge used complete linkage with a diameter of
2.0 dE_ok, never a chain: chaining at that threshold walks across the palette and produces one
cluster whose ends are nowhere near each other.

The threshold was computed on each colour composited over the page background, which flatters
translucent colours. That is why the merges are restricted to pairs with the same base colour
and a different alpha: a pair that differs in both would look merged on this background and
different on any other.

Tier 4 - the nineteen clusters that join a translucent purple to a translucent white because
they land on the same pixel over `#040316` - stays unmerged, on purpose. Amr's reasoning, in his
terms: a translucent colour is a colour plus how much of what is beneath it shows through, so
its value is not the pixel it produces over one background. Two tokens that composite to the
same pixel on `#040316` will differ on any other background, and merging them would encode the
background into the token name.

The measurement was worth making: knowing the palette contains pairs that read identically today
is useful. Acting on it would have been the error. Nobody should re-propose that merge in six
months on the same delta-E numbers and think it was missed.

Two properties of the metric belong here with the merges, because both decide what the numbers
mean.

**The threshold is only meaningful inside an alpha band.** A distance measured over one
background cannot decide whether two translucent colours are the same colour. An independent
run at tip found the largest cluster holding `c-ink-deep` at alpha 0.949 with `c-white-03` at
alpha 0.012; 15 of 31 non-singleton clusters with an internal alpha gap over 0.20 and 11 over
0.40; the worst pair `c-violet-1` against `c-violet-56` at an alpha gap of 0.957 and 1.05 dE_ok;
and 156 under-threshold pairs at tip with an alpha gap over 0.20. Any future merge carries the
band as a condition. Do not rely on remembering why violet-17 to violet-15 was reverted.

**Complete linkage is a partition, not an equivalence relation.** 197 cross-cluster pairs are
still under 2.0 at tip. That is inherent to clustering a continuous space with a diameter rule,
not a defect to fix, and it is why a cluster set is a proposal rather than a proof.

The cluster counts are pool-dependent and must be quoted with their pool. The audit's figures
come from pairs inside one alpha band - alpha within 0.05, both at or above 5% - where complete
linkage at 2.0 gives 30 clusters. Over every pair with no alpha band the same rule gives 46
non-singleton clusters. A count quoted without its pool is not reproducible.

Two independent lanes have since derived the unconditional figure from the same 207 tokens at
28eabbb and both got 107 clusters, 46 of them non-singleton. So 46 is the number for the whole
palette and 30 is the number for the alpha-banded pool; neither is a correction of the other.

**Four of the ten merges that landed sit outside the complete-linkage clusters, and that is the
right way round.** `$c-white-12` to `$c-white-14` (0.85 dE_ok), `$c-white-0d` to `$c-white-0f`
(0.87), `$c-violet-10` to `$c-violet-12` (1.63) and `$c-white-2e` to `$c-white-33` (1.92) are
each under the threshold on their own, but complete linkage excludes them because another
would-be member of their cluster is over 2.0 from one of them. The diameter rule was always a
proxy for the real question - are these the same colour - and tier 3 replaced the proxy with the
actual test: identical base RGB, alpha as the only variable. A stricter condition supersedes the
proxy, so those four merges are more defensible than the clustering around them, not less. They
are not a deviation from the rule and must not be read as one.

**Every count carries its unit.** The tier 3 verification reports 761 declarations moved; the
independent painted-instance count over the same change is 1021 instances, the extra rows being
200 `fill` and 64 `background-image` instances on elements the declaration count treats once.
Both are producible from the same change and neither is wrong. A number without its unit is the
same fault as a count without its pool.

## The site key is the only thing keeping a push to main off the public origin

Two files decide where a push to `main` publishes, and only one of them names the site.

- `firebase.json` sets `hosting.site` to `"orpita-community-preview"`. That single key is what sends the
deploy to the noindex preview site.
- The `deploy` job in `.github/workflows/ci.yml` names `projectId: orpita-community` and `channelId: live`.
It does not name a site. With `hosting.site` deleted or changed to the project's default site, the same
job publishes to the real public origin, `orpita-community.web.app`.

So a merge that touches `firebase.json` or any file under `.github/workflows/` carries one check before it
lands: read `hosting.site` and confirm it still names the preview site, and confirm the `projectId` and
`channelId` pair was not changed. Put the two values you read in the merge message. Nothing else in the
pipeline guards this. A wrong site key deploys silently and the deploy log still looks green.

Current state, verified on 2026-12-06: the default site is disabled at Amr's request and returns 404 at
both `/` and `/en/`. Publishing to `orpita-community.web.app` is a deliberate launch step, not something a
merge should ever do by accident. The launch-time checks, including the canonical origin that assumes that
domain, are in `docs/launch.md`.

## Conventions for anyone working here

- The audit counts code, not comments. `css-audit` used to count `!important`, `rgb(` and `var(--` inside comment prose, which made a commit comment look like a forbidden declaration and led to a comment being reworded to please the counter (c250afe). A comment is the record of why a commit exists. The counter now strips comments first; do not edit a comment to move a number.
Probes and one-off scripts never enter the repo. Write them under /tmp or a gitignored path, so a
stray `git add -A` cannot pick one up. Commits stage named paths, and the working tree is listed
before every commit. scripts/_tmp_sp.mjs reached three pushed commits on 2026-12-06 because a `rm`
sat in a shell call that failed before it ran, and the following `git add -A` took the file in.

## Content changes Amr authorised during the restructure

A removal with no recorded reason reads as a regression to the next audit. Every content change that
is his decision goes here, one line each: commit, what went, and the message that authorised it.

- ab5365b, removed the jam method footnote "Category rank / total jam entries." from the game
  dashboard, with its i18n string and both of its selector-list entries. Amr asked for it at
  04:52:11 on 2026-12-06, WhatsApp wamid.HBgMMjAxMjAzMDc1OTAwFQIAEhggQUMzMEM1OTA2QkY5NUNFMzE2QUJCQjRBRTEyQzI4QTQ=;
  the line about how the figure was calculated was broken and he wanted it gone rather than fixed.
  Not a regression, do not restore it.
- 41e60d8, removed the metrics tooltip sentence. Amr answered "remove it" (Arabic) at 05:04:17 on
  2026-12-06. Not a regression, do not restore it.

## The button file is split, and why

`styles/base/_button.scss` holds the button's shape and its two variants, and it loads
fourth in `styles/globals.scss`, right after `base/foundation`. The contextual
overrides that restyle the button load late, in `styles/components/_button-overrides.scss`,
at the end of the components block.

That split is the cascade, not tidiness. Everything that restyles a button sits in a
layer that loads after the base, so it wins on source order at equal specificity. When
the base and the overrides are in one file at the end of the sheet, the base beats the
layers that come before it instead, and equal-specificity pairs silently flip. That is
what happened during the restructure: the button family moved from the fourth `@use`
to the twenty-second entry of the components block, and the timeline card CTA lost its
padding to `.btn.sm` because `.timeline-live .btn` in `base/accessibility` no longer
came after it.

Two things to keep true if anyone joins these files again.

`.btn.s` stays with the overrides. Main's `.btn.s` was a glass variant that never
touched border or background-color. The rule here has been rewritten to zero the
border and restate the background, so it is an override in all but name. Moved to the
base position it suppresses `.journey-news .btn` and the news card buttons lose their
background and gain a 1px border.

The order of the two files is the contract. Base first, overrides last. A rule that has
to beat the base belongs in the overrides file, and a rule that the base should beat
belongs in the base file, not in a later layer with a longer selector.

Seven states that were pinned dead on main now work, and two values were restored to
main during this stage. The seven are the closed work tab's border, inset shadow and
gradient, and four more recorded in `duplicates.md`. The two restores are the timeline
card CTA's 8px 12px padding, and the story paragraph's authored leading and measure.

A third row belongs on that list, and it is a behaviour rather than a value: the archive
card artwork on the home page. `.archive-art` renders an inline svg as its pre-identity
artwork, and the identity UI hides every child and paints `/images/orpita.webp` instead.
When that hiding rule moved into `components/_archive-art.scss` it lost the
`body[data-ui="identity"]` scope and the `!important` it had on main, and the svg rule two
rules above it still carried `display: block`. At 0,1,1 against 0,1,0 the hiding rule could
never win, so every archive card painted a placeholder document icon over the planet.
Restored in 37908a6 by taking the dead `display: block` off both svg rules, after
establishing that no route, state or variant ever shows the inline svg; verified at 390 and
1280 on all twelve routes against main.

## The data move, and what it costs returning visitors

`content/`, `data/` and `i18n/` became one home on 2026-12-07: six moves, nothing deleted, and
`data/README.md` kept with a note at its top until Amr decides what happens to it. The moves change
no behaviour, and the proof is the built output rather than the source diff.

Two builds of the same commit are identical across all 330 files. Across the move, 326 of the 330
files are identical once the build id, the hashed chunk names and the module ids are normalised. The
four that differ are one JavaScript chunk that holds the same 13 modules in a different order, plus
the three `en/seasons/` files that name it: turbopack numbers modules by path, so a file that moves
gets a new id, and a chunk whose module ids change is written in a different order. Nothing in it is
new or missing. Measured at `dce1ab5` against `9252944`, the same pair the move was built from.

The cost a person pays: returning visitors refetch the JavaScript once, because the chunk name
changes and the browser cannot reuse what it cached. It is a one-time refetch, not a slower page
after that. The same move leaves the stylesheet chunk byte-identical (179,894 bytes), so nothing
about the visual layer is re-downloaded. Both figures come from those same two builds, `9252944` and
`dce1ab5`.
