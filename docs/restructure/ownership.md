# Ownership: one file per component

This stage gives every component's styles a single owner file under `styles/components/`, so a later
edit changes one file instead of hunting through the identity layer and the page folders. A fold moves
declarations; it does not change them. The compiled sheet keeps the same winners afterwards, and the
only thing that moves is which file a rule was written in.

The lane that owns this file is AI 2. AI 3 writes `components.md` in this folder, the frontend agent
writes `duplicates.md`, and nobody edits another lane's file.

## The bar every fold has to clear

1. **Compiled rule identity.** Build the tip the fold starts from, keep that sheet as the baseline,
   then build again after the fold and compare every rule that carries the subject's selector: sheet
   position, declarations and the `@media` block each rule sits in. A rule that moves without its
   media context is not the same rule.
2. **Real-element computed style.** The same built site is compared element by element across every
   route at 390, 768, 899 and 1280. Every captured element must compute the same values afterwards.
3. **Forced declarations.** `!important` is counted in the compiled sheet before and after. A count
   that rises means the fold is not done, even when the other two checks are quiet.
4. **Breakpoint bands.** The guard includes 768 and 899 inside the tablet band, in addition to 390
   and 1280. Keep each moved rule's media condition in the sheet enumeration as well, because samples
   cannot prove every width. For the phase unit, inspect 759 and 760 on either side of its boundary.

For a deletion, use a separate commit before moving its surviving unit. Build its first parent,
enumerate every compiled rule with the subject and its media context, and name the winner of every
deleted property on real elements. Then rebuild after deletion, record the subject-rule count and
total walked-rule count, and verify the deleted declaration copies are gone. The repo guard must
compare identical against that first-parent build. `146ae7d` is the worked example: phase-subject
active rules 3 to 1, all walked rules 1854 to 1852, with both removed copies absent and computed values
unchanged. Counts alone do not prove a deletion safe.

The guard behind all four checks was `scripts/css-computed-snapshot.mjs`, deleted in batch 5 as dead code (see `README.md` in this folder). As documented in
`README.md`, its reference coverage is <!--n:baselineSnapshots-->48<!--/n:baselineSnapshots--> page snapshots: <!--n:baselineRoutes-->12<!--/n:baselineRoutes--> routes at 390, 768, 899 and 1280,
covering <!--n:baselineElements-->17,392<!--/n:baselineElements--> element rows in the saved baseline `tests/css-computed-baseline.json.gz`. Class/id elements use `tag@path` keys, and bare tags use path keys too,
with up to 80 of each tag per route and width. Run time is machine-dependent; the README's estimate
is about 90 seconds including the build, not a fixed property of the guard.

Confirmed harness nondeterminism: the 08:54 capture at `59134e2` recorded `/en/games` at 1280
with `div.wrap` side margins `0px` rather than `90px`; a rebuild and repeat capture agreed, and another
lane saw the same issue on another page. The capture was taken mid-settle. The harness fix landed in
`5273426`: wait for fonts and stable scroll dimensions, then require two reads to agree before using
a capture. Four failed pairs stop the run and preserve both reads. The harness issue is fixed; no
site styling was changed. This supersedes the manual second-capture rule.

What these checks cannot see is reported as unproven, never as unchanged: hover states, JS-driven
states, and rules inside `@media (hover: hover)`, because the element comparison runs without hover
and without the site's scripts. Those folds carry a separate hover pass.

## Forced-declaration measurement

At `a1119e5`, the built CSS contains **19 forced declarations**. Written the way every count in this
file is written from now on, with its denominator: forced declarations in the built sheet, main 551,
tip 19. A bare 19 is a defect, not a shorthand. Count declarations, not selectors:
parse every built CSS chunk with PostCSS and count `walkDecls` entries whose `important` flag is true.
This includes nested media and keyframe contexts, ignores comments and counts a selector list once.
Expanded Sass and minified Next output both give 19. `node scripts/css-audit.mjs` instead reports 21
raw source mentions, including comments at `components/_buttons.scss:307` and
`pages/join/join/_hero.scss:28`. Follow-up for the audit owner: label or correct that source-mention
metric. Nobody changes `css-audit.mjs` during this stage. Historical 19 counts below refer to compiled
CSS, not raw source mentions.

Two source-side numbers exist and neither is a property of the built sheet. `css-audit.mjs` prints 21
raw mentions. A per-selector attribution count, which repeats a declaration for each media block and
each place a mixin emits it, comes out at 31 on the same tree. Use 19 for anything that describes the
build. The 21 and the 31 are attribution aids for answering "which rule carries this pin", and quoting
either as a sheet count is wrong.

## Duplicate-keyframe audit

Measured with `node scripts/keyframes-audit.mjs`, deleted in batch 5. At `d1d747a`: 48 names, 50 source definitions, two duplicated
names. A duplicated keyframe name is replaced wholesale by the later definition, invisible to the
reduced-motion guard. The proof must include compiled definition count and a live keyframe read.
`work-mascot-float` differs: the earlier 50% -3px loses to the later endpoints 0px and 50% -9px. Its
planned deletion should leave 49 definitions and one duplicate. `orpBreath` is the harmless variant:
identical bodies, redundant ownership, retained compiled definition at traversal position 1463 in
`d1d747a`; both copies stay with the hero lane. Counts and positions belong to that tip, not future
builds. The audit script is source inventory, not a substitute for the compiled and live proof.

## Current deferrals

`.work-panel p` is deferred to the element and typography pass. The shared comma list in
`identity/page-theme/_type.scss` sets colour for hero description, step, news and chapter paragraphs
too; choosing its owner means choosing for all of them. The list stays whole and untouched.

## What has moved so far

All of it on the `s23-ownership` lane. Each row is one commit; the subject is the selector whose
ownership moved, "into" is the owner file, and "from" is where the declarations were written before.

