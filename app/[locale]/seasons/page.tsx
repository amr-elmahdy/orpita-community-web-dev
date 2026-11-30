/** Seasons page route (/en/seasons, /ar/seasons). English copy on both routes until the Arabic text exists. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SeasonsPage from '@/components/page/seasons/SeasonsPage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({
    locale,
    path: 'seasons/',
    title: 'Seasons',
    description:
      'Every season of Orpita Community: the dates, the games, the jams, the partnerships and the articles that came out of each one.',
    image: '/images/orpita.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SeasonsPage locale={locale} messages={getMessages(locale)} />;
}
