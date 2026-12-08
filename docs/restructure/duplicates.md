# Duplicates: one writer per selector

A duplicate here means one selector written in two or more files in the same media context. Those are
the ones where the file import order silently decides which declaration wins, so an edit in the file
you think owns the rule can have no effect at all. The same selector written in different media
contexts is not a duplicate, it is a responsive override, and those stay as they are.

## How to read a value

A claim that something is unchanged is made against the computed value in the built sheet, not against the
Sass token that feeds it. On 6 Dec those two disagreed: `$c-accent` read `#c9b8ff` on both `main` and this
branch, while the rendered `--accent` was `#7c5cff` on `main`, because `main` set the custom property to a
literal that the token never fed. Reading the token made a deliberate palette change look like nothing at
all. Read the compiled sheet, or the browser, and record the commit hash beside the value.

## How the number is counted

The audit script in `scripts/css-audit.mjs` used to count any line that ended in a brace, so it counted
`@include below-tablet` lines, keyframe steps and the tail of a multi-line selector list as selectors.
On the same tree that gave 171. It now walks the braces, joins nesting the way Sass does, splits
selector lists only on commas outside parentheses, skips keyframe blocks, strips the identity prefix
and keys every selector by the media context it is written in. The same tree gives 100, which is the
number this queue works from. The budget file carries that number with a note saying why it moved.

Of the 100, 23 belong to the other lanes (the nav and footer family, the work-cycle and glass-tabs
files, `.game-dossier`, `.role-icon`, `.journey-next h3`, `.jam-results strong`, `.journey:before`, and
the bare `h1`, `h2`, `html`, `body` and `main` rules that live in `styles/base/foundation/_core.scss`).
That leaves 74 for this lane. 16 of those have writers in files on both sides of the split, so they
are held as a third queue rather than shared between two agents.

## The bar every fold has to clear

1. **Identical built site.** Every element on all <!--n:baselineSnapshots-->48<!--/n:baselineSnapshots--> page snapshots, <!--n:baselineRoutes-->12<!--/n:baselineRoutes--> routes at 390, 768, 899 and
   1280, computes the same values afterwards. The baseline was captured from the browser, not from the
   source. Elements with a class or an id are keyed by document index; a bare tag such as a `dt` or a
   `p` is keyed by its path, so a tag-level rule that moves later in the sheet cannot pass unseen.
   Widths, side margins and padding are compared too, not only colour and type. Each page is read
   twice and the two reads must agree before either is compared, so a capture caught mid-settle cannot
   pass for a change.
2. **Same media context.** The selector's rules must sit in the same media contexts before and after.
   The element comparison runs without hover and without reduced motion, so a rule that escapes its
   `@media (hover: hover)` block passes the first check and still breaks hover.
3. **No new forced declarations.** `!important` is counted in the compiled sheet before and after.

The generator emits one block per source rule, in the order the sheet resolves it, wrapped in that
rule's own media context. Merging a selector's writes into a single rule does not work: Sass always
emits a rule's media blocks after its root declarations, so a root declaration from a later file stops
beating an earlier file's media declaration. That is not theoretical, it moved three declarations on
`.h9-desc` (the hero sat 4px lower) before the generator was changed.

## What has moved so far

Each row is one commit on `s19-rewrite`: the subject whose ownership moved, the owner file it moved
into, and the files that no longer write it.

