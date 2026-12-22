/** Join page route (/en/join). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JoinPage from '@/components/page/join/JoinPage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';
import { faqJsonLd } from '@/lib/schema';
import { faqs } from '@/content/join';
import '@/styles/routes/join.scss';

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({
    locale,
    path: 'join/',
    title: 'Join Orpita | Volunteer Game Dev Community in Egypt',
    description:
      'Join Orpita’s remote volunteer game development community in Egypt. No experience needed. Season 3 starts 15 January 2027—see roles, steps and FAQs.',
    image: { src: '/og-community.webp', width: 1200, height: 630 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs[locale], locale)) }} />
      <JoinPage locale={locale} messages={getMessages(locale)} />
    </>
  );
}
