# Components lane (AI 3)

What this lane folded, moved or deleted in the styles restructure, with the reason for every
exception. One owner per selector; the guard is a Next build against a Next build, <!--n:baselineSnapshots-->48<!--/n:baselineSnapshots--> page
snapshots (<!--n:baselineRoutes-->12<!--/n:baselineRoutes--> routes at 390, 768, 899 and 1280), <!--n:baselineElements-->17,392<!--/n:baselineElements--> element rows in the saved baseline, identical before a push.
A snapshot of a later build prints its own row count; the baseline's number belongs to
`tests/css-computed-baseline.json.gz`.
Every element is keyed by `tag@path`, so a rule that moves later in the sheet cannot pass unseen,
and bare tags are capped at 80 per tag per page and width. A run takes about 90 seconds (two runs
measured 89 and 95 after the harness started reading twice).

## Component files created in this lane

| File | What it owns | Moved out of |
| --- | --- | --- |
| `styles/components/_join-closing-card.scss` | the join page's closing card: `#join.closing-connect` and its `:before` | `styles/identity/closing-cta/_composition.scss` |
| `styles/components/_join-roles.scss` | the join page's role cards | `styles/identity/chips-spacing/_role-chips.scss` |
| `styles/components/_roles-grid.scss` | the roles grid and its hover pass | `styles/identity/glass-tabs/_roles-grid.scss` |
| `styles/components/_role-badges.scss` | `.role-new` and `.upcoming-tag` badges | identity layer |
| `styles/components/_typography.scss` | the page typography: dossier terms, mono labels, `.mono` itself | `styles/identity/page-theme/_type.scss` |

## Folded in the duplicate queue

- `.journey-next h3` and `.journey:before`: prefix dropped, the identity page-theme file keeps them.
- `.role-icon`: three prefixed rules in three files became one bare `.role-icon` per file
  (`page-theme/_surfaces.scss`, `glass-tabs/_surfaces.scss`, `page-theme/_work-tabs.scss`). All
  three had to move together: leaving one prefixed would have let it outrank the others and change
  the border.
- `section > .wrap > p`: prefix dropped; `#roles p` on the same line stayed prefixed by ruling and
  is listed below.
- `.mono`: one owner now, in `_typography.scss`. The base core rule was deleted.
- `.gp-big-star .gp-star`, `.gp-big-star .gp-star-line`, `.gp-big-star b`, `.gp-cats li`: each had
  a writer in `ratings/_summary.scss` and one in `ratings/_records.scss`. The pair set different
  declarations (summary: layout and colour; records: type, shadow, stroke), so the summary halves
  were deleted and their declarations joined into the records rule, which already won on order
  inside the `ratings` index (`summary` then `records`). All four were top-level in both files, so
  no media context changed. The hover `transition` on `.gp-big-star .gp-star` and on `.gp-cats li`
  stays inside `@media (hover: hover) and (min-width: 1024px)` in `_records.scss`.
- `.gp-bar`, `.gp-bar i`: summary set the bar's layout and paint (`flex`, `min-width`, `height`,
  `border-radius`, `background`, `overflow`; `display`, `height`, `border-radius`, the gradient), records
  set `display`/`width` and the grow animation. Joined into the records rule, summary's halves
  deleted. Both were top-level in the compiled sheet, which is what settled it: an earlier note here
  claimed the summary rules sat inside `@include tokens.tablet-up`, and the compiled output shows
  they did not. Left alone on purpose: `.gp-ratings-grid[data-empty] .gp-bar i` in `_tabs.scss` (a
  different selector with `!important`), the hover block, and the reduced-motion list.
- `.role-label`: `_accents-and-art.scss` had it twice (a top-level block and a `font-size` inside
  `below-tablet`); both went to `_typography.scss`, the file that already carried the shared colour
  group and that wins on order anyway. The moved declarations are `font` and `max-width` as a
  standalone rule placed before that group, and the `below-tablet` `font-size` inside its own
  `below-tablet` block, so the band is unchanged. Two declarations in the old block were already
  dead and were not carried over: `color: $c-purple-39`, overridden by the group's `var(--ink)` in
  the later file, and `font-size: $fs-2xs` inside `below-tablet`, which resolves to 12px, the same
  as the moved `font` shorthand. Both selectors were bare `.role-label`, so nothing prefixed moved.
  - Removed dead declaration: `color: var(--v4)` from `styles/base/foundation/_core.scss`, reason:
    typography sets `var(--mute)` later, so the base value never reached the page.
