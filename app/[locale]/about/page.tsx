/** About page route (/en/about, /ar/about). English copy on both routes until the Arabic text exists. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AboutPage from '@/components/page/about/AboutPage';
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
    path: 'about/',
    title: 'About Orpita Community',
    description:
      'Who Orpita Community is, what we do, how we work, and the people leading our committees in Egypt.',
    image: '/images/games/the-last-lantern/the-last-lantern-banner.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Profiles are parked: the team section shows the full curated board from
  // data/team again. The core-member cards from the profiles project stay in
  // AboutPage behind a non-empty coreMembers prop for when profiles launch.
  return <AboutPage locale={locale} messages={getMessages(locale)} />;
}
