import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { dirOf, isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { canonicalFor, INDEXABLE, SITE } from '@/lib/site';
import { headMetadata } from '@/lib/head';
import { organizationJsonLd } from '@/lib/schema';
import RootDocument from '@/components/shared/RootDocument';
import Analytics from '@/components/shared/Analytics';
import '@/styles/globals.scss';
import '@/styles/motion.scss';

export const dynamicParams = false;

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  return headMetadata({
    title: messages.meta.title,
    description: messages.meta.description,
    /* The share card and the card's own line word the home page differently from the tab. */
    ogDescription: messages.meta.socialDescription,
    twitterDescription: messages.meta.twitterDescription,
    canonical: canonicalFor(locale),
    languages: { en: canonicalFor('en'), ar: canonicalFor('ar'), 'x-default': canonicalFor('en') },
    ogUrl: canonicalFor(locale),
    image: { url: `${SITE.assetOrigin}/og-community.webp`, width: 1200, height: 630, alt: messages.meta.siteName },
    type: 'website',
    ogLocale: messages.meta.ogLocale,
    siteName: messages.meta.siteName,
    indexable: INDEXABLE,
  });
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b0629' };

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
    <RootDocument lang={locale === "ar" ? "ar-EG" : "en"} dir={dirOf(locale)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(locale, getMessages(locale))) }} />
      {children}
      <Analytics locale={locale} />
    </RootDocument>
  );
}
