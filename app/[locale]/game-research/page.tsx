/** Game industry research route (/en/game-research). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ResearchPage from '@/components/page/research/ResearchPage';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { localeMetadata, staticLocaleParams } from '@/lib/site';
import '@/styles/routes/research.scss';

export const generateStaticParams = staticLocaleParams;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, {
    path: 'game-research/',
    title: 'Game industry research',
    description: 'Research on the game industry from the Orpita community: market studies and what players prefer.',
    image: { src: '/og-community.webp', width: 1200, height: 630 },
    type: 'website',
    noindex: true,
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ResearchPage locale={locale} messages={getMessages(locale)} />;
}
