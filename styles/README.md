# styles/

All styles are plain SCSS partials compiled into one global stylesheet. `globals.scss` is the only entry point (imported once from `app/[locale]/layout.tsx`). It lists every partial with `@use`, and **the order of those lines is the CSS cascade order**. Two rules with the same specificity are decided by which comes later, so do not reorder lines without checking the pages.

```
styles/
  globals.scss        entry point: the ordered list of partials
  base/               tokens (fonts, breakpoints, mixins), @font-face, foundation (page background, nav, buttons,
                      reveal, glass and glow-border), accessibility, RTL (Arabic) overrides
  home/               the home page: hero, sections, desktop layout, closing section
    hero/             layered hero refinements (quiet light, community first, brand artwork, wave, mascots, stats)
    work-cycle/       "How we work": phase tabs, panels, glass surface, diagrams, mascot
    games/            home games showcase and the game dossier
    story/            story journey, timeline, archive previews, news cards, article buttons
  pages/              inner pages, one folder per page type
    shell.scss        shared page shell (.cp-*) and rules that belong to no single component
    game/             game page: hero, gallery, info dialog, ratings, comments, credits, news
    article/          news article page: hero, facts, people, navigation (rail, steps), content, CTA
    notfound/         404 page ("Signal scanner": glitch bursts, radar sweep, pointer lean)
    games/            Games overview page: featured slider, grid and controls, overview and hero
```

## How to work here

- **Find a style by its class prefix.** `gp-` is the game page, `ar-` the article page, `gm-` the Games overview, `cp-` the shared page shell. The partial is named after the component that uses the class.
- **Add styles for a new component** in the folder of its page type. Create `_name.scss`, start it with `@use "../../base/tokens";` (mixins such as `tokens.tablet-up` and `tokens.reduced-motion` live there), then add one `@use "pages/<type>/<name>" as <type>-<name>;` line to `globals.scss`. The `as` alias is required because two partials can share a file name.
- **Mobile first.** Base rules are for phones. Wider screens use `@include tokens.tablet-up { ... }` (760px) and `tokens.desktop-up` (900px).
- **Motion.** Use transform and opacity only. Hover effects go inside `@media (hover: hover) and (pointer: fine)`. Honour `tokens.reduced-motion`. No infinite loops except the carousels and the article page background drift.
- **Images are never stretched.** Use `object-fit: cover` with `object-position: center`.
- **Colours** are CSS custom properties defined in `base/_foundation.scss` (royal purple family). Use them instead of hard-coded values.
- **Arabic.** Layout flips with `dir="rtl"`. Put RTL-only fixes in `base/_rtl.scss`.

## Notes on the layered files

The `home/hero`, `home/story`, `home/work-cycle` and `home/games` folders keep the history of the design: each file is one design round that refines or overrides the earlier ones. They are split by topic but still depend on their order. Merging them into one rule per component is possible but needs a visual check after every merge.

## Identity scripts

The scripts served from `public/identity/` are built from readable parts in `identity-src/`
(`home`, `site` and `uc` each have a `manifest.json`; shared parts are in `identity-src/shared/`).
The parts are TypeScript: edit them, then run `npm run identity` to rebuild the served files.
Types are checked with `tsc -p identity-src`, and `node scripts/build-identity.mjs --check` fails
when a served file is out of date; `npm run typecheck` runs both. `identity-src/README.md` explains
how the bundles are put together. The OGL WebGL library and the tab-art shaders are in
`identity-src/home/13-vendor-ogl-and-tab-art.js` and are not edited by hand.
