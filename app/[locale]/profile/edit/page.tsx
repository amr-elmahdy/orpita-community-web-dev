/** Edit-my-profile route (/en/profile/edit, /ar/profile/edit). English copy on both routes until Arabic text exists. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import EditProfilePage from '@/components/page/profile/EditProfilePage';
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
    path: 'profile/edit/',
    title: 'Your member profile | Orpita Community',
    description: 'Create and edit your Orpita Community member profile: name, specialization, bio, photo and links.',
    image: '/images/games/the-last-lantern/the-last-lantern-banner.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <EditProfilePage locale={locale} m={getMessages(locale)} />;
}
