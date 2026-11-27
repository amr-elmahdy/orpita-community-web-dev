# content/

The data for game pages and news articles. It is plain TypeScript and JSON, read at build time.

```
content/
  types.ts           the shapes: GameEntry, ArticleEntry (with `kind` and `season`), and the Block types that pages are made of
  index.ts           the registry: `games`, `articles`, `getGame(slug)`, `getArticle(slug)`
  more-games.ts      the other games (One More Day, Catastrophe, Rewind, Final Notice), added to `games`
  article-cards.ts   builds the small news cards shown on game pages
  games/<slug>.json  the text and blocks of one game (English and Arabic)
  news/<slug>.json   the text and blocks of one article (English and Arabic)
```

## How a page is built

`app/[locale]/games/[slug]/page.tsx` and `app/[locale]/news/[slug]/page.tsx` call `generateStaticParams` over `games` and `articles`, so every entry becomes one static page per language. The page template (`components/page/GamePage.tsx` or `ArticlePage.tsx`) renders the entry's blocks.

## Add a game

1. Put images in `public/images/games/<slug>/` (banner, icon, screenshots as `.webp`).
2. Create `content/games/<slug>.json` with the English and Arabic text and the page blocks (copy an existing file).
3. Add a `GameEntry` for it in `content/more-games.ts` (slug, title, banner, icon, play URL, jam, platforms). Verified numbers only: rank, entries, ratings and plays come from the jam page and the itch.io page.
4. Add `games/<slug>/` to `BUILT_PAGES` in `lib/site.ts` so links stay on the new site.
5. If the game has stats or ratings shown elsewhere, add its facts in `data/games.ts`.

## Add an article

1. Create `content/news/<slug>.json` and import it in `content/index.ts`.
2. Add an `ArticleEntry` to `articles` there, and add `news/<slug>/` to `BUILT_PAGES` in `lib/site.ts`.

## Add a block type

Add the type to `Block` in `types.ts`, then render it in `components/page/Blocks.tsx` (or `ArticleBlocks.tsx` for article-only blocks) and style it in `styles/pages/...`.

## Rules

Names, numbers and facts come only from verified sources. Do not invent text. Arabic text that is not translated yet is a copy of the English and is marked in the file.