| Commit | Subject | Into | From |
| --- | --- | --- | --- |
| `da805f6` | `.nc .im:after` | `components/_story-cards.scss` | `home/sections/_news-cards.scss` |
| `3e9a24e` | `nav .nl` | `components/_site-nav.scss` | `identity/footer-and-navbar/_navbar.scss`, `identity/_nav-groups.scss` |
| `1eaf0ef` | `nav img` | `components/_site-nav.scss` | `base/foundation/_nav.scss`, `home/_desktop.scss` |
| `31a5f0e` | `nav > img` | `components/_site-nav.scss` | `identity/footer-and-navbar/_navbar.scss` |
| `032a627` | bare `nav` | `components/_site-nav.scss` | `base/foundation/_nav.scss`, `base/foundation/_core.scss` (the shared `main, nav, footer` group), `home/_desktop.scss` |
| `9095678` | bare `footer` | `components/_site-footer.scss` | `home/sections/_footer.scss`, `base/foundation/_core.scss` |
| `21765b5` | `html.orp-sh-lock` | `components/_site-nav.scss` | `identity/_nav-groups.scss` |
| `ceaae35` | `.chapter-card` | `components/_story-cards.scss` | `home/story/_journey.scss` |
| `7a3394f` | the `#who-can-join` badge unit (`.role-icon`, `.role-new`, `.role[data-new="true"]`) | `components/_roles-grid.scss` | `identity/glass-tabs/_tab-shapes.scss` |
| `8f7706e` | the hover lift: `.chapter-card`, `:is(.nc, .closing-path, .game-dossier)`, the reduced-motion list | `components/_hover-lift.scss` | `identity/_hover-and-cards.scss` |
| `ec789b7` | `.work-panel` base, reduced-motion, tablet-up and below-tablet blocks | `components/_work-panels.scss` | `home/work-cycle/_accents-and-art.scss` |
| `f5afc3d` | the rest of `.work-panel` (hidden state, `.upcoming`, panel-in and panel-out animations, hover transition) | `components/_work-panels.scss` | `home/work-cycle/_phase-tabs.scss`, `home/work-cycle/_glass-surface.scss`, `identity/glass-tabs/_tab-shapes.scss`, `identity/_join-card.scss`, `identity/_hover-and-cards.scss` |
| `755f3fd` | `.hero10-pause` hover and focus | `components/_hero-pause.scss` | `home/hero/_pause-and-stat-labels.scss`, `identity/_hover-and-cards.scss` |
| `b2805ef` | new owner file for the game dossier, plus its `@use` line | `components/_game-dossier.scss` | `home/games/_details.scss`, `home/games/_detail-schema.scss`, `home/games/_dossier.scss`, `identity/page-theme/_dossier-and-journey.scss` |
| `742f833` | `body[data-ui="identity"] .game-dossier` border | `components/_game-dossier.scss` | `identity/page-theme/_surfaces.scss` line 9 |
| `006ccc0` | `@keyframes orpPanelIn`, and an empty `@include tablet-up {}` block that emitted nothing | `components/_work-panels.scss` | `identity/glass-tabs/_tab-shapes.scss` |
| `6e07d1f` | `body[data-ui="identity"] .game-dossier` background, backdrop-filter, border and box-shadow | `components/_game-dossier.scss` | `identity/glass-tabs/_surfaces.scss` lines 5-16 |
| `0fb3904` | the dossier facts list and metric rows, 7 descendant rules | `components/_game-dossier.scss` | `home/games/_dossier.scss` |
| `e5201e5` | `.workflow::after` backdrop, base plus its tablet-up and below-tablet blocks | `components/_work-panels.scss` | `identity/glass-tabs/_work-panels.scss` |
| the commit that carries this document | `.game-dossier dl` and `.game-dossier dl > div` | `components/_game-dossier.scss` | `home/games/_details.scss` |
| `f82f3a1` | `body[data-ui="identity"] .work-phase:not(.is-active)` | `components/_work-panels.scss` | `identity/closing-cta/_inner-buttons-and-tabs.scss` |
| this commit | `@keyframes orpPanelOut` | `components/_work-panels.scss` | `identity/closing-cta/_inner-buttons-and-tabs.scss` |
| `146ae7d` | the two dead `.work-phase.is-active` copies, `border-color` and `box-shadow` | nothing moves; both are deleted | `home/work-cycle/_phase-tabs.scss`, `home/work-cycle/_glass-surface.scss` |
| this move commit | `.work-phase` root and below-tablet rules, completing the phase unit | `components/_work-panels.scss` | `home/work-cycle/_accents-and-art.scss` |

| this art commit | `.phase-art` plus SVG descendants | `components/_phase-art.scss` | `home/work-cycle/_phase-tabs.scss`, `home/work-cycle/_accents-and-art.scss` |

This phase-art commit moves five writer blocks for `.phase-art` and its SVG descendants from
`home/work-cycle/_phase-tabs.scss` and `_accents-and-art.scss` to `components/_phase-art.scss`.
Root sizing, max-width 759 cropping, root SVG sizing, max-width 759 SVG oversizing and root filter
keep their media contexts and declarations. No hover, forced declaration or identity copy. The panel
compound remains a separate unit until its own commit. At this commit against `a1119e5`: repo guard
identical, 48 snapshots and 17392 elements; compiled forced declarations 19 to 19, hover entries 97
to 97 with context and declarations identical, and 44 component imports matched by name to 44 files.
Supplementary art/SVG computed values agree at 390/759/760/768/899/1280.
What the guard cannot see: animated art paint
and JS state changes; no art animation definition is changed by this fold.

| this panel-art commit | `.work-panel .phase-art`, two tablet-up writers | `components/_phase-art.scss` | `home/work-cycle/_panel-alignment.scss`, `_accents-and-art.scss` |

Panel-art compound: two source writers become one file. Both blocks stay min-width 760 and keep
their order: absolute positioning, width and margin precede the bottom override from 26px to 23px.
The compiler combines them into one min-width 760 block whose bottom is 23px. Against `325f5b4`,
the repo guard is identical (48 snapshots, 17392 elements); art/SVG computed properties match at
390/759/760/768/899/1280; forced declarations remain 19, all 97 hover entries match including context
and declarations, and the unchanged 44 import names still match 44 partials.
No hover, forced declaration or identity copy. The `.h21-stats` pair in panel-alignment stays byte
for byte unchanged. What no snapshot sees: live SVG motion; no animation rule is moved here.

| this season commit | `.season-cycle` plus `.jn .season-cycle` | `components/_season-cycle.scss` | `_phase-tabs.scss`, `_accents-and-art.scss`, join `_hero.scss`, join `_desktop.scss` |

Season-cycle: four source files become one owner. Preserve the root/below-tablet/root/below-tablet
sequence and the qualified join root/desktop-up overrides; each retains its own media condition.
No hover, forced declaration or identity copy. Join `_hero.scss` and `_desktop.scss` are used only
for their season-cycle rules under one-use grants. No other selector in either file is changed. At this commit against `733c341`, the repo guard is
identical across 48 snapshots and 17392 elements; season computed properties agree at
390/759/760/768/899/1280. Compiled forced declarations remain 19; all 97 hover entries match with
contexts and declarations; 45 component import names match 45 partials. The optimizer formerly
combined the desktop join override with `.jn-sec`; after moving it the equivalent season rule is
separate, and `.jn-sec` keeps its original padding.
What no snapshot sees: page scripts that may alter surrounding content; this fold only moves padding
and position declarations and changes no state or motion.

| this mascot-deletion commit | losing `work-mascot-float` 50% -3px definition | deleted, surviving definition stays in `_mascot.scss` | `home/work-cycle/_accents-and-art.scss` |

The earlier mascot keyframes are deleted before moving the unit. Their 50% transform -3px never
reached the built sheet: it keeps one whole later definition, endpoints 0px and 50% -9px. The proof
is one compiled definition before and after, the live join mascot offsets 0/.5/1 with transforms
0/-9/0 at 5.5 seconds unchanged, and the deleted -3px definition absent from the built sheet.
At this deletion against `8643159`, the repo guard is identical (48 snapshots, 17392 elements,
including 768 and 899). Parsed compiled rule/keyframe multisets match: 1990 entries before and
after. The one retained definition shifts from traversal position 201 to 231 as the optimizer
reorders output, but its body and the live animation are unchanged. Compiled forced declarations
remain 19, all 97 hover entries match, and imports are unchanged at 45 matched component names.
The source audit changes from 48 names/50 definitions/two duplicates to 48/49/one duplicate,
`orpBreath`, still left with the hero lane. Reduced motion makes this invisible to the static guard.