| subject | owner file | written before in |
|---|---|---|
| `#hero10-wave canvas` | `styles/components/_hero-wave.scss` | `home/hero/_brand-artwork.scss`, `home/hero/_pause-and-stat-labels.scss` |
| `#story .journey-news .nc-copy` | `styles/components/_journey-news.scss` | `home/story/_archive-previews.scss`, `home/story/_news-cards.scss` |
| `.h9-acts` | `styles/components/_hero9-text.scss` | `home/hero/_brand-artwork.scss`, `home/hero/_stats-and-buttons.scss` |
| `.h9-desc` | `styles/components/_hero9-text.scss` | `home/hero/_content-height.scss`, `home/hero/_brand-artwork.scss`, `home/hero/_stats-and-buttons.scss`, `identity/page-theme/_type.scss` |
| `.hero9 .h9-final` | `styles/components/_hero9-text.scss` | `home/hero/_brand-artwork.scss`, `identity/page-theme/_hero-chrome.scss` |
| `.hero9 p` | `styles/components/_hero9-text.scss` | `home/hero/_brand-artwork.scss`, `identity/page-theme/_type.scss` |
| `.hero9.type-variant .h9-middle` | `styles/components/_hero9-text.scss` | `home/hero/_content-height.scss`, `home/hero/_stats-and-buttons.scss` |
| `.hero9.type-variant .h9-top` | `styles/components/_hero9-text.scss` | `home/hero/_brand-artwork.scss`, `home/hero/_stats-and-buttons.scss` |
| `.journey` | `styles/components/_journey.scss` | `home/story/_timeline.scss` |
| `.journey-news .im` | `styles/components/_journey-news.scss` | `home/story/_journey.scss`, `home/story/_timeline.scss` |
| `.journey-news .nc` | `styles/components/_journey-news.scss` | `home/story/_journey.scss`, `home/story/_timeline.scss` |
| `.journey-news .nc-copy p` | `styles/components/_journey-news.scss` | `home/story/_journey.scss`, `home/story/_timeline.scss`, `identity/page-theme/_type.scss` |
| `.journey-step` | `styles/components/_journey-step.scss` | `home/story/_journey.scss`, `home/story/_timeline.scss` |
| `.journey-news .nc-copy` and `.gp-news .nc-copy` | `styles/components/_news-card-copy.scss` | `home/story/_journey.scss`, `home/story/_timeline.scss`, `pages/game/_news.scss` |
| `.journey-step:nth-last-child(2):before` | `styles/components/_journey-step.scss` | `home/story/_archive-previews.scss`, `home/story/_timeline.scss` |
| `.roles-grid .role-icon .role-new` | `styles/components/_roles-grid.scss` | `home/story/_article-buttons.scss`, `identity/page-theme/_work-tabs.scss` |
| `.journey-title` | `styles/components/_journey.scss` | `identity/page-theme/_type.scss` |
| `.upcoming-tag` | `styles/components/_upcoming-tag.scss` | `home/story/_journey.scss`, `components/_role-badges.scss` |
| `#who-can-join .roles-heading` | `styles/components/_roles-grid.scss` | `home/story/_archive-previews.scss` |
| `h2.section-title + p` | `styles/components/_typography.scss` | `home/story/_archive-previews.scss` |
| `#story` | `styles/components/_story-section.scss` | `base/_accessibility.scss`, `home/story/_journey.scss` |
| the eight `:is(main, header, nav) .btn` state rules | `styles/components/_buttons.scss` | `base/_button.scss` (file deleted) |
| `.work-heading`, `.games-heading`, `.how-heading` | `styles/components/_work-heading.scss` | `home/work-cycle/_phase-tabs.scss`, `home/games/_details.scss`, `home/story/_archive-previews.scss`, `identity/page-theme/_type.scss` |
| `.hero9` and `.hero` | `styles/components/_hero-shell.scss` | `home/_desktop.scss`, `home/hero/_content-height.scss`, `home/hero/_brand-artwork.scss`, `home/hero/_hero-core.scss`, `home/hero/_quiet-light.scss`, `identity/_hero-overrides.scss` |
| `#join .closing-intro > .mono` | `styles/components/_mono-labels.scss` | `base/_closing-card.scss` |
| `.nc p` | `styles/components/_news-card-text.scss` | `home/sections/_news-cards.scss`, `identity/page-theme/_type.scss` |
| `.hero9 .h21-stats span` | `styles/components/_stat-label.scss` | `components/_typography.scss`, `home/hero/_pause-and-stat-labels.scss` |
| `.gt.on` | `styles/components/_gallery-tile-on.scss` | `home/sections/_gallery.scss`, `identity/page-theme/_dossier-and-journey.scss` |
| `.game-dossier dt`, `.game-dossier dd`, `.product-metrics` | `styles/components/_game-dossier.scss` | `components/_typography.scss`, `home/games/_details.scss` |

