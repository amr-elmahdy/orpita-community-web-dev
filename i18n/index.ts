import ar from './ar';
import type { Locale } from './config';
import en, { type Messages } from './en';

const catalog: Record<Locale, Messages> = { en, ar };

export const getMessages = (locale: Locale): Messages => catalog[locale];

/** Fill {name} placeholders in a message. */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

export type { Messages };
