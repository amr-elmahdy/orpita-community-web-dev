import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, locales } from '@/i18n/config';

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: 'News | Orpita Community',
    robots: { index: false, follow: true },
  };
}

/** The news list lives on the home page. This tiny page sends people there. */
export default async function NewsIndex({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const to = `/${locale}/#news`;
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${to}`} />
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', background: '#07051a', color: '#f3efff' }}>
      <div>
        <h1 style={{ fontSize: 28, margin: '0 0 12px' }}>Taking you to the news</h1>
        <p style={{ margin: '0 0 20px', color: '#a99fd1' }}>If nothing happens, use the link below.</p>
        <Link href={to} style={{ display: 'inline-block', padding: '12px 22px', borderRadius: 999, background: 'linear-gradient(135deg,#4a2fe0,#9b7bff)', color: '#fff', textDecoration: 'none', fontWeight: 600 }}>
          Go to the news
        </Link>
      </div>
    </main>
    </>
  );
}
