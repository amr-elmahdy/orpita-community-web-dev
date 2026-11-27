# i18n/

All visible text for the home page and shared UI, in two languages.

```
i18n/
  config.ts   the locales ('en', 'ar'), isLocale(), direction helpers
  en.ts       English messages; its type (Messages) defines the shape
  ar.ts       Arabic messages; must match the Messages shape
  index.ts    getMessages(locale) and fill() for {placeholder} text
```

Pages live under `app/[locale]/`, so every route exists as `/en/...` and `/ar/...`. Arabic pages set `dir="rtl"`; layout fixes for RTL are in `styles/base/_rtl.scss`.

To add or change text: edit `en.ts` first (TypeScript then flags `ar.ts` if it is missing a key), then add the Arabic. Text of games and articles is not here; it is in `content/`.
