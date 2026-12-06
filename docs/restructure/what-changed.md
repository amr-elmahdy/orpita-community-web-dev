# What changed, and what came back

The restructure's own test, from Amr on 2026-12-06 at 12:26: "if they were supposed to work in the
first place then make them work". So the deliverable is two lists, not a diff count.

- **Now works** is a behaviour that a person would notice and that was dead on `main` before the
  restructure, and that is meant to be alive.
- **Came back** is a value that rendered on `main` before the restructure and has to survive it.

Every row below was read in the tree, not copied out of the lane files: the rule that carries the
behaviour, the file and line it lives at now, and the rule that used to beat it. The tree read is
`main` at `b8c9047` (the merge of the styles restructure plus the palette, ownership and glitch
branches); "before the restructure" means `11b15b8^`, the parent of `11b15b8 Merge s19-rewrite into
main`. Pure renames are not listed.

Rows I could not tie to a read in this pass are in the third list at the foot of the page, not
guessed at. That is the same rule the lane files use.

## Now works

| what a person notices | the rule now, and why it was dead |
|---|---|
| The hero pause button hovers violet: colour and border-colour together, not the rest grey | `styles/components/_hero-pause.scss:29-33` declares `color: $c-violet-150; border-color: $c-violet-150` on `.hero9 .hero10-pause:hover, :focus-visible`. On `main` the identity pass pinned `color: var(--mute) !important` at equal specificity, so the authored violet never applied. The pin is gone: the only place `color: var(--mute) !important` still appears in `styles/` is the comment at `_hero-pause.scss:24` that records it. |
| The role icon lifts and draws its shadow when the card is hovered | `styles/home/work-cycle/_accents-and-art.scss:64-70` declares `transform: translateY(-4px)`, an inset white top line and `0 13px 35px -20px` violet shadow on `.role:hover .role-icon`. The state-blind pin `#who-can-join .role .role-icon { box-shadow: none; transform: none }` (specificity 1,2,0) used to win; that selector now carries only `position: relative` (`styles/components/_roles-grid.scss:14-16`), so the hover rule applies. |
| A closed work tab draws a 1px violet border from tablet up | `styles/components/_work-tabs.scss:167-190`: the base block sets `border: 0`, and its `@include tablet-up` arm sets `content: ""`, `border: 1px solid var(--line)`, the inset white line and its own gradient. Nothing in the file declares a competing `::after` border; the only other `::after` writers are `.work-tab[aria-expanded="true"]:after { display: none }` (`:294`) and `.work-tab:after { box-shadow: none }` (`:306`), which cannot beat it. |
| A closed work tab shows its gradient and inset shadow below tablet | Same block's base declarations (`border: 0`, `box-shadow: none`, `background: linear-gradient(145deg, …)`, `opacity: 0.4`) are now the only writer of that pseudo-element below the tablet arm, so the surface it was written for renders. |
| The archive card paints the planet artwork instead of a placeholder document icon | `styles/components/_archive-art.scss:24-31`: the tile's inline `svg` no longer carries `display: block`, which used to outrank the hiding rule at the foot of the same file (0,1,1 against 0,1,0) and painted the placeholder document over the artwork on every card. The comment at `:22-23` records the removal. |

## Came back

| what rendered on `main` before the restructure | the rule that carries it now |
|---|---|
| `.work-tab:hover` | `main` wrote it twice: `styles/home/_work-cycle.scss:126` (`color: $c-violet-82; background-color: $c-purple-5`) and, later, `:438` (`background-color: $c-violet-3`), which won the background on source order. Now one rule, `styles/components/_work-tabs.scss:118-121`: `color: $c-violet-100; background-color: $c-white-50-a02`. The literals are not the old names because the palette branches renamed and merged those tokens, so the token names alone do not prove the value; the proof for this row is the lane's computed read (`4230193`), recorded in `README.md`. |
| Game-page buttons keep `main`'s `-2px` transform and shadow | The override that beat the generic rule by raising specificity (`.wrap.gp-actions .btn:hover`) is not in the tree: `grep -rn "gp-actions" styles` returns only `styles/components/_button-overrides.scss:232, :248, :254, :260` and `styles/pages/game/_hero.scss:84`, none of them a `:hover` rule. The generic button hover is what applies. |
| The timeline card CTA keeps its `8px 12px` padding | `styles/components/_timeline.scss:221-224` declares `.timeline-live .btn { font-size: $fs-2xs; padding: $space-2 $space-3 }`, and `$space-2` is 8px and `$space-3` is 12px (`styles/base/_tokens.scss:89-90`). It survives because the button base loads fourth and the contextual overrides load last, the contract written in `README.md` under "The button file is split, and why". |
| `.gt.on` draws no border, in any state | The tile's own file still declares a border colour (`styles/components/_gallery-tile-on.scss:6` and `:13`), but the identity pin `:is(main, header, nav) :is(.gt, .h21-stats, .hero10-pause, span.btn.sm) { border: 0 }` (`styles/components/_button-overrides.scss:470`) still wins, so no border renders, as on `main`. This one is a design question for Amr, not a restore: ending the pin would give every resting tile a 1px border. |

## Not claimed in this pass

These have commits and a written read behind them in the lane files, but I did not re-read them here,
so they are not on either list yet. Each needs one computed read against a build of the pre-restructure
`main` before it can be claimed.

- `.journey-title` hover staying inert while the node sets `aria-expanded="true"` (claimed in
  `README.md` and `ownership.md`; the selector is not in `styles/components/_journey.scss`, so I did
  not find its current owner file in this pass).
- The story paragraph's authored leading and measure.
- The work-cycle tab open state, the timeline orb's hover and its expanded state (recorded as unchanged
  from `main` in `ownership.md`'s five-item read).
- The hero CTA's font fallback chain (`f8b4f86`), the secondary button's 49px height (`96a629a`) and the
  news card's second painted surface (`a7055bb`), which `README.md` already carries as not verified.