| this mascot move | `.work-mini-mascot`, canvas descendants, qualified heading copies and surviving keyframes | `components/_work-mini-mascot.scss` | `_accents-and-art.scss`, `_mascot.scss`, games `_details.scss` |

Mascot unit: three source writers become one owner, preserving root animation, reduced-motion reset,
later duration override, mobile sizing and qualified heading overrides in compiled source order.
Only mascot lines in games `_details.scss` are touched. No hover, forced declaration or identity
copy. The surviving whole keyframe definition moves with the unit; no losing definition can follow
and replace it. What no snapshot sees: the live float, proved separately through compiled definition
position/body and the live 0/.5/1 offsets, 0/-9/0 transform values and 5.5-second duration.
Against `9139195`, the repo guard is identical (48 snapshots, 17392 elements). The one compiled
definition moves from traversal position 231 to 1795, with the same full body and no later definition.
Live timing and keyframes match. Supplemental all-computed checks agree at
390/759/760/768/899/1280 after pausing each float at the same 1000ms timeline position; unfrozen
reads differ in animation progress and are not evidence of a style difference. Forced declarations
remain 19; all 97 hover entries match; 46 component import names match 46 partials.

The lane also takes fast-forward merges of the lead's integration branch. After every merge the
`@use` block in `styles/globals.scss` is checked **by name** against the directory listing and against
the built sheet, never by count alone: a count can agree while a name is wrong.

At `742f833`: 37 `components/` `@use` lines for 37 files, sorted name lists identical, every partial's
classes present in the built sheet, `!important` 19, and the element comparison identical against a
baseline built at the tip the last fold started from.

At the commit that carries this document: 41 `components/` `@use` lines for 41 files, names identical
by sorted diff, `!important` still 19, hover selector sets unchanged at 93 entries and 80 unique
selectors, and the element comparison identical against a baseline built at `1be1fa9`. That tip was
itself a real merge commit of the lead's branch rather than a fast-forward, because this lane had
commits of its own by then.

## What no snapshot can see, per fold

One sentence per fold, naming what a move changes that the element comparison cannot observe, and the
evidence that covered it instead.

- `006ccc0`, the panel-in keyframes: nothing the comparison can see, because the block is top level
  with no media context and its text is unchanged, so the evidence is the sheet diff - gone from one
  index, present at another, byte-identical - plus the frozen-animation element comparison.
- `6e07d1f`, the identity surface rule: the declarations only apply under `data-ui="identity"`, and a
  hover or scripted state on the dossier would not show. The dossier has no hover state of its own;
  the shared hover list in `identity/_hover-and-cards.scss` is untouched and stays the remaining
  writer.
- `0fb3904`, the facts and metric rules: `dt` and `dd` carry no class, so the element comparison skips
  them completely and cannot be cited for them. The evidence is a direct probe of every element inside
  `.game-dossier` - 29 elements per band on the home page, 87 across the three bands, every computed
  property, `dt` and `dd` included - identical before and after the fold.
- `e5201e5`, the workflow backdrop: `.workflow::after` is a pseudo-element, and the comparison sees the
  element, not the pseudo-element's own box. The three blocks are byte-identical in the sheet and only
  their index changed, which is all a pseudo-element's paint depends on.
- the commit that carries this document, the `dl` rules: `dl`, `dt` and `dd` again carry no class, so
  the same dossier probe is the evidence, and it is identical before and after.

- `f82f3a1`, the identity copy of `.work-phase:not(.is-active)`: it only applies under
  `data-ui="identity"` below 760 pixels, so the element comparison can only speak for the pages that
  render a work phase there. The specificity claim is carried by the sheet - the selector is present
  verbatim in the 759 band with its declarations, outranking the two neighbours - and the emptied
  `@include below-tablet` wrapper in the identity file was removed on a sheet diff that shows nothing
  else moved.
- this commit, the panel-out keyframes: nothing the comparison can see. Top level with no media
  context, text unchanged, proved by a sheet diff that shows the block gone from one index and present
  at another, byte-identical.
- `146ae7d`, the two dead `.work-phase.is-active` copies: nothing at all, because they never won a
  declaration. Both sat in the 759 band only, and every property they set - `border-color` and
  `box-shadow` - is set again by `components/_work-panels.scss` later in the same band at the same
  0,2,0. The evidence is the resolved order read out of the compiled sheet at 390 and 759, where both
  rules appear only as beaten candidates, plus the element comparison, identical with the deletion
  stashed and restored.

## Named limits of the mascot proof

- **Animation-time comparison.** The supplemental mascot comparison pauses every animation at a
  fixed 1000ms. Unfrozen reads differ by which animation time they catch and were discarded as
  evidence, not used to establish equivalence. The fixed-time comparison establishes matching
  computed values at that sampled time, not a visual comparison of every frame.
- **Canvas graphic.** The canvas graphic is not visually claimed: scripts and images are blocked in
  the static capture. The float proof rests on the compiled definition plus the live keyframe and
  timing read. The static phase-section image establishes layout and readability, not canvas paint.

## Exceptions, and why they are exceptions

### Phase unit move after `146ae7d`

The root `.work-phase` leads the phase section, before the below-tablet rules. Moving it after those
rules would overwrite their idle background and border-color below 760. The build combines the two
adjacent below-tablet `.work-phase` rules into one, dropping earlier losing declarations; this is
compiler output, not a hand edit. Walked rules change from 1852 to 1851. The root declarations remain
identical, the media condition remains max-width 759, and the repo guard compares against `146ae7d`.
The JS active-state toggle and its transition remain outside the static guard; no hover selector is
changed by this move. Against a post-deletion `146ae7d` capture, the repo guard is identical across
48 snapshots and 17392 elements. Compiled `!important` remains 19 to 19, the 97 hover-rule entries
including their media contexts and declarations match, and all 43 component `@use` names match the
43 partial filenames. A supplementary all-computed-property check of all three phases also agrees
at 390, 759, 760 and 899; it supplements, rather than replaces, the repo guard.


### The two-subject list split at `742f833`

`identity/page-theme/_surfaces.scss` line 9 held one rule with two subjects:

```
body[data-ui="identity"] .game-dossier, body[data-ui="identity"] .role-icon { border: 0; }
```

The dossier half is ours; the role icon is not, and a file named for the dossier should not own
another component's border. The rule was therefore split rather than moved whole.

