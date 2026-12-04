import type { Metadata, Viewport } from 'next';
import NotFoundPage from '@/components/page/notfound/NotFoundPage';
import SubNav from '@/components/page/SubNav';
import Footer from '@/components/shared/Footer';
import { getMessages } from '@/i18n';
import '@/styles/globals.scss';

// Served by the host for any address that does not exist (404.html). English for now; links follow the language in the address.
export const metadata: Metadata = {
  title: 'Page not found | Orpita Community',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr">
      <body>
        <SubNav locale="en" messages={getMessages('en')} path="" noLang />
        <NotFoundPage />
        <Footer messages={getMessages('en')} />
      </body>
    </html>
  );
}

