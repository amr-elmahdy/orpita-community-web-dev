import type { Metadata } from 'next';
import Link from 'next/link';
import Script from 'next/script';

// "/" sends visitors to the English site. The Arabic routes still exist by URL; nothing
// redirects to them for now, so a visitor with an Arabic browser language lands on English.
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
