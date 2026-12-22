/** Contact page route (/en/contact). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContactPage from '@/components/page/contact/ContactPage';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { localeMetadata, staticLocaleParams } from '@/lib/site';
import '@/styles/routes/contact.scss';

export const generateStaticParams = staticLocaleParams;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, {
    path: 'contact/',
    title: 'Contact Orpita Community | Join, Partner or Sponsor',
    description:
      'Contact Orpita Community: get to know the team, join the next season, partner with us, or talk about sponsorship and business.',
    image: { src: '/og-community.webp', width: 1200, height: 630 },
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ContactPage locale={locale} messages={getMessages(locale)} />;
}
