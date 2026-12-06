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
   route at phone and desktop width. Every element must compute the same values afterwards.
3. **Forced declarations.** `!important` is counted in the compiled sheet before and after. A count
   that rises means the fold is not done, even when the other two checks are quiet.

What these checks cannot see is reported as unproven, never as unchanged: hover states, JS-driven
states, and rules inside `@media (hover: hover)`, because the element comparison runs without hover
and without the site's scripts. Those folds carry a separate hover pass.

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
| `ec789b7` | `.work-panel` base, reduced-motion, tablet-up and below-tablet blocks | `components/_work-panels.scss` | `home/work-cycle/_accents-and-art.scss` |
| `f5afc3d` | the rest of `.work-panel` (hidden state, `.upcoming`, panel-in and panel-out animations, hover transition) | `components/_work-panels.scss` | `home/work-cycle/_phase-tabs.scss`, `home/work-cycle/_glass-surface.scss`, `identity/glass-tabs/_tab-shapes.scss`, `identity/_join-card.scss`, `identity/_hover-and-cards.scss` |
| `755f3fd` | `.hero10-pause` hover and focus | `components/_hero-pause.scss` | `home/hero/_pause-and-stat-labels.scss`, `identity/_hover-and-cards.scss` |
| `b2805ef` | new owner file for the game dossier, plus its `@use` line | `components/_game-dossier.scss` | `home/games/_details.scss`, `home/games/_detail-schema.scss`, `home/games/_dossier.scss`, `identity/page-theme/_dossier-and-journey.scss` |
| `742f833` | `body[data-ui="identity"] .game-dossier` border | `components/_game-dossier.scss` | `identity/page-theme/_surfaces.scss` line 9 |

The lane also takes fast-forward merges of the lead's integration branch. After every merge the
`@use` block in `styles/globals.scss` is checked **by name** against the directory listing and against
the built sheet, never by count alone: a count can agree while a name is wrong.

At `742f833`: 37 `components/` `@use` lines for 37 files, sorted name lists identical, every partial's
classes present in the built sheet, `!important` 19, and the element comparison identical against a
baseline built at the tip the last fold started from.

## Exceptions, and why they are exceptions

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

- `.game-dossier` is still written outside its owner file by `home/games/_dossier.scss` (the
  product-facts, `dt` and `dd` rules), `home/games/_details.scss` (the `dl` and `dl > div` rules),
  `identity/_hover-and-cards.scss` (the shared hover list) and `identity/glass-tabs/_surfaces.scss`
  line 6, which also sets the dossier's background, backdrop-filter and box-shadow.
- `.chapter-card` keeps its hover layer in `identity/_hover-and-cards.scss`, so it needs a hover pass.
- The story and journey group is not available to this lane yet: `home/story/_journey.scss`,
  `_timeline.scss`, `_archive-previews.scss` and `_news-cards.scss` belong to the frontend agent's
  half of that group while it works.
- `pages/join/join/_season-panel.scss` is AI 3's file and stays untouched.
- `identity/glass-tabs/_surfaces.scss` line 6 becomes this lane's group after the story and journey
  group, and its write list goes to the lead for clearance before any edit.

Writer counts are re-measured at the tip each group starts from. They are not carried forward from an
older tip, because a merge can move a writer without telling anyone.
