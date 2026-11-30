/** Join page route (/en/join, /ar/join). English copy on both routes until the Arabic text exists. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JoinPage from '@/components/page/join/JoinPage';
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
    path: 'join/',
    title: 'Join Orpita Team',
    description:
      'Apply to join Orpita Community: the season countdown, our committees, the four steps to join, and answers to common questions.',
    image: '/images/orpita.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <JoinPage locale={locale} messages={getMessages(locale)} />;
}
