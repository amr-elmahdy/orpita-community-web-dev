/** Under-construction route (/en/under-construction). Not indexed. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import UnderConstructionPage from '@/components/page/underconstruction/UnderConstructionPage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';

// English only, like the identity preview.
export const generateStaticParams = () => locales.filter((l) => l === 'en').map((locale) => ({ locale }));

type Props = { params: Promise<{ locale: string }> };

export const metadata: Metadata = {
  title: 'Under construction | Orpita Community',
  robots: { index: false, follow: false },
};

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <UnderConstructionPage locale={locale} messages={getMessages(locale)} />;
}
