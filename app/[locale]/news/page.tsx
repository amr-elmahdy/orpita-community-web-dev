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
    title: 'Game Jam News & Results',
    description: 'Orpita game jam results and stories from Egypt: GMTK, Brackeys, FCAI GD Club Jam, community partnerships and the games we shipped.',
    image: { src: '/og-community.webp', width: 1200, height: 630 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <NewsPage locale={locale} messages={getMessages(locale)} />;
}