## Exceptions, with the reason each one is left alone

- **`.journey`** was folded and left the duplicate count unchanged. Its second write was inside a
  shared selector list, which the audit does not count as a duplicate. The fold is still right: one
  fewer writer. The metric is not the goal.
- **`.journey-news .nc-copy`** and **`.gp-news .nc-copy`** are the same card under two page names, and
  the two writes were overriding each other by file order. Folding the story name alone moved
  `padding-top` from 16px to 20px on `/en/games/the-last-lantern` at 1280, because the game page's rule
  only won by being imported later. They are now folded together into one file, which keeps both.
- **`.gp-id h1`** shares one forced reduced-motion rule with `.gp-icon` and `.gp-meta`. Folding it alone
  put a second forced declaration in the compiled sheet for the same effect, so it waits for that
  group rule to be handled as a unit.
- **`#join.closing-connect h2.section-title + p`** is a sibling compound, not the heading element, and
  has the same shape as `.gp-id h1`: it moves with its neighbour, not alone.
- **`#join.closing-connect`** and its `:before` moved to the join closing card component on the other
  lane's branch, and the first version of that fold changed a media context: it carried
  `width: calc(100% - 40px)` and `margin: 72px auto 40px` out of a `below-tablet` block (max-width
  759px) and into a `below-desktop` block (max-width 899px). The declarations still won in the same
  order, so a colour and type comparison saw nothing, but between 760 and 899 the card became 40px
  wider with 20px gutters instead of 40: at 800px wide it measured 720px before and 760px after. It
  was held, the pair went back under `below-tablet`, and the merged result measures 680/720/819 at
  760/800/899 with 40px gutters, the same as before the fold. That is why the guard now covers the
  band.
- **`.work-heading`** needed a bigger unit than one selector, and took three attempts. Three classes land
  on the same element: `.work-heading`, `.games-heading` and `.how-heading`, in
  `home/work-cycle/_phase-tabs.scss`, `home/games/_details.scss`, `home/story/_archive-previews.scss`
  and `identity/page-theme/_type.scss`. Which `max-width` and `margin-bottom` wins depends on the order
  those rules sit in, so folding `.work-heading` alone moved 44 declarations: the join page's heading
  container went to 570px and dragged the `h2.section-title` inside it with it, and the home page's
  heading lost its 760px cap. Folding the three classes as one unit, in the order read out of the
  compiled sheet, changes nothing: the home page keeps 760px at 1280 and 899, the join page keeps
  1160px, and the mini mascot stays at left 1010px. Its `position` moved with its `max-width` in a
  second commit so the selector has one owner rather than two.
- **The `.orp-foot` group** (`.orp-foot .of-brand`, `.of-dc`, `.of-top`, `.of-col a`) is held. The four
  selectors are written across `identity/_footer-flush.scss`, `identity/chips-spacing/_footer-icons.scss`
  and `identity/footer-and-navbar/_footer.scss`. Folding them together into one component file failed the
  guard with 420 declarations changed and the footer columns shrinking from 192.5px to 129.25px. That is
  the shape of a declaration disappearing at a width, not of an order flip, so it was not forced. A
  per-occurrence comparison of the two compiled sheets afterwards did not settle it either, because the
  comparison tool is not reliable on this sheet: it reported three occurrences of `.orp-foot .of-col a`
  where the sheet has at least four, missing a plain root rule at line 8551 that declares `width: auto`.
  So the cause is still unexplained and the tool needs fixing before a retry. What is certain is the
  guard's own numbers: folding the four selectors together changes 420 declarations and shrinks the
  footer columns from 192.5px to 129.25px. The group stays as it is until someone can explain that.
- **`.hero9`** carries `.hero` and `.type-variant` on the same element, so it is not a selector that can
  move on its own. The home hero block sets `padding: 145px 20px 100px`, and the desktop layer's
  `.hero { padding: 120px 0 56px }` takes the horizontal padding to 0 from 900px up purely by being
  imported later. Folding `.hero9` alone moved it into `components/`, which loads after the home and
  identity layers, so the hero header's padding-right went from 0 to 20 at 1280 and the guard failed on
  two declarations. Folded together as one unit in the order read out of the compiled sheet, the hero
  keeps padding 0 horizontally at 1280 and 16 below 900, and the guard is identical.

