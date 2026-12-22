/** Games overview route (/en/games). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GamesPage from '@/components/page/games/GamesPage';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { localeMetadata, staticLocaleParams } from '@/lib/site';
import '@/styles/routes/games.scss';

export const generateStaticParams = staticLocaleParams;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, {
    path: 'games/',
    title: 'Play Our Game Jam Games',
    description: 'Play five games made by Orpita’s Egyptian community for GMTK, Brackeys, Spooktober and our own Mini Game Jam—from horror and platformers to visual novels.',
    image: { src: '/images/games/the-last-lantern/the-last-lantern-cover.webp', width: 960, height: 540 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <GamesPage locale={locale} messages={getMessages(locale)} />;
}
