/** Sign-in route (/en/signin, /ar/signin). English copy on both routes until Arabic text exists. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SignInPage from '@/components/page/signin/SignInPage';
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
    path: 'signin/',
    title: 'Sign in to Orpita Community',
    description: 'Sign in with Google or an email link to create and manage your Orpita Community member profile.',
    image: '/images/games/the-last-lantern/the-last-lantern-banner.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SignInPage locale={locale} m={getMessages(locale)} />;
}
