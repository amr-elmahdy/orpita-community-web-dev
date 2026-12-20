/** Seasons page route (/en/seasons). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SeasonsPage from '@/components/page/seasons/SeasonsPage';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { localeMetadata, staticLocaleParams } from '@/lib/site';
import '@/styles/routes/seasons.scss';

export const generateStaticParams = staticLocaleParams;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, {
    path: 'seasons/',
    title: 'Seasons',
    description:
      'Every season of Orpita Community: the dates, the games, the jams, the partnerships and the articles that came out of each one.',
    image: { src: '/images/orpita.webp', width: 686, height: 669 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SeasonsPage locale={locale} messages={getMessages(locale)} />;
}