The usual rule is that shared lists stay whole, because splitting one changes what the other
selectors in it see. This split was safe for a specific reason: both halves were single-subject, both
sat at the same sheet position at the same specificity (0,2,1), and after the split each selector
still sits alone at that specificity with nothing else in the sheet targeting either subject at that
specificity or higher. So neither subject's cascade moved. The compiled sheet went from 1968 to 1969
rules: one rule added, none lost.

Where the halves live now: `body[data-ui="identity"] .game-dossier { border: 0 }` is at the end of
`components/_game-dossier.scss`, top level with no media block, and
`body[data-ui="identity"] .role-icon { border: 0 }` stays in `identity/page-theme/_surfaces.scss`,
next to a comment naming the other half and where it went. A later reader should not read the split as
an oversight; this paragraph is the reason it is shaped that way.

### The same split again at `6e07d1f`

`identity/glass-tabs/_surfaces.scss` held the same pair of subjects as line 9, this time carrying the
dossier's identity background, backdrop-filter, border and box-shadow:

```
body[data-ui="identity"] .game-dossier, body[data-ui="identity"] .role-icon { ... }
```

It was split the same way and for the same reason: the dossier half moved to the end of
`components/_game-dossier.scss`, after the border rule from `742f833`, and the `.role-icon` half stayed
in place with a comment naming the other half. Both halves are single-subject at 0,2,1, before and
after, so neither cascade moved; the sheet's rule count did not change, because the dossier half landed
next to the dossier border rule and the minifier folded them into one rule.

### Folds that need a same-element competitor to move with them

A fold cannot always take one selector. Where another rule lands on the same element and wins by order
at equal specificity, moving our selector alone changes the winner, because the position in the sheet
was doing work. In that case the competitor moves with it, in the same commit, and the fold names the
competitor.

An ordinary fold moves one selector into its owner file. A unit move moves the selector together with
whatever else decides the same element: the competitor that outranks it, the rule it shares its
declarations with, the forced-declaration list it sits in, or the media block that carries its
behaviour. The test is simple - if moving the selector on its own would change which declaration wins,
or would write the same declaration twice, it is a unit move and the neighbours travel with it.

Four kinds of dependency show up, and a fold should say which one it is:

- **A same-element competitor.** Another selector lands on the same element at the same specificity and
  wins on order. Both move, or neither does.
- **One rule, several subjects.** The selectors share a single declaration block, so moving one and
  leaving the rest behind writes the same declarations twice in two places.
- **A forced-declaration list.** The selectors share an `animation: none !important` or similar under
  `@include tokens.reduced-motion`. Splitting the list puts a second forced declaration in the sheet for
  one effect, which the forced-declaration check exists to prevent.
- **A shared media block.** The selectors share one `@media` guard and the guard is the behaviour; move
  one without the block and it lands in a different context.

Examples:

- `.work-heading` needs `.how-heading`. They land on the same element, and `.how-heading` in
  `home/games/_details.scss` beats `.work-heading` on order at equal specificity, so a fold that moved
  `.work-heading` alone would hand the heading back to the competitor's declarations. `.work-heading`
  also shares one rule with `.roles-heading` in `home/story/_archive-previews.scss` -
  `padding-left: 0; text-align: left` - while their per-selector rules sit in
  `home/work-cycle/_phase-tabs.scss`, `home/work-cycle/_accents-and-art.scss`,
  `components/_roles-grid.scss` and `components/_elements.scss`. So that fold is a same-element
  competitor plus a shared rule, and the three files it touches are one commit.
- `.gp-id h1` needs `.gp-icon`, `.gp-meta`, `.gp-banner`, `.gp-summary`, `.gp-bar i` and
  `.gp-records li`: all seven sit in one `@include tokens.reduced-motion` block in
  `pages/game/ratings/_records.scss` that sets `animation: none !important`. That is the
  forced-declaration shape, and the note in `components/_elements.scss` already records why `.gp-id h1`
  was left in place.

To file a later fold here: name the competitor or the neighbours, give the file and line where the
competitor wins or the rule they share, say which of the four kinds it is, and show that the winner and
the forced-declaration count are unchanged afterwards. A fold that carries a competitor with it is not
an exception to the one-subject-per-commit rule; the pair is the subject.

### A copy that wins on specificity, not on order

The identity layer sometimes writes the same declaration our owner file already writes, scoped to the
identity pages. `body[data-ui="identity"] .work-phase:not(.is-active)` is that shape: it sets
`background: $c-white-06`, which `components/_work-panels.scss` also sets, but at 0,3,1 against our
0,2,0, so it wins on specificity and not on order.

A fold like that carries the whole selector across rather than merging the declaration into ours,
because merging would drop the scope and the specificity with it. The sheet then shows the two
declarations folded into one rule carrying both selectors - `.work-phase:not(.is-active),
body[data-ui=identity] .work-phase:not(.is-active)` - which is correct: in a selector list each
selector keeps its own specificity, so the identity one still outranks `.work-phase` (0,1,0) and
`.work-phase:not(.is-active)` (0,2,0) in the same 759 block, and the element comparison stays identical.

The rule to carry forward: when a fold moves a copy that outranks the owner's own rule, prove the
specificity still wins in the sheet at the new position, not only that the page computes the same value.

### Declarations that were already losing

A rule that moves later in the sheet can start winning a fight it used to lose. In `0fb3904` two
declarations did exactly that: `.game-dossier dt { color: $c-violet-66 }` and the colour inside
`.game-dossier dd`. Both were already losing to `components/_typography.scss`, which sets those colours
and sits earlier in the source order, so carrying them into the dossier owner would have changed the
rendered colour. They were dropped, with a comment in place of each, and the element comparison stayed
identical. A fold may drop a declaration that provably never wins; it may not change a value that does.

### Lists that stay whole on purpose

Some lists name subjects owned by different files: the reduced-motion list, the closing-CTA border
list, the hover list `:is(.nc, .closing-path, .game-dossier)`, and the hover list
`:is(.work-tab, .role, .gt, .chapter-card, .hero10-pause)`. Splitting those would change the cascade
each subject sees, so they stay where they are and are counted as remaining writers of every subject
they name.

### `html` and `body` keep two writers each

`html` keeps a reduced-motion override in `base/_accessibility.scss` next to its own rules, and `body`
keeps `min-height: 100vh` in `base/foundation/_core.scss` while `identity/page-theme/_surfaces.scss`
owns its surfaces. Both are recorded as intentional, not as unfinished folds.

## What is still open

One list now: what a fold cannot finish without the full guard. Everything that stood here as
outstanding at the merge is either closed below or moved here with the reason it is still work.

### Held, with the reason

- **The `.work-phase` border shorthand.** Quoted from this file: "The border remains
  `border: 1px solid var(--line)`: pending substitution makes its CSSOM longhands empty, so do not
  split the shorthand." Held until that substitution pass lands. Related and also held: every
  active-phase rule is inside max-width 759, so at 760 and 899 the phase collapses to `*` plus one root
  `.work-phase` rule. That is a finding about the sheet, not missing evidence; the active/idle surface
  unit lives below that boundary and was checked at 390 and 759.

### Closed on `s28-ownership`

