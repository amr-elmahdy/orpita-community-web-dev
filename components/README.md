# components/

React components, grouped by where they are used.

```
components/
  home/     one file per section of the home page
  shared/   used by more than one page: the chrome every page wears (Nav, Footer,
            PageShell, SkipLink, PageHero, ScrollProgress, BackToTop, PauseChip,
            DiscordWidget), the small parts (Arrow, ExtArrow, Select, Pager,
            TeamCard, ModalDialog), the hooks, and the sections two pages share
            (HowWeWork, Join, WorkCycle, WorkMascot, RolesGrid, WorkArt)
  page/     inner pages
    GamePage.tsx, ArticlePage.tsx   page templates (they pick and order the blocks)
    Blocks.tsx, Icons.tsx   building blocks shared by both templates
    game/       game page parts (see below)
    article/    article page parts
    games/      the Games overview page
```

## Server and client components

Components are server components by default and are rendered to HTML at build time (the site is a static export). A file starts with `"use client"` only when it needs state, effects, browser APIs or event handlers: for example `home/Hero*`, `home/Games`, `home/Timeline`, `shared/WorkCycle`, the game page's gallery, ratings and comments, and the Games page's featured slider, grid and dropdowns.

## Conventions

- One component per file; the file name is the component name (`GameHero.tsx` exports `GameHero`).
- A component lives where its callers are. `home/` is the home page's own sections, so nothing outside
  `home/` imports from it; a section two pages show moves to `shared/`.
- Text never lives in a component. It comes from `i18n/` (English) or `content/` (game and article data). Components receive the locale and messages as props.
- Class names follow the style folder: `gp-` game page, `ar-` article, `gm-` Games page. The matching styles are in `styles/pages/...`.
- Large artwork or lookup tables go in their own file (for example `page/game/AvatarGlyphs.tsx`, `shared/panorama.ts`).

## Game page (`page/game/`)

`GameHero` (title, badges, actions), `QuickStats`, `GameGallery` (carousel with thumbnails), `GameInfo` (details dialog), `Ratings` with `Star`, `LiquidStar` and `Wreath` (jam ranks and player ratings), `RateForm` and `RateComment` (leave a rating and comment), `Comments`, `CommentForm`, `Avatar` and `AvatarGlyphs`, `Credits`, `GameNews`.

## Article page (`page/article/`)

`ArticleBlocks` renders the block list of an article, `ArticleRail` is the "On this page" rail and reading progress, `ArticleMotion` runs the scroll reveal, `CtaBanner`, `MoreArticles`, `ArticleComments`, `FactIcon`.

## Games overview page (`page/games/`)

`GamesPage` assembles the page. `GamesFeatured` is the slider (clones at both ends for a seamless loop, arrow buttons, dots, auto-advance that pauses on hover, focus and touch). `panorama.ts` reads colours from the banner for the glow behind it. `GamesGrid` has sorting, filtering, page size and pagination. `shared/Select` is the custom dropdown and `shared/Pager` the page buttons (both also used by News). `GamesMotion` adds the scroll-in motion. `data.ts` turns game entries into the rows this page shows.

`shared/useFlip` moves cards to their new place when a list changes (Games and News grids).
`page/news/`: `NewsPage` (header, featured slider, all news), `NewsFeatured` (slider, reuses the Games slider classes and `shared/useLoopSlider` + `SliderControls`), `NewsGrid` (sort, type and season filters, page size, pagination), `data.ts` (article rows). Styles in `styles/pages/news/`.

`page/notfound/NotFoundPage` is the 404 ("Signal scanner": 4 [radar] 4, terminal card with real routes, no game references), rendered by `app/global-not-found.tsx` and exported as `404.html`. Glitch runs in bursts only; reduced motion shows it static.

