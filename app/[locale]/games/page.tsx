/** Games overview route (/en/games, /ar/games). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GamesPage from '@/components/page/games/GamesPage';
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
    path: 'games/',
    title: 'Games',
    description: 'All the games made by the Orpita community in game jams: The Last Lantern, Catastrophe, One More Day, Rewind and Final Notice.',
    image: '/images/games/the-last-lantern/the-last-lantern-banner.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <GamesPage locale={locale} messages={getMessages(locale)} />;
}
