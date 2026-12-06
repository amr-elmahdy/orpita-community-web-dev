import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { dirOf, isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { canonicalFor, INDEXABLE, jsonLdFor, SITE } from '@/lib/site';
import Script from 'next/script';
import RootDocument from '@/components/shared/RootDocument';
import '@/styles/globals.scss';

export const dynamicParams = false;

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  const image = `${SITE.assetOrigin}/og-community.webp`;
  const url = canonicalFor(locale);
  return {
    title: messages.meta.title,
    description: messages.meta.description,
    // Previews stay out of search results; only a production build with NEXT_PUBLIC_INDEXABLE=1 is indexable.
    robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
    alternates: {
      canonical: canonicalFor('en'),
      /* The site is English-only: the canonical is always the English URL. */
      languages: { en: canonicalFor('en'), 'x-default': canonicalFor('en') },
    },
    openGraph: {
      type: 'website',
      locale: messages.meta.ogLocale,
      siteName: messages.meta.siteName,
      title: messages.meta.title,
      description: messages.meta.socialDescription,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: messages.meta.siteName }],
    },
    twitter: { card: 'summary_large_image', title: messages.meta.title, description: messages.meta.twitterDescription, images: [image] },
  };
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <RootDocument lang={locale} dir={dirOf(locale)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFor(locale, getMessages(locale))) }} />
      {children}
      <Script src="/identity/identity.js" strategy="afterInteractive" />
    </RootDocument>
  );
}
