export const locales = ['en'] as const;
export type Locale = (typeof locales)[number];

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** The site is English-only, so every page renders left to right. */
export const dirOf = (_locale: Locale): 'ltr' => 'ltr';