## Deliberately deferred

The bare element rules, `h1`, `h2`, `h3` and `body`, are not folded here even though they read as
duplicates. They belong to the element-selector stage, which decides the type scale and the page
defaults as one pass; folding them under a duplicate queue would settle a type decision by accident.
They stay as they are until that stage runs.

## A note on rule counts

Some folds make the rule count rise while the duplicate count falls. Splitting a shared selector list
into one rule per selector, and emitting one block per source rule, both produce more rules for the
same declarations. The audit line that matters for this queue is the duplicate count; the rule count
is watched so it never rises without a reason written down.

## The queue at the merge, named

Measured on `main` at `95cfb59` with `node scripts/css-audit.mjs --json`, which prints every selector its
scan finds in more than one file. The count was **21**, not the 23 this file carried while the folds
were landing: two of them went with the last branches. All 21 are below, so the number has no unaccounted
remainder. **8 held, 13 outstanding.** That was the queue at `95cfb59`.

Measured at `2616981` it is empty: **0 duplicate selectors**. The thirteen outstanding rows closed with
the folds that followed them, the story and journey group on `s30-story` and the role-badge and hover
groups on `s28-ownership`. Of the eight held rows, the four `.orp-foot` ones went with their files: the
nav and footer fold deleted `identity/_footer-flush.scss`, `identity/chips-spacing/_footer-icons.scss`
and `identity/footer-and-navbar/_footer.scss`, so those duplicates no longer exist. The four bare-element
rows (`h1`, `h2`, `h3`, `body`) closed the same way, because the identity copies are gone and each element
now has exactly one top-level rule file. Nothing was removed from the sheet to make the number fall
except rules no page could match, which the dead sweep records in `docs/quality.md`.

### Held, with the reason it is left alone

| selector | files | writes | why it stays |
|---|---|---|---|
| `h1` | `base/foundation/_core.scss`, `home/hero/_hero-core.scss`, `identity/page-theme/_type.scss` | 3 | The bare element stage owns it. Quoted from this file: "The bare element rules, `h1`, `h2`, `h3` and `body`, are not folded here even though they read as duplicates. They belong to the element-selector stage, which decides the type scale and the page defaults as one pass; folding them under a duplicate queue would settle a type decision by accident." |
| `h2` | `base/foundation/_core.scss`, `home/sections/_base.scss`, `identity/page-theme/_type.scss` | 3 | same |
| `h3` | `base/foundation/_core.scss`, `identity/page-theme/_type.scss` | 2 | same |
| `body` | `base/foundation/_core.scss`, `identity/page-theme/_surfaces.scss` | 2 | same, and `ownership.md` records it as intentional rather than unfinished: `body` keeps `min-height: 100vh` in core while the identity surfaces file owns its surfaces. |
| `.orp-foot .of-brand` | `identity/_footer-flush.scss`, `identity/chips-spacing/_footer-icons.scss` | 2 | The footer group is held on a measurement, not on taste: folding the four together failed the guard with 420 declarations changed and the footer columns shrinking from 192.5px to 129.25px, and the per-occurrence comparison that was meant to explain it is not reliable on this sheet, reporting three occurrences of `.orp-foot .of-col a` where the sheet has at least four. Held until someone can explain the 420. |
| `.orp-foot .of-dc` | `identity/_footer-flush.scss`, `identity/chips-spacing/_footer-icons.scss` | 2 | same |
| `.orp-foot .of-top` | `identity/_footer-flush.scss`, `identity/chips-spacing/_footer-icons.scss` | 2 | same |
| `.orp-foot .of-col a` | `identity/_footer-flush.scss`, `identity/footer-and-navbar/_footer.scss` | 2 | same |

### Outstanding, with what remains

Thirteen rows. Each one either has no reason on record or has a reason that is a lane-availability note,
which the merge to `main` has changed, so none of them passes the test for held.

