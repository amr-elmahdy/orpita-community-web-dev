/** News index route (/en/news). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import NewsPage from '@/components/page/news/NewsPage';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { localeMetadata, staticLocaleParams } from '@/lib/site';
import '@/styles/routes/news.scss';

export const generateStaticParams = staticLocaleParams;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, {
    path: 'news/',
    title: 'News',
    description: 'News from the Orpita community: game jam results, events we took part in, and updates about our games.',
    image: { src: '/images/games/the-last-lantern/the-last-lantern-cover.webp', width: 960, height: 540 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <NewsPage locale={locale} messages={getMessages(locale)} />;
}
