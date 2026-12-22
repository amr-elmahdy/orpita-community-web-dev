/** Under-construction route (/en/under-construction). Not indexed. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import UnderConstructionPage from '@/components/page/underconstruction/UnderConstructionPage';
import { isLocale, locales } from '@/i18n/config';
import { pageMetadata } from '@/lib/site';

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({
    locale,
    path: 'under-construction/',
    title: locale === 'ar' ? 'Orpita Game Jam — جاي قريب' : 'Orpita Game Jam — Coming Soon',
    description:
      locale === 'ar'
        ? 'Orpita Game Jam جاي في السيزون الجديد. لحد ما يجهز، بص على ألعابنا والجامز اللي شاركنا فيها.'
        : 'The Orpita Game Jam arrives with the new season. Until then, explore our games and the jams we have entered.',
    image: { src: '/og-community.webp', width: 1200, height: 630 },
    type: 'website',
    noindex: true,
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <UnderConstructionPage locale={locale} />;
}