Two commits, both pushed, both off `main`. The rule behind each line is that a rule gets one owning
file; where a list names subjects owned by different files, the list stays whole and the file it lives
in is named as the owner, which is the exception this file already records.

| Item as it stood | Closed by |
| --- | --- |
| **The role-icon badge rules** (`identity/glass-tabs/_tab-shapes.scss` for `.role-icon`, `.role-new`, `#who-can-join .role .role-icon`) | `7a3394f`: all four rules, plus `#who-can-join .role[data-new="true"]`, moved into `components/_roles-grid.scss`, the owner of every `#who-can-join` rule. They sit above the rules already in that file, so each keeps its order against them, and no other file sets `position` on `.role-icon`. The identity partial is deleted and its `@use` removed. |
| **`.chapter-card` hover** | `8f7706e`: the transition and the `translateY(-2px)` lift moved with the rest of `identity/_hover-and-cards.scss` into `components/_hover-lift.scss`. |
| **`.game-dossier` hover** | `8f7706e`: same commit. `:is(.nc, .closing-path, .game-dossier)` stays whole, as the exceptions list requires, and `components/_hover-lift.scss` is its single owner. The dossier no longer has a writer of its own properties in the identity layer. |
| **`.work-panel p`** | Closed as a recorded exception, no move. Its colour is one selector in the shared comma list at `identity/page-theme/_type.scss:8` (`.hero9 .h9-desc, .work-panel p, .step p, .nc-copy p, .chapter-card p`), which this file already lists under "Lists that stay whole on purpose": choosing an owner for `.work-panel p` alone means choosing for five subjects. That file is the named owner of that one declaration; the size and margin rules in `home/work-cycle/_phase-tabs.scss` and `_accents-and-art.scss` belong to the element and typography pass, not to ownership. |
| **The shared button border list** | Closed as a recorded exception, no move. `identity/closing-cta/_inner-buttons-and-tabs.scss` is down to `:is(main, header, nav) :is(.gt, .h21-stats, .hero10-pause, span.btn.sm) { border: 0 }`. It is one rule with four subjects owned by different files, and it is the same list that gives the gallery tile `border: 0` in every state, so splitting it would move the `.gt.on` question into four files. Named owner: that file. Tied to the `.gt.on` question in `README.md`. |
| **Writer counts** | Closed as a procedure, not a task: counts are re-measured at the tip each group starts from and stamped with it. They are not an open item; a count carrying an older tip's stamp is a stale number, and the rule is to re-read it, not to carry it. |

### Outstanding, with what remains

Nothing is outstanding. The last item, the story and journey group, closed on `s30-story`; see below.

### Closed on `s30-story`

One commit, pushed, off `main` at `b8c9047`. `home/story/_journey.scss`, `_timeline.scss`,
`_archive-previews.scss` and `_news-cards.scss` folded into `components/_journey-news.scss`,
`_timeline.scss` and `_story-cards.scss`, each file's block placed above the rules already in its
owner so its order against them is the one it had. `_article-buttons.scss` stays, the only page-layer
file left in `home/story/`.

The guard was the full computed snapshot: 12 pages at 390, 768, 899 and 1280, 17,488 styled elements,
identical before and after. Getting there took three folds, and two are worth recording because they
are the page-before-component trap this item was held for:

| What flipped | Why | How it closed |
| --- | --- | --- |
| `.journey-news .news` margin reset and phone grid | In the component layer they came after `pages/game/_news.scss` and beat `.gp-news .news` at equal specificity, which collapsed the game page's news cards from a 360px column to three 111px ones | `pages/game/_news.scss` now writes `.gp-news.journey-news .news`, naming the block's own two classes, so the page keeps its values |
| `.journey-news` top margin at 390 | Moved, it came after the home page's own top margin for the story news block and lifted it from 40px to 56px | The rule went back to the page layer, `home/story/_article-buttons.scss`, with the reason written where it lives |

Both are recorded in the files themselves, not only here.

## The `.workflow:before` and `.work-glass` group

Folded to one owner, `styles/home/work-cycle/_glass-surface.scss`, from four files:
`home/work-cycle/_phase-tabs.scss` (base geometry and the phone band),
`home/work-cycle/_glass-surface.scss` (the paint), `identity/glass-tabs/_timeline-and-join.scss`
(the identity glow) and `identity/glass-tabs/_tab-shapes.scss` (the off switch). Order and media
context are unchanged: eight rules before the fold, the same eight in the same order after it.

Two declarations were removed as dead, proven in the compiled sheet rather than by source reading:
`background: $c-violet-10` and `filter: blur(85px)` on the `.workflow:before` base. At 390, 759, 760,
768, 899 and 1280 the computed `::before` background is the identity glow `rgba(168, 155, 200, 0.04)`
and the computed filter is `blur(55px)`, both from later rules that win on specificity or on order.
Nothing else in the unit was deleted.

The finding this fold records: **the glass surface never paints anywhere.** `.work-glass` and
`.work-glass-backdrop` carry `display: none` unconditionally, from a rule that sat last in the sheet
with nothing after it contesting the property, and only `/en/join/` carries the markup at all. Both
elements measure 0x0 with `display: none` at every width tested. So the fold is justified by the
cascade alone: no pixel or box proof is possible on a display:none subtree, and none is claimed. The
sculpted glass surface the file comment describes has not been on screen. Whether it is deleted is
Amr's call, not this queue's.

The placement is settled: the lead accepted one owner, with those two identity-layer rules parked
in the home-layer file and commented there as such, so the next reader meets the reason where the
rules live instead of in a commit message. The cascade is identical either way, because the glow
wins on specificity and the off switch has nothing contesting it.

## What the source audit proves, and what it does not

A source-level walk of every commit from `da805f6` to `15f6e8e` compared each rule's subject, its
media context and its own forced declarations before and after. It found no declaration that moved to
a different selector, none that changed media context, and no moved selector that gained or lost a
forced declaration or changed specificity. What it proves is exactly that: subject identity, media
context identity and per-selector pin identity. Sheet order is not computed at source level and mixins
are not expanded, so true winning is not proven in general. What is proven is the set of properties
that decide winning on a moved rule, plus the three cases where a value actually changed and the
before-tree was read by hand: the hero pause border colour, the chapter-card surface, and the nav
entrance animation. Treat a clean result as covering those properties and no more.

Two selectors this lane moved are applied by runtime script rather than by markup: `.work-panel.orp-ghost`
(the class is added in `identity-src/home/work-tab-motion.ts`) and `html.orp-sh-lock`. The guard blocks
scripts, so no snapshot ever puts the page in either state. A green guard is silent on them, not green:
their rules can change and every snapshot will still agree with itself. How the guard handles them, a
script-driven state check or a written exception in `docs/restructure/README.md`, is the guard owner's
item. This note is the record of the gap, not a second check.

## A removed key is a question, and the markup read answers it

