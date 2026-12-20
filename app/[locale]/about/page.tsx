/** About page route (/en/about). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AboutPage from '@/components/page/about/AboutPage';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { localeMetadata, staticLocaleParams } from '@/lib/site';
import '@/styles/routes/about.scss';

export const generateStaticParams = staticLocaleParams;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, {
    path: 'about/',
    title: 'About Orpita Community',
    description:
      'Who Orpita Community is, what we do, how we work, and the people leading our committees in Egypt.',
    image: { src: '/images/games/the-last-lantern/the-last-lantern-cover.webp', width: 960, height: 540 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Profiles are parked: the team section shows the full curated board from
  // content/team again. The core-member cards from the profiles project stay in
  // AboutPage behind a non-empty coreMembers prop for when profiles launch.
  return <AboutPage locale={locale} messages={getMessages(locale)} />;
}
