# app/

Next.js App Router. The site is a static export (`output: 'export'`), so every page below is built to plain HTML in `out/`.

```
app/
  (entry)/              the bare root route that sends visitors to /en/
  [locale]/             every page, in English
    layout.tsx          html shell, fonts, metadata, JSON-LD, global styles
    page.tsx            home page
    <page>/page.tsx     one folder per page
    <section>/[slug]/   one page per slug, built from content/
  global-not-found.tsx  the 404 page
  robots.ts, sitemap.ts generated robots.txt and sitemap.xml
  icon.png              favicon
```

The page list is `PAGES` in `lib/routes.ts`: path, sitemap flag, component and nav label for each
page. It is not repeated here, because a second copy drifts. A page is added by creating its folder
under `[locale]/` and adding one entry there; `scripts/check-routes.mjs` fails the build when the
folders and the list disagree.

Route files stay thin: they validate the locale, load data from `content/`, `data/` and `i18n/`, set metadata, and render a component from `components/`. Put UI and logic in `components/` and `lib/`, not here.

The preview is `noindex` (metadata and a Firebase header) until `NEXT_PUBLIC_INDEXABLE=1` is set for the production build.