A key that disappears from the compiled sheet is not by itself a regression. Two rules paint nothing
at all, and deleting them is a cleanup: `.pill b:before` and `.scroll:after`. No built page carries
either class token; the scroll classes that do exist are `dossier-scroll` and `timeline-scroll`. Those
rules were already painting nothing, so a vanished key was a vanished rule, not a vanished box.

A key-set diff cannot tell those two apart on its own: a key that stops existing and a key that stops
painting look identical in a set difference. The classification is the markup read. When a key
vanishes, the first question is which built pages carry the selector's subject, and the answer decides
whether there is a regression to report or a cleanup to record.

## A duplicate is only dead if the surviving rule wins over it

Two rules with the same specificity carrying the same declarations are not interchangeable. The later
one wins. Deleting the later rule and keeping the earlier one changes the computed value, even though
the declarations matched and the diff looks like a no-op.

So an already-losing-copy claim has to name the rule that beat it. Same declarations at the same
specificity is not the same as losing; a claim that does not name a beater, with an equal or better
computed result on the element in the state the rule applies to, is a suspect, not a settled deletion.

## Writing a forced-declaration count

Give the pair with its denominator: forced declarations in the built sheet, main 551, tip 19. Never
quote 19 alone, and never present it as the fold bar. The fold bar is per selector: did this fold remove
a forced declaration that was winning, and which selector was it.

The 19/31/21 labelling above still stands underneath: 19 is the tip's compiled count, 21 and 31 are
source-side attribution aids, and none of them is the fold bar. The `19 to 19` comparisons earlier in
this file are single-tree counts at the commits named, not main-to-tip pairs, and they are not a bar
either.

## Harness: a hover read needs a hover-capable pointer