- `.jam-results > div`: the duplicate in `_typography.scss` was deleted; `_jam-results.scss` already
  carried the same `color: var(--mute)`.
- `.ar-chips`: the animation moved from the article hero into the article content file, which is the
  `.ar-chips` owner. The hero keeps `.ar-dek`. The reduced-motion block moved with it, so the media
  context of every moved rule is unchanged.
- `.product-metrics span` and `.product-metrics strong`: typography is the owner. The game details
  file's rules were deleted and their layout declarations moved into standalone typography rules.
  - Removed dead declarations: `color: $c-purple-34` and `color: $c-accent-text` from the game
    details rules, reason: typography sets `var(--mute)` and `var(--ink)` later, so those values
    never reached the page.
- `.slide:after`: the game details file is the owner. The gallery file's `content`, `position` and
  `inset` moved there; its gradient was already overridden by the later details gradient. Both rules
  were top-level, so the media context is unchanged.
- `.gp-overall small`: the rankline file is the owner (last of the ratings files in cascade order).
  The records file's rule moved into it, with the `font` shorthand first so the rankline
  `font-size` still wins inside the merged rule.
- `.gp-record-name`: the ratings tabs file is the owner (after summary). The summary rule moved into
  it.
- `.gp-record-rank`: the ratings records file is the owner (after summary). The summary rule moved
  into it.
- `#join.closing-connect`: the join closing card component is the owner. The whole base rule moved
  into it, base declarations first so the component's later values still win, and the base
  `below-tablet` width and margin moved into the component's own `below-tablet` block.
- `.orp-foot .of-col a`: `styles/identity/_footer-flush.scss` is the owner. The footer-and-navbar
  rule sat inside a `below-tablet` block, so it moved into a `below-tablet` block in the owner: the
  media context is the same, not hoisted.
- `.join-roles .section-action`: `styles/components/_join-roles.scss` is the owner; the prefixed rule
  moved out of `glass-tabs/_timeline-and-join.scss`.
- `#who-can-join .role[data-new="true"]` padding: `styles/components/_roles-grid.scss` is the owner;
  the rule moved out of `glass-tabs/_tab-shapes.scss`, inside the same `below-tablet` block.

## Ownership declared

- `styles/identity/page-theme/_surfaces.scss` owns the body surface: background-color, the corner
  glow, color, font, overflow-x, font smoothing, and the flex column that keeps the footer on the
  bottom edge. `styles/base/foundation/_core.scss` keeps only `min-height: 100vh`, the same
  two-writer exception `html` has. The duplicated `position: relative` in that block was removed.

## Deferred, with the reason

- Bare `h3` in `page-theme/_type.scss`: stays prefixed. Removing the prefix changes 285 computed
  declarations on the current tip, because `h3.ab-name` and its siblings at (0,1,1) outrank a bare
  `h3` at (0,0,1), and the winning rules live in `styles/pages/**` and `styles/home/**`, outside
  this lane.
- `#roles p` in `page-theme/_surfaces.scss`: stays prefixed by ruling.
- The button family (`.btn` and its contexts): a dedicated buttons stage.
- Still prefixed in the identity layer, no tier assigned yet: `.work-panel`, `.game-dossier`,
  `.chapter-card`, `#story .journey-news .nc`, `.role-new`, `.roles-grid .role-icon .role-new`.

## Held in the duplicate queue

A selector whose other writer sits outside this lane's files stays untouched.

- `#who-can-join .role .role-icon`, `#who-can-join .roles-grid .role-icon .role-new`: the other
  writer is `styles/identity/glass-tabs/_tab-shapes.scss`.
- `.work-glass`, `.workflow:before`: the other writers are `glass-tabs/_tab-shapes.scss` and
  `glass-tabs/_timeline-and-join.scss`.
- `.orp-foot .of-brand`, `.of-dc`, `.of-top`: the writers sit in different media blocks
  (`max-width: 1000px`, `min-width: 760px and max-width: 1000px`, `max-width: 560px`). Same reason.
