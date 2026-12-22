/** Admin analytics route: noindex, not in nav/sitemap. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminPage from '@/components/page/admin/AdminPage';
import { isLocale } from '@/i18n/config';
import { localeMetadata, staticLocaleParams } from '@/lib/site';

export const generateStaticParams = staticLocaleParams;
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, {
    path: 'admin/', title: 'Admin', description: 'Owner analytics.',
    image: { src: '/og-community.webp', width: 1200, height: 630 }, type: 'website', noindex: true,
  });
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminPage />;
}
