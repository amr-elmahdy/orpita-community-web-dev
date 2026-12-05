import type { Metadata } from 'next';
import Link from 'next/link';
import Script from 'next/script';

// "/" sends visitors to the English site.
export const metadata: Metadata = {
  title: 'Orpita Community',
  robots: { index: false, follow: true },
  alternates: { canonical: '/en/' },
};

export default function Entry() {
  return (
    <>
      <noscript>
        <meta httpEquiv="refresh" content="0; url=/en/" />
      </noscript>
      <Script id="pick-language" strategy="beforeInteractive">
        {`location.replace('/en/');`}
      </Script>
      <p>
        <Link href="/en/">English</Link>
      </p>
    </>
  );
}
