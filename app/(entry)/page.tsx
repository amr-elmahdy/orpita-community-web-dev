import type { Metadata } from 'next';
import Link from 'next/link';
import Script from 'next/script';

// "/" only sends visitors to a language. Both language pages hold the real content.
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
        {`location.replace(/^ar/i.test(navigator.language) ? '/ar/' : '/en/');`}
      </Script>
      <p>
        <Link href="/en/">English</Link> · <Link href="/ar/">العربية</Link>
      </p>
    </>
  );
}
