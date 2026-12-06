# Components lane (AI 3)

What this lane folded, moved or deleted in the styles restructure, with the reason for every
exception. One owner per selector; the guard is a Next build against a Next build, 24 page
snapshots at 390 and 1280, 4,458 elements, identical before a push.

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
- `.role-label`: the other writer is `styles/home/work-cycle/_accents-and-art.scss`.
- `.work-phase:not(.is-active)`: the other writers are `styles/identity/closing-cta/_inner-buttons-and-tabs.scss`
  and `styles/components/_work-panels.scss`.
- `.work-glass`, `.workflow:before`: the other writers are `glass-tabs/_tab-shapes.scss` and
  `glass-tabs/_timeline-and-join.scss`.
- `.gp-bar`, `.gp-bar i`, `.gp-cats li`: the summary rules sit inside `@include tokens.tablet-up`,
  so folding them would hoist media-scoped declarations to the top level. They stay until that can be
  done with the media context preserved.
- `.orp-foot .of-brand`, `.of-dc`, `.of-top`: the writers sit in different media blocks
  (`max-width: 1000px`, `min-width: 760px and max-width: 1000px`, `max-width: 560px`). Same reason.
- `.game-dossier`, every rule: owned by AI 2.
