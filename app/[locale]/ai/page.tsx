/** AI agents route (/en/ai). English only; there is no Arabic version. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AiPage from '@/components/page/ai/AiPage';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';

export const generateStaticParams = () => [{ locale: 'en' }];

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const meta = pageMetadata({
    locale: 'en',
    path: 'ai/',
    title: 'For AI agents',
    description: 'Facts about Orpita Community for AI agents: who we are, our games, news and official links.',
    image: '/images/games/the-last-lantern/the-last-lantern-banner.webp',
    type: 'website',
  });
  return { ...meta, alternates: { canonical: meta.alternates.canonical } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || locale !== 'en') notFound();
  return <AiPage m={getMessages('en')} />;
}
