# styles/

All styles are plain SCSS partials. `globals.scss` is the shared entry point (imported once from
`app/[locale]/layout.tsx`): base, the home hero/sections/desktop partials that carry site-wide rules,
the shared shell, identity, then components. Page-layer partials are **not** in it any more: each route
imports a sheet from `styles/routes/` in its `page.tsx`, listing the partials it renders — shared ones
included — in the order they held in the old single-file cascade. Next loads the route sheet after
`globals.scss`, so a page rule now sits after the identity and components layers: win by specificity,
not by file order, and never rely on another route's sheet. **The order of `@use` lines is the CSS
cascade order** within each file; two rules with the same specificity are decided by which comes later,
so do not reorder lines without checking the pages.

```
styles/
  globals.scss        shared entry point: base, home foundation, shell, identity, components
  routes/             one sheet per route: the page partials that route renders
  base/               tokens (fonts, breakpoints, mixins), @font-face, foundation (page background, nav, buttons,
                      reveal, glass and glow-border), accessibility
  home/               the home page: hero, sections, desktop layout, closing section
    hero/             hero core, brand artwork, voxel mascots, stats and buttons, content height, pause and stat labels
    work-cycle/       "How we work": phase tabs, panels, glass surface, work art, mascot
    games/            home games showcase and the game dossier
    story/            story journey, timeline, archive previews, news cards, article buttons
  pages/              inner pages, one folder per page type
    shell.scss        shared page shell (.cp-*) and rules that belong to no single component
    game/             game page: hero, gallery, info dialog, ratings, comments, credits, news
    article/          news article page: hero, facts, people, navigation (rail, steps), content, CTA
    notfound/         404 page ("Signal scanner": continuous glitch with periodic intense bursts, radar sweep, pointer lean)
    games/            Games overview page: featured slider, grid and controls, overview and hero
  components/         one owner per component, last in the cascade (see below)
```

## How to work here

- **Find a style by its class prefix.** `gp-` is the game page, `ar-` the article page, `gm-` the Games overview, `cp-` the shared page shell. The partial is named after the component that uses the class.
- **Add styles for a new component** in the folder of its page type. Create `_name.scss`, start it with `@use "../../base/tokens";` (mixins such as `tokens.tablet-up` and `tokens.reduced-motion` live there), then add one `@use "../pages/<type>/<name>";` line to the sheet of every route that renders it in `styles/routes/`, in cascade order. The `as` alias is required when two partials in one sheet share a file name.
- **Mobile first.** Base rules are for phones. Wider screens use `@include tokens.tablet-up { ... }` (760px) and `tokens.desktop-up` (900px).
- **Motion.** Use transform and opacity only. Hover effects are written for every device: no `@media (hover: hover)` gate, and a `:active` state carries the same treatment where a touch screen would otherwise show nothing. Honour `tokens.reduced-motion`. No infinite loops except the carousels and the article page background drift.
- **Images are never stretched.** Use `object-fit: cover` with `object-position: center`.
- **Colours** are CSS custom properties defined in `base/_foundation.scss` (royal purple family). Use them instead of hard-coded values.

## The components layer

`styles/components/` is loaded last **inside `globals.scss`**, after the base, home foundation and
identity layers (route sheets load after the whole file), and it holds one owner per component. That is the layer a component's final rules belong in:
when a rule for a component would otherwise sit in a page folder or be restated by the identity
layer, it moves here instead. Order inside the layer matters as much as order between layers, so a
partial that has to win over another one in this folder has to come after it in `globals.scss`.

The identity layer above it is a restatement layer, not an owner: it carries the v-numbered design
rounds that re-skin the nav, footer, cards and tabs on top of whatever the page folders built.

## Notes on the layered files

The `home/hero`, `home/story`, `home/work-cycle` and `home/games` folders keep the history of the design: each file is one design round that refines or overrides the earlier ones. They are split by topic but still depend on their order. Merging them into one rule per component is possible but needs a visual check after every merge.

## Identity scripts

The script served from `public/identity/identity.js` is built from readable parts in `identity-src/`:
9 TypeScript parts, listed in order in `identity-src/identity/manifest.json` (8 in `home/`, one
shared part in `shared/`). Edit them, then run `npm run identity` to rebuild the served file.
Types are checked with `tsc -p identity-src`. `node scripts/build-identity.mjs --check` fails when a
served file is out of date, but no npm script passes `--check` today: `npm run typecheck` and
`npm run build` run the build, which regenerates the served file instead of failing on it.
`identity-src/README.md` explains how the bundles are put together.