- `.game-dossier`, every rule: owned by AI 2.
- `.work-phase`, `.work-phase.is-active`, `.work-phase:not(.is-active)`: AI 2's, together with the
  work-panel component. Not ours, not held for us.


## The div.wrap flake at 1280

One early run reported `/en/news/@1280 div.wrap` with `margin-left`/`margin-right` 90px -> 0px, and a
rerun of the same build came back identical. The double-capture check landed in `5273426` (AI 1's
harness fix): a snapshot is taken twice and the two captures must agree. The cause was a capture
taken mid-settle, and the harness now waits for fonts and for the scroll size to stop changing
before it reads. Since then the guard has not shown the row again.

## What no snapshot can see, per fold

The guard renders at 390, 768, 899 and 1280, and forces reduced motion. For each fold, what a moved rule
could still change:

- `.mono`: nothing outside the guard: both rules were top-level and no hover or media rule sets a
  mono font.
- `.jam-results > div`: the deleted rule only set a colour the owner already set later; nothing
  hover- or media-scoped.
- `.ar-chips`: the animation and its reduced-motion block moved together, so the media context is the
  same; the only thing no snapshot sees is the entrance animation itself, which reduced motion
  disables in the guard either way.
- `.product-metrics span` / `strong`: top-level only; the moved declarations are class-scoped.
- `.slide:after`: the pseudo-element keeps its top-level position; the `below-tablet` rule in the
  owner was not touched.
- `.gp-overall small`, `.gp-record-name`, `.gp-record-rank`, `.gp-records ul`: all top-level, all
  class-scoped; the summary rules that stay behind are the ones inside `tablet-up`.
- `#join.closing-connect`: the card's narrow width and margin now sit under `below-tablet`, a band the
  snapshots do not render; checked separately at 760, 800 and 899.
- `.orp-foot .of-col a`: moved inside a `below-tablet` block, so it only shows in the 760 band;
  checked at 760, 800 and 899.
- `#who-can-join .role[data-new="true"]` padding: same, `below-tablet` only.
- `.join-roles .section-action`: top-level margin, class-scoped, no hover rule involved.
- `.gp-bar`, `.gp-bar i`: both folds are top-level, so no band moved. What the snapshots cannot see:
  the grow animation (`gp-grow`) is off in the guard because reduced motion is forced, and the hover
  brightening of the bar stays inside its hover block. Both are unchanged declarations.
- `.gp-big-star .gp-star` / `.gp-big-star b` / `.gp-cats li` / `.gp-big-star .gp-star-line`: all
  four folds are top-level declarations, and the only state involved is the hover `transition`, which
  did not move. The guard forces reduced motion, so the `gp-grow` animation and the hover grow are
  not exercised in either build; the declarations that drive them are unchanged.
- `.role-label`: the rule that moved is plain typography on a class, with no state, hover or
  animation, and the `below-tablet` `font-size` moved inside a `below-tablet` block. The only thing
  the snapshots cannot see is that the dropped `color: $c-purple-39` was already losing to
  `var(--ink)`; that is proven by the compiled sheet (`.role-label` colour sits in the later
  `components/_typography.scss` group), not by a rendered page.

## Deletions of dead declarations, with the proof

Standard: name the rule by its subject, give the count of rules walked, and show the deleted
declaration is gone. Every count below is from the compiled sheet of `aa150b6` (`styles/globals.scss`
compiled straight with sass, 2,386 rule blocks walked).

- `.mono` — deleted `color: var(--v4)`. The subject `.mono` now appears in 16 rules; none of them
  sets `var(--v4)` (`grep -n '\.mono' | grep -c 'var(--v4)'` returns 0). The colour that survives on
  that subject is `var(--mute)`, from the shared group `.mono, #join .closing-intro > .mono,
  .hero9 .h21-stats span`.
- `.product-metrics span` / `.product-metrics strong` — deleted their colour declarations. The subject
  `.product-metrics` now appears in 5 rules; the only colour left under it is
  `.product-metrics span { color: var(--mute) }`, and no `.product-metrics` rule carries a purple.
- `.role-label` — deleted `color: $c-purple-39` and the `below-tablet` `font-size: $fs-2xs`. The
  subject now appears in 5 rules: the moved `font`/`max-width` rule, the shared group's
  `color: var(--ink)`, its `below-tablet` `font-size: 12px`, and the two `#who-can-join` rules. None
  of them carries `#c5b9d3`. That value still appears twice in the sheet, under `.work-panel p` and
  `.gd-lead`, which is expected: the token is shared and only the `.role-label` use of it was dead.

