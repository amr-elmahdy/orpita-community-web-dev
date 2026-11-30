/** Contact page route (/en/contact, /ar/contact). English copy on both routes until the Arabic text exists. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContactPage from '@/components/page/contact/ContactPage';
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
    path: 'contact/',
    title: 'Contact Orpita',
    description:
      'Contact Orpita Community: get to know the team, join the next season, partner with us, or talk about sponsorship and business.',
    image: '/images/orpita.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ContactPage locale={locale} messages={getMessages(locale)} />;
}
