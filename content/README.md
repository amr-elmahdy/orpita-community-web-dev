# content/

The data for game pages and news articles. It is plain TypeScript and JSON, read at build time.

```
content/
  types.ts           the shapes: GameEntry, ArticleEntry (with `kind` and `season`), GameFacts, and the Block types that pages are made of
  index.ts           the article registry: `articles`, `getArticle(slug)`, plus `games` and `getGame(slug)` re-exported from games/
  article-cards.ts   builds the small news cards shown on game pages
  games/
    index.ts         the game registry: `games`, `gameFacts`, `getGameFacts`, `getGames`, `overviewGames`, `FEATURED`
    helpers.ts       helpers shared by the per-game entries
    featured.json    the slugs that lead the games page
    <slug>/
      entry.ts       one game's page entry: ids, images, credits, news cards
      facts.ts       its verified numbers (platforms, plays, rating, jam ranks)
      text.json      its words (English), including the short `card` text for the home page
  news/<slug>.json   the text and blocks of one article (English)
```

Each game has exactly one home: its `games/<slug>/` folder. Components import
what they need from `content/games`; nothing game-related lives in `data/` or `i18n/`.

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

Names, numbers and facts come only from verified sources. Do not invent text.