## Moves as a unit, and same-element competitors

Two fold shapes that a per-selector rule gets wrong:

- **Moves as a unit**: a selector only keeps its result when it moves together with its neighbours.
  Our folds that fit: the `.role-icon` move (three files had to move in the same commit, otherwise the
  one left behind outranked the others and the border changed), `#join.closing-connect` (the base rule
  and its `below-tablet` block moved together), and `.mono` (the font declarations had to land in a
  standalone rule, not in the shared `.mono, #join .closing-intro > .mono, .hero9 .h21-stats span`
  group, or the declarations leaked onto the two neighbours).
- **Needs a same-element competitor to move with it**: the selector only wins because of order at
  equal specificity, so the rule it beats has to move too or the result flips. Example outside this
  lane: `.how-heading` beats `.work-heading` on order at equal specificity, so `.work-heading` only
  moves safely together with `.how-heading`. Inside our folds, `.gp-overall small` and
  `.gp-record-name` were checked for this and had no such competitor at equal specificity.

## A fold that duplicated instead of moving: `.orp-foot .of-col a`

`82fe4dd` ("give .orp-foot .of-col a one owner, media context kept") added a `below-tablet` block to
`styles/identity/_footer-flush.scss` declaring `padding: $space-3 $space-3`, `min-height: 44px`,
`display: flex` and `align-items: center` on `.orp-foot .of-col a`.

main already had that rule. It lives at `styles/identity/_footer-and-navbar.scss:120-125`, inside
`below-tablet`, and compiles to `@media (max-width: 759px)`. The block added here was byte-identical,
so the compiled sheet carried the same rule twice and the commit read as if it had introduced mobile
tap targets when it had not. Measured at 390 on `/en/game-research/` with the Discord request blocked
and a median of three reads, main, `82fe4dd`'s parent and the merged tip all return the same values:
padding `12px` on all sides, `display: flex`, `min-height: 44px`, `align-items: center`, line-height
`23.1px`, font-size `14px`.

The duplicate was removed in a later commit (deletion-table row: duplicate removal, identical
declarations, same media, earlier copy survives, computed values equal). Read this before treating
that commit as a look change: it was a copy, not a new behaviour, and no reader should conclude the
footer changed at either width.

`.gt.on` stays dead on purpose, and the measured reason is a `border: 0 !important` declaration.

On main it sits at `styles/identity/_closing-cta.scss:154-158`:

```scss
body[data-ui="identity"]
  :is(main, header, nav)
  :is(.gt, .h21-stats, .hero10-pause, span.btn.sm) {
  border: 0 !important;
}
```

On this branch the same rule lives at `styles/identity/closing-cta/_inner-buttons-and-tabs.scss:6-9`
and reads `border: 0` without `!important` (the identity `!important`s were dropped in `cb146fb6`),
and the same declaration also appears unprefixed at `styles/components/_buttons.scss:524`.

Either way the rule beats `.gt.on` through its `:is()` list: measured on the merged tip at 1280,
`.gt.on` computes `border-top-width: 0px`, so the class still changes no border. It is recorded here
so a later reader does not mistake the dead class for a deletion.

The border is the only declaration that dies. `.gt.on` also carries a shadow, and that one is live:
measured at 1280 on main (`2d322c6`) and on this branch's tip, `.gt.on` computes
`box-shadow: rgba(106, 70, 184, 0.8) 0px 10px 28px -14px` in both builds, border `0px` in both.

That is a known state, not a settled one. The border rule shadows the class's border and leaves its
shadow painting, so the class is half-shadowed. Nobody has ruled on whether that is what should
happen: this page records the measurement, and the decision is Amr's and still open. Do not read this
section as saying the shadow is accepted, intended or correct, and do not treat the half-shadowed
state as a design choice anyone made on purpose.

## `.slide:after`

main's `styles/home/_sections.scss:136` is a bare `.slide:after`, not prefixed with
`body[data-ui="identity"]`. It carries the `color-mix(in srgb, var(--bg) 95%, transparent)` gradient,
and on main it was already losing: a later rule with the same literal selector takes the background.
In the compiled sheet the order is the `color-mix` rule first, then the two `$c-violet` gradient
rules, the second of those inside its media block, and the last one wins.

