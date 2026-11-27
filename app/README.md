# app/

Next.js App Router. The site is a static export (`output: 'export'`), so every route below is built to plain HTML in `out/`.

```
app/
  (entry)/              the bare root route that sends visitors to a language
  [locale]/             every page, once per language (en, ar)
    layout.tsx          html shell, fonts, metadata, JSON-LD, global styles
    page.tsx            home page
    games/page.tsx      Games overview
    games/[slug]/       one page per game (slugs come from content/)
    news/page.tsx       news list
    news/[slug]/        one page per article
  robots.ts, sitemap.ts generated robots.txt and sitemap.xml
  icon.png              favicon
```

Route files stay thin: they validate the locale, load data from `content/`, `data/` and `i18n/`, set metadata, and render a component from `components/`. Put UI and logic in `components/` and `lib/`, not here.

The preview is `noindex` (metadata and a Firebase header) until `NEXT_PUBLIC_INDEXABLE=1` is set for the production build.
