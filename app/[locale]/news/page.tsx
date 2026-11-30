/** News index route (/en/news, /ar/news). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import NewsPage from '@/components/page/news/NewsPage';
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
    path: 'news/',
    title: 'News',
    description: 'News from the Orpita community: game jam results, events we took part in, and updates about our games.',
    image: '/images/games/the-last-lantern/the-last-lantern-banner.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <NewsPage locale={locale} messages={getMessages(locale)} />;
}