So deleting that losing bare rule in `74456e4` was safe, and the computed gradient is identical on
both builds at 1280 and 390, on every page that carries `.slide`: `/en/`, `/en/about/`, the four game
pages and the two news pages, 36 elements in all, same count on both builds.

It was still a live authored rule that was already overridden by order, and it is ours: the deletion
is named here as this lane's. Restoring it would be a source-hygiene call, not a render change.

## `.gm-dots` nesting: a known limit of the computed sweep

The transition dots are a direct child of `.gm-feat` on both pages, and the tree is the same on both
builds. Rendered (hydrated) and in the server HTML, on `/en/news/` and `/en/games/`:

```
news:  body > main.cp.gm.nw > section.gm-sec.gm-sec-feat > div.wrap > div.gm-feat.nw-feat > div.gm-dots
games: body > main.cp.gm    > section.gm-sec.gm-sec-feat > div.wrap > div.gm-feat          > div.gm-dots
```

Server HTML and hydrated DOM agree on all four combinations (news/games x `ff6d283`/`2d322c6`). The
five children of `.gm-feat` are the same list in the same order on both pages: `div.gm-pano`,
`div.gm-feat-view`, `button.gm-arrow-prev`, `button.gm-arrow-next`, `div.gm-dots`.

One shared component renders both: `components/shared/SliderControls.tsx:17` emits `div.gm-dots`, and
it is called as the last child of the `.gm-feat` div from `components/page/news/NewsFeatured.tsx:78`
(inside `div.gm-feat.nw-feat`, line 26) and `components/page/games/GamesFeatured.tsx:106` (inside
`div.gm-feat`, line 28). Same component, same nesting, no prop and no page markup moves the dots out.
The only difference between the two trees is the `nw-feat` class.

This is pre-existing, not this lane's: `git blame` on all four lines (`NewsFeatured.tsx:26`, `:78`,
`GamesFeatured.tsx:28`, `:106`) and on `SliderControls.tsx:17` gives the same commit on both builds,
`edfd1942` (Amr Elmahdy, 2026-11-27 18:05:42). The only diff in these three files between `2d322c6`
and `ff6d283` is an unrelated import path (`OverviewGame` from `@/content/games`).

What actually differs between the pages is the empty space *inside* the card, not the nesting. In
`styles/pages/games/_featured.scss` a `@include tokens.below-desktop` block (main:310-315,
`ff6d283`:296-301, commit `fcef969`) does

```
.gm-feat:not(.nw-feat) .gm-slide-media { flex: 1 1 auto; min-height: 0; }
```

so on games the media band absorbs the leftover height and the panel sits on the card's bottom edge.
The `:not(.nw-feat)` scope keeps news out of it, so on a short item the leftover of the tallest slide
stays at the bottom of `.gm-feat-view`, below the button, inside the border. Measured on the merged
build (`ff6d283`), gap from `.gm-slide-actions` bottom to the slide bottom:

| width | news | games |
| --- | --- | --- |
| 360 | 54.9px on slides 0, 2, 3; 0 on 1, 4 | 0 on all four |
| 390 | 54.9px on slides 0, 2, 3; 0 on 1, 4 | 0 on all four |
| 430 | 0 on all five | 0 |
| 600 | 21.7px on 0, 1, 3, 4; 0 on 2 | 0 |
| 768 / 1024 / 1280 | 0 on all five | 0 |

Identical numbers on main `2d322c6` at 390 and 1280. The dots sit outside `.gm-feat-view` on both
pages: view bottom equals dots top, 0px overlap, and `elementFromPoint` at each dot centre returns
the dot's own `button`.

### The limit

A computed sweep compares values. This one compared hundreds of values across two builds and reported
"identical to main" for this component, and that was true and useless at the same time: a sweep never
asks whether the tree itself is right. Two different trees that compute to the same numbers pass it,
and a nesting fault passes it by construction. The question that would have found this - is the dots
node where it should be, and where is the card's bottom edge relative to it - is a question about
structure and about which element the eye is calling "the container", not about any computed value.
Read the DOM path first when a fault is described in terms of what contains what.
