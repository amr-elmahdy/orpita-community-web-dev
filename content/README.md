# content/

The one home for the data the site renders: games, news, seasons, the team, the story, the join copy and
the application steps. It is plain TypeScript and JSON, read at build time.

```
content/
  types.ts           the shapes: GameEntry, ArticleEntry (with `kind` and `season`), GameFacts, and the Block types that pages are made of
  index.ts           the article registry: `articles`, `getArticle(slug)`, plus `games` and `getGame(slug)` re-exported from games/
  article-cards.ts   builds the small news cards shown on game pages
  seasons.ts         the seasons, as the Seasons page lists them, with the Season 3 start the countdown reads
  team.ts            team cards on the About page, the Season 2 heads, and the board both pages show
  story.ts           story and news cards, and the timeline milestones
  join.ts            committee and FAQ copy for the Join page
  apply-steps.ts     the application stages on the Join page (words, links, order)
  games/
    index.ts         the game registry: `games`, `gameFacts`, `getGameFacts`, `getGames`, `overviewGames`, `FEATURED`
    helpers.ts       helpers shared by the per-game entries
    featured.json    the slugs that lead the games page
    <slug>/
      entry.ts       one game's page entry: ids, images, credits, news cards
      facts.ts       its verified numbers (platforms, plays, rating, jam ranks)
      text.json      its words (English), including the short `card` text for the home page
  news/<slug>.json   the text and blocks of one article (English)
  news/rows.ts       the news rows, kind labels and season labels the news and seasons pages read
```

Each game has exactly one home: its `games/<slug>/` folder. Components import
what they need from `content/`; site data does not live in a component folder, and `i18n/` holds the
words of the shared chrome, not data.

## How a page is built

`app/[locale]/games/[slug]/page.tsx` and `app/[locale]/news/[slug]/page.tsx` call `generateStaticParams` over `games` and `articles`, so every entry becomes one static page. The page template (`components/page/game/GamePage.tsx` or `components/page/article/ArticlePage.tsx`) renders the entry's blocks.

## Add a game

1. Put images in `public/images/games/<slug>/` (banner, icon, screenshots as `.webp`).
2. Create `content/games/<slug>/` with `text.json`, `facts.ts` and `entry.ts` (copy an existing game's folder). Verified numbers only: rank, entries, ratings and plays come from the jam page and the itch.io page.
3. Import the entry and the facts in `content/games/index.ts`, adding both to `games` and `gameFacts`.

The slug page, the sitemap and `pageUrl` all pick the game up from the registry; `scripts/check-routes.mjs` verifies the list on every build.

## Add an article

1. Create `content/news/<slug>.json` and import it in `content/index.ts`.
2. Add an `ArticleEntry` to `articles` there.

## Add a block type

Add the type to `Block` in `types.ts`, then render it in `components/page/blocks/Blocks.tsx` (or `ArticleBlocks.tsx` for article-only blocks) and style it in `styles/pages/...`.

## Rules

Names, numbers and facts come only from verified sources. Do not invent text. Keep every number
traceable to its source: the jam page, the itch.io page, or a figure Amr confirmed.

Anything that draws an icon or a diagram lives next to the component that shows it:
`components/shared/work-phases.tsx` for the "How we work" phases, `components/shared/roles.tsx` for the
community role icons, `components/page/join/StageIcons.tsx` for the application stage icons. That is a
component, not data, and it stays where it is.

Public itch.io comments are Firestore seed data, not site data: `scripts/seed/itch-comments*.json`,
written into Firestore by `scripts/import-itch-comments.mjs`.
