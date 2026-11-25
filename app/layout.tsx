import type { Metadata, Viewport } from 'next';
import { INDEXABLE, jsonLd, SITE } from '@/lib/site';
import '@/styles/globals.scss';

const image = `${SITE.assetOrigin}/og-community.webp`;

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  // Previews stay out of search results; only a production build with NEXT_PUBLIC_INDEXABLE=1 is indexable.
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  alternates: { canonical: SITE.canonical },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.socialDescription,
    url: SITE.canonical,
    images: [{ url: image, width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.title,
    description: SITE.twitterDescription,
    images: [image],
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