In a plain headless browser `matchMedia('(hover: hover)')` is false, so every rule inside
`@media (hover: hover)` is inert and a pointer moved over the element produces no hover value at all.
The reads here use Chrome's launch flags (`--blink-settings=primaryHoverType=2,availableHoverTypes=2,
primaryPointerType=4,availablePointerTypes=4`), and every row logs `(hover: hover)` and
`(pointer: fine)`, plus a min-width sanity check: at 390 every `min-width` query must read false and at
1280 every one must read true. A row whose checks fail is unmeasured, not a value.

We never used CDP media emulation. One earlier pass on the hero pause ran before the flags, on a plain
headless launch: 8 rows, one selector, two builds, two widths, two states (hover and focus-visible),
reading color, border-color, box-shadow, transform, background-color, outline and opacity in each.
Those rows were taken without a hover-capable pointer. They are withdrawn as hover values and are not
reopened as defects, because they are like-for-like comparisons between two builds. Nothing in this
record implies a hover-capable pointer was present in them, and no row from that pass is relied on in
any table, doc or report here.

The stage-1 hover-set comparisons parsed `@media (hover: hover)` blocks out of the source. Those are
structural facts about the stylesheet, not measurements.

## Page height: the median of three

A page height is the median of at least three reads on the same build, with the spread next to it. A
row whose spread is over about 2px is quarantined: it is not reported as a difference and not used as
evidence. The same page can differ by more than 70px between two loads of one build.

Open and unattributed: `/en/` has an intermittent page-height band. At 390 one build read 5272 and
5349 on consecutive loads, and the same band appeared at 768 and 899 across builds. It is not
attributable to any section: the section stack and the hero's own boxes were identical in every load.
Treat single reads of `/en/` height as unmeasured.

## The hero pause, and why the pin did not reach it

Main's hover and focus-visible on `.hero10-pause` compute the rest colour, `rgb(210, 211, 218)`. The
identity pass pinned `color: var(--mute) !important` over the authored violet, so the button's hover
never showed its own colour; that inert state is main's behaviour and deliberate. The pin is gone from
the tip, so the same computed result is written as a real rule in `styles/components/_hero-pause.scss`,
both arms, with no forced declaration.

The same pin does reach `.ticker-toggle`: that element's rest state computes border-color
`rgba(255, 255, 255, 0.25)`, the pin's literal. One pin selector, two subjects, and it wins on one and
not the other. That is why reading main's sheet suggested a suppression on the hero pause that the
element itself never showed. `.ticker-toggle` is `display: none` in the built sheet with no media block
giving it another display, so it never renders at any width and its hover rules paint nothing on either
build.

`.game-dossier` is a `div` with no tabindex, so it cannot receive keyboard focus and its
`:focus-visible` rule cannot be reached without forcing the state. It closes as a written exception,
not as a measured delta.

## Still single reads, therefore quarantined

The join baseline in the glass-fold record (5180/4119/4141/4368) and the lantern interval pair
(4838/4879) are single reads. Under the median-of-three rule above they are quarantined: the join
baseline is not settled evidence and the glass-fold before-state needs a three-read re-measure before
that line is relied on.

## The earlier reflow rows, withdrawn

The page-height deltas reported earlier for the three routes did not survive the median-of-three
protocol. Both sets are kept here, because the correction is the record and a quietly replaced number
is worse than a wrong one.

What was claimed: lantern -41/-30/-30/-30, join -31/-30/-33/-30, home +2/+3/+4 with -34/-35 on tablet.
What the protocol produced, tip minus main, medians of three reads per build per width: lantern
-118/-107/-107/-35 with zero spread at every width; join -108, -30 (quarantined, main spread 76),
-33, -30 (quarantined, main spread 5); home -81, -113, -113, +1 (quarantined, main spread 5). The old
numbers cannot be reproduced on this pair with this harness, and the pair they were taken on is not
recorded.

Even where a row is tight, a page height is a whole-page delta and carries every lane's changes, so it
cannot attribute a fold. Where a fold needs proving, the proof is the keyed structural diff and the
per-element ancestor boxes, which were stable.

## Harness dependence is open

The same build measured 77px apart under two harnesses at `/en/` 390: 5276 under one and 5353 under
another, three reads each, zero spread each. That is harness dependence, not load noise, and it is
larger than anything our folds changed. No page-height number counts as evidence here until its
harness is named in the row, and even then only as a whole-page delta.

## The deletion table, 21 rows

Measured on tip `2cece57` against main `2d322c6`, 1280 unless a row says otherwise, mode A stylesheet
injected, fonts settled by awaiting `document.fonts.ready` on every row (status `loaded`), launch flags
on, hover rows confirmed `:hover` true in-page. No page-height number appears in this table.

Definition: 21 rows under the occurrence definition, which counts how many times a declaration appears
for a subject, so a duplicate removal is visible. Stage-1's figure of 20 is superseded: the audit
output that produced it no longer exists, and the set definition cannot see a duplicate removal at all.
The two rows that separate the two definitions lead the table because a count going from 2 to 1 is
exactly the case where the surviving copy has to be shown to win.

The two separating rows.
- `742f833`, `body[data-ui="identity"] .game-dossier`, `border: 0`, count 2 -> 1. Surviving copy
  `styles/identity/page-theme/_surfaces.scss:10` at the parent. Computed `border-top-width` 0px on
  main and 0px on the tip. Inert duplicate: the surviving copy already carried the value.
- `9095678`, `footer`, `color: var(--mute)`, count 2 -> 1. Surviving copies
  `styles/components/_site-footer.scss:6` and `styles/home/sections/_footer.scss:7` at the parent.
  Computed `color` rgb(210,211,218) on both. Inert duplicate.

The remaining rows, each with the rule that beat it at the parent commit.
- `58e312e`, `.workflow:before`, `background: $c-violet-10`, beater `_glass-surface.scss:6`; computed
  `background-image` identical. `filter: blur(85px)`, beater `_glass-surface.scss:7` (blur(55px));
  computed `filter` blur(55px) on both.
- `9139195`, `@keyframes work-mascot-float` 50%, `transform: translateY(-3px)`, surviving definition
  `_mascot.scss:17` (translateY(-9px)). Keyframe row, not an element read: the compiled sheet carries
  exactly one `@keyframes work-mascot-float` on each side, so the duplicate name was replaced wholesale
  and the surviving definition is what animates.
- `146ae7d`, `.work-phase.is-active`, `border-color: $c-purple-19` and `$c-purple-21` inside
  `@include below-tablet`, beaters `_glass-surface.scss:46` and `_phase-tabs.scss:82`. Measured at 390
  where the context applies: computed `border-top-color` rgb(245,240,248) on main and on the tip,
  `border-top-width` 0px both.
- `0fb3904`, `.game-dossier dt` `color: $c-violet-66` and `dd` `color: $c-purple-39`, beaters
  `_dossier.scss:33` and `:38`; computed rgb(210,211,218) and rgb(245,240,248) respectively, equal.
- `6e07d1f`, `body[data-ui="identity"] .game-dossier`, `background`, `border: 0`, `box-shadow: none`,
  `backdrop-filter` and `-webkit-backdrop-filter`, beaters `identity/glass-tabs/_surfaces.scss:7, :14,
  :15, :12-13`. Computed with `data-ui="identity"` set on both builds: background-image identical,
  border-top-width 0px, box-shadow none, backdrop-filter blur(22px) saturate(1.15). The `-webkit-` pair
  is not an independent read: it is the same declaration block as `backdrop-filter`, which read equal.
- `755f3fd`, `.hero9 .hero10-pause:hover`, `border-color: $c-violet-31`, beater `_hero-pause.scss:27`
  ($c-violet-80); real pointer hover, `:hover` true; computed border-top-color rgb(210,211,218) on both
  after `200f4ce`. Restored, verified equal.
- `ceaae35`, `.chapter-card` `background: linear-gradient(140deg, ...)` and `border: 1px solid
  var(--line)`, beaters `_story-cards.scss:7` and `:10`; computed background-image identical,
  border-top-width 0px both.
- `032a627`, `nav` `-webkit-backdrop-filter`/`backdrop-filter`, `background`, `border`, beaters
  `_site-nav.scss:6-9`; computed backdrop-filter blur(26px) saturate(1.2), background-image none,
  border-top-width 0px, all equal.

Result: no row is a suspect. Nine deletions, ten replacements, two duplicate removals. Every measured
row computes identically on main and the tip, the duplicate rows removed a copy rather than a winner,
and the one row that cannot be read on an element is a keyframe whose surviving definition is unique in
the compiled sheet on both sides.

## Cross-check against the other lane's dead-rule list

Eight real subjects are dead on main and alive on the branch: the `.work-tab[aria-expanded=true]`
family, `.timeline-orb:after`, `.journey-title`, `.role:hover .role-icon`, `.gt.on`.

The intersection with the deletion table is empty, and that empty intersection is a result rather than
an absence: duplicate deletion and prefix-stripping were two independent risk classes that were
predicted to collide, and they did not overlap. A negative finding that is not written down gets lost
and re-litigated six months later, so it is written down here.

Per subject: no writer of `.work-tab`, `.timeline-orb`, `.journey-title` or `.gt.on` was deleted by
this lane, and zero removed lines mention any of them in our styles diffs. `.work-tabs.scss`,
`_timeline.scss` and `styles/home/games/_details.scss` are the other lane's and untouched here.

The one subject overlap is `.role-icon`, and it is not a deletion. `6e07d1f` and `742f833` split a
shared selector list, `body[data-ui="identity"] .game-dossier, body[data-ui="identity"] .role-icon`,
into two rules; the `.role-icon` half stays in the identity block with the same declarations,
`box-shadow: none` and `border: 0`. A split, not a removal, and it produces no row.

`.game-dossier` and `footer`, the two separating rows, are not on the other lane's list, so the two
lanes are not describing the same event.

## The hero pause: mechanism, candidate, and the standard that decides it

The section above describes the restore as settled. It is not, under the standard now in force: intended
behaviour works, and working behaviour is preserved. A rule that was dead on main and works on the tip
is reported as now working with its computed value, not pinned back. So the restore in `200f4ce`
(cherry-picked onto `s19-rewrite` as `645c617`) is a candidate for reversion and the decision is with the
lead. Nothing in the tree changes until that answer lands.

The mechanism, recorded as a candidate until confirmed against a read, names both winning rules.
- Colour: `body[data-ui="identity"] .hero10-pause, body[data-ui="identity"] .ticker-toggle`,
  `styles/identity/_page-theme.scss:87-90`, identity-prefixed, `color: var(--mute) !important` and
  `border-color: $c-white-40 !important`. It beats the authored
  `.hero9 .hero10-pause:hover { color: #e6dcff; border-color: #c9b2ff66 }` on importance alone: same
  specificity (0,2,1), and the pin is `!important`.
- Border colour: not the pin. `body[data-ui="identity"] :is(main, header, nav) :is(.gt, .h21-stats,
  .hero10-pause, span.btn.sm)`, `styles/identity/_closing-cta.scss:154-158`, `border: 0 !important`,
  specificity (0,2,2) against the pin's (0,2,1), both important. A border shorthand resets border-color
  to currentColor, and currentColor is the pinned grey, which is why the button computes
  rgb(210,211,218) rather than the pin's own rgba(255,255,255,0.25).

That is also why the pin behaves differently on two of its own subjects: `.ticker-toggle` sits in `div.mq`
immediately after the header, outside `main`, `header` and `nav`, so the `:is(main, header, nav)` border
reset never matches it and its border-colour keeps the pin's literal.

On the evidence this is the same class as `.role-icon`, `.journey-title`, `.work-tab` and `.gt.on`: an
identity-prefixed forced rule outranking an authored state rule. It is not a fifth class.

Scope check from our own audit, for the standard's third clause: across the 37 non-merge commits walked,
zero media-context changes were found, so no rule of ours moved into or out of a breakpoint.

## Height is retired as a channel

Page height is not evidence here. It survives only as a smoke alarm with a generous threshold, and any
real question is answered at element level.

The evidence, not just the verdict: the same commit `bb199b9`, clean tree, Discord request blocked and
fonts settled, read `/en/games/the-last-lantern/` at 4879 on both main and tip at 12:37, and read the
tip at 4838 at 12:42. Nothing in the tree changed between those reads. Every height number earlier in
this file is withdrawn, including the reflow rows, the attribution numbers and the join and home
deltas.

The summary to carry: every real finding came from an element read or a source-level list pointing at
an element, and every height number dissolved into the environment or could not be reproduced. Measure
the thing that has an identity.

Two environment dependencies are worth naming because they caused false rows today. The footer's
Discord card is filled by a network fetch that lands on some loads and not others, which moves the
footer by about 77px at mobile and about 5px at desktop; page height is unmeasurable until that request
is blocked or stubbed. And a section can vary between sessions with nothing blocked or dirty, which is
what the lantern read above shows.

## A bisect leaves the tree on someone else's commit

`git bisect` checks out commits and builds them. A read taken afterwards, with `out/` untouched, serves
the last bisected commit rather than the branch, and nothing about the pass looks wrong: it is blocked,
fonts settled, and the tree is clean at `HEAD` because `bisect reset` restored it after the build.

That is how one pass here looked clean while serving `77c3edc` instead of our tip, and produced zeros
that contradicted a read twenty minutes earlier. The guard is mechanical: run `bisect reset` before any
read meant to be about this branch, and check the build's timestamp against the commit being measured.
This is a property of the tool, not a mistake by one person; it will catch the next reader too.

## Stability across loads is not a guard

A number that repeats across three loads in one session says only that the environment behaved the same
way in those reads. Two claims today were made on exactly that basis and both were the environment:
`gp-news` at -40.86, and the `82fe4dd` footer read at -4.86. What makes a number safe is that the
dependency able to move it has been blocked, not that the reads agreed with each other.

A correction is kept here rather than tidied away: the -40.86 on the lantern route was first attributed
to the footer's Discord card because the two numbers were close in magnitude. It was not the card; the
delta sits in `section.gp-news`, and it appears and disappears between sessions on one build. Attributing
by near-equal magnitude is the same error as the footer closure, and the record is more useful with it
visible.

## Record the build's own commit, not the shell's HEAD

A build should carry the commit it was made from, stamped by the build itself, and a read should quote
that stamp. `git rev-parse HEAD` in the shell is not the same thing: during a bisect the shell reports
the branch while `out/` still holds the last bisected commit, and the pass looks clean because the
tree at HEAD is clean. The stamp is the only value that cannot drift from the artifact.

## A declaration comparison cannot see the subject set

Comparing declarations as counted property-value pairs proves that no value changed for a given
selector. It cannot see a change in which elements the selector matches, and a split is exactly that
operation: one rule becomes two, and if one half keeps an identity prefix while the other drops it,
every declaration is identical while the rule covers a different set.

So a split has to be checked at the computed level, on the rest state and on the state the selector is
about. Ours was safe for a reason the diff could not show: `#who-can-join .role .role-icon` carries an
id, so it outranks `.role:hover .role-icon` whether or not either side is `!important`, and dropping the
`!important` in the split changed nothing at rest or on hover on either build. That was known only
after reading the computed values, which is the guard, not the reassurance.

## Two states recorded as findings, not as fixes

Both are written down so a later reader neither rediscovers them nor "fixes" them by accident. They are
different in kind, and the difference is stated rather than smoothed over.

`.gt.on` border-colour. Measured by this lane: `body[data-ui="identity"] :is(main, header, nav)
:is(.gt, .h21-stats, .hero10-pause, span.btn.sm) { border: 0 !important }` at
`styles/identity/_closing-cta.scss:154-158` computes a 0px border on `.gt` at 1280 with border-colour
rgb(245, 240, 248). That colour is the reset of the shorthand through currentColor, not a colour chosen
for `.gt`. Refused as a design call, not treated as a defect: nothing here is wrong that a fix would
make right, and changing it would be a design change dressed as a correction.

The mobile gradient at line 258 shadowed by line 279 of the same file. Not measured by this lane. This
row is recorded as reported by AI 3's lane, with the line pair as it was given to us and no file name
supplied, marked as noted with no action. It carries no computed values from us, and it should not be
read as verified here.

## A rule that keeps its media text can still change its winner

Three of our methods compare declarations rather than outcomes: the hover comparison, the dead-rule
list, and the deletion table. All three are blind in the same way. A rule can keep identical media text
and identical declarations while a different copy of it wins, and none of the three sees it. AI 1's
breakpoint sweep found six visible look changes of exactly that shape on this repo.

The correction this forces is about how a result is worded, not about running a wider sweep. A clean
list is evidence at the widths and states that were measured, in the state that was measured. It is not
proof that nothing changed, and it is not written here as proof. The row says what was measured, at
which width, in which state, and that is the whole claim. A reader who needs more than that needs a
measurement, not a stronger sentence.

## Verification of five items against the deployed build

Build measured: `6099857`, chunk `26q1_dh29fif-.css`, md5 `812a7fe501df9b90bad908b996551f3b`, 182058
bytes. Our local build of that commit produced the same filename, md5 and byte count as the deployed
artifact, which is why the rows below are about the deployed build rather than a stand-in. Main side:
`2d322c6`. Read at 1280, real pointer (`primaryHoverType=2`, `primaryPointerType=4`, `(hover:hover)`
and `(pointer:fine)` both true), Discord blocked, fonts settled, transitions and animations cancelled.

The claim each row carries is limited to its own state and width: the properties named, at 1280, on
rest and on the state named, reached by a real click or a real pointer hover. Items 1 and 3 were
reached by real click on `.work-tab` and `.timeline-node`, with `aria-expanded` going to `true` on both
sides; nothing forced appears in the list.

- Work-cycle tab, open, `/en/join/`: background-image none, box-shadow none, badge background
  rgb(255, 255, 255), bottom border-colour rgb(255, 255, 255) on both builds. Unchanged from main.
- Timeline orb, hover, `/en/`: rest none; hover box-shadow `rgba(128, 91, 201, 0.69) 0px 0px 18px 0px`
  on both. Unchanged from main.
- Timeline orb, expanded, `/en/`: same shadow as hover on both builds, so the expanded state adds
  nothing over hover in either. Unchanged from main.
- Hero pause, hover, `/en/`: rest rgb(210, 211, 218) on both; hover rgb(210, 211, 218) on main and
  rgb(230, 220, 255) on deployed, colour and border-colour together. Works now.
- Role icon, hover, `/en/` at 1280 and 390: main rest and hover none/none; deployed rest none/none and
  hover `rgba(255,255,255,0.133) 0px 1px 0px 0px inset, rgba(160,137,214,0.533) 0px 13px 35px -20px`
  with `translateY(-4px)`, background unchanged. Works now.

This agrees with AI 3's read of the role icon. The mechanism visible in the computed rules: on deployed
the `!important` block is gone and what remains is `body[data-ui="identity"] .role-icon
{ box-shadow: none }` without `!important`, which `.role:hover .role-icon` outranks.

What these rows do not say: that nothing else changed between `2d322c6` and `6099857` at other widths
or in other states. Three of the methods behind them cannot see a rule whose winner changed while its
media text stayed the same.