| selector | files | writes | what remains |
|---|---|---|---|
| `.role-icon` | `home/work-cycle/_accents-and-art.scss`, `identity/glass-tabs/_surfaces.scss`, `identity/page-theme/_surfaces.scss`, `identity/page-theme/_work-tabs.scss` | 4 | The unprefix commits moved the prefix off this selector in three of these files, so it now appears unprefixed in four places with no owner chosen. It has to fold together with `.role-new` and `#who-can-join .role .role-icon`, because the badge rules are one unit in `identity/glass-tabs/_tab-shapes.scss`. |
| `.journey-next h3` | `home/story/_journey.scss`, `home/story/_timeline.scss`, `identity/page-theme/_dossier-and-journey.scss` | 3 | The only reason on record is that the story group belonged to the frontend lane while it worked. That hold ended when the branches merged, so it needs a story-group pass with a stated owner. |
| `.journey:before` | `home/story/_journey.scss`, `home/story/_timeline.scss`, `identity/page-theme/_dossier-and-journey.scss` | 3 | same |
| `.work-panel p` | `home/work-cycle/_accents-and-art.scss`, `home/work-cycle/_phase-tabs.scss`, `identity/page-theme/_type.scss` | 3 | `ownership.md` records that it "remains deferred" and gives no cause. That is a status, not a reason: the pass needs to name what makes this selector unsafe to fold, or fold it. |
| `:is(main, header, nav) :is(.gt, .h21-stats, .hero10-pause, span.btn.sm)` | `components/_button-overrides.scss`, `identity/closing-cta/_inner-buttons-and-tabs.scss` | 2 | A shared border list whose identity copy `ownership.md` marks as another lane's and "must not touch". That is an ownership hold, not a technical one, and it sits behind the `.gt.on` border question in `README.md`: the list is what gives the gallery tile `border: 0` in every state. |
| `.chapter-card p` | `home/story/_journey.scss`, `identity/page-theme/_type.scss` | 2 | No reason on record. Story group, so it moves with the two `.journey` rows above. |
| `.h21-stats` | `home/hero/_stats-and-buttons.scss`, `home/work-cycle/_panel-alignment.scss` | 2 | No reason on record. The hero stat block and the work-cycle alignment file both write it; the fold needs to decide which owns it before it can name a winner. |
| `.h21-stats strong` | `home/hero/_stats-and-buttons.scss`, `home/work-cycle/_panel-alignment.scss` | 2 | same |
| `.role-new` | `home/work-cycle/_accents-and-art.scss`, `identity/page-theme/_work-tabs.scss` | 2 | No reason on record. Folds with `.role-icon` as one badge unit. |
| `#story .journey-news .im` | `components/_story-cards.scss`, `home/story/_news-cards.scss` | 2 | The component file holds the folded copy and the home file still writes it. Story group, so it needs the same pass as the `.journey` rows. |
| `#story .journey-news .nc` | `components/_story-cards.scss`, `home/story/_news-cards.scss` | 2 | same |
| `#who-can-join .role .role-icon` | `components/_roles-grid.scss`, `identity/glass-tabs/_tab-shapes.scss` | 2 | The `_tab-shapes.scss` copy is another lane's file. Folds with `.role-icon` and `.role-new`. |
| `#who-can-join .roles-grid .role-icon .role-new` | `components/_roles-grid.scss`, `identity/glass-tabs/_tab-shapes.scss` | 2 | same |

## Where the numbers stand

Duplicate selectors: 100 at the start of the queue, 23 at the time of writing, 21 on `main` at
`95cfb59` which is the count the table above accounts for, and **<!--n:duplicateSelectors-->2<!--/n:duplicateSelectors--> now**, the figure `main` also held at `2616981`. Files <!--n:files-->152<!--/n:files-->,
rules <!--n:rules-->2273<!--/n:rules-->, `!important` <!--n:important-->18<!--/n:important--> in the built stylesheet. These are the audit's own figures;
`docs/quality.md` owns the rule for quoting them, so a number here that disagrees with that file is a
stale number here. Every fold above is guard-identical on the 48 snapshots, and each commit names its
own media-context result.
