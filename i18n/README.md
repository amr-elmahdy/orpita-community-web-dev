# i18n/

All visible text for the home page and shared UI, in English.

```
i18n/
  config.ts   the locale list ('en'), isLocale(), direction helpers
  en.ts       English messages; its type (Messages) defines the shape
  index.ts    getMessages(locale) and fill() for {placeholder} text
```

Pages live under `app/[locale]/`, so every route exists as `/en/...`.

To add or change text: edit `en.ts`. Its type (`Messages`) is what the components receive. Text of games and articles is not here; it is in `content/`.
