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
    game/GamePage.tsx, article/ArticlePage.tsx   page templates (they pick and order the blocks)
    blocks/     Blocks.tsx, the content blocks both templates render
    icons/      Icons.tsx, the brand and platform marks both templates use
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

## The two overview pages, and what they share

The Games and News pages are one shape: a header with numbers, a featured slider, then a filtered
list of cards. That machinery lives once in `shared/`, and each page keeps only its own content.

| Shared | What it owns |
| --- | --- |
| `shared/OverviewHero` | the page hero, the intro line and the numbers row |
| `shared/OverviewSection` | one band: the `section`, its accessible name and the page-width `wrap` |
| `shared/FeaturedSlider` | the slider: clones at both ends, the panorama glow, dots and arrows, auto-advance that pauses on hover, focus and touch |
| `shared/FilterGrid` | the tool row, the filters, the page size, the cards' move animation and the pager |

A page supplies data and the inside of a slide or a card, and nothing else:

- `page/games/`: `GamesPage` (data and order), `GamesFeatured` (the game slide), `GamesGrid` (the game card, its sort comparators and its kind filter).
- `page/news/`: `NewsPage` (data and order), `NewsFeatured` (the article slide), `NewsGrid` (the article card, its sort comparators, its type and season filters), `data.ts` (article rows).

`shared/panorama.ts` reads the banner colours for the glow, `shared/useLoopSlider` runs the slide
state, `shared/useFlip` moves cards to their new place, `shared/Select` is the dropdown and
`shared/Pager` the page buttons. `RevealMotion` adds the scroll-in motion to both pages, and to
the seasons page through its `seasons` variant. Styles:
`styles/pages/games/` and `styles/pages/news/` (the news additions sit on the shared `gm-` classes).

### The Join page's apply steps

`page/join/ApplySteps` draws the sideways track of application stages. The words, the links and the
order live in `content/apply-steps.ts`, with no JSX; the icons live in `page/join/StageIcons.tsx`, keyed
by stage. Moving the words out of the component left one difference in the built page: React's
`<!-- -->` text separators around the Discord and Instagram links are gone, because the paragraph is
now a list of parts rather than adjacent JSX children. That is a rendering artefact with no visible
effect; the rendered text, links and attributes are the same.

### Sliders: two share a clock, one keeps its own

`shared/useStageClock` is the auto-advance clock for the home game stage (`home/GamesShowcase`) and the game page gallery (`page/game/GameGallery`): it advances only while the stage is on screen, the pointer is elsewhere, nothing inside has focus and the tab is visible; focus pauses it until the pause chip is pressed; reduced motion starts it paused. The gallery holds the clock while a video plays and drops the player when the slide changes. Only the gallery embeds video, so the "video keeps playing after you leave the slide" bug cannot occur in the home stage, and in the gallery changing slide always unmounts the player. `FeaturedSlider` (Games and News pages) has no video and cannot show that bug.

`FeaturedSlider` and `useLoopSlider` stay separate on purpose. They run a looping track with clones at both ends on a re-armed timer, resume on mouse leave and blur, and do not watch scroll visibility. Moving them onto the stage clock would change when they advance: they would stop off screen and stay paused after a click. That is a behaviour decision, not a cleanup.

`page/notfound/NotFoundPage` is the 404 ("Signal scanner": 4 [radar] 4, terminal card with real routes, no game references), rendered by `app/global-not-found.tsx` and exported as `404.html`. Glitch runs in bursts only; reduced motion shows it static.

