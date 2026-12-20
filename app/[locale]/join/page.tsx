/** Join page route (/en/join). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JoinPage from '@/components/page/join/JoinPage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';
import '@/styles/routes/join.scss';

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
      'Join Orpita Community: the season countdown, who can join, how joining works, and answers to common questions.',
    image: { src: '/images/orpita.webp', width: 686, height: 669 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <JoinPage locale={locale} messages={getMessages(locale)} />;
}
