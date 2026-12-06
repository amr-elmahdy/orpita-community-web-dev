import type { Metadata, Viewport } from 'next';
import NotFoundPage from '@/components/page/notfound/NotFoundPage';
import Nav from '@/components/shared/Nav';
import Footer from '@/components/shared/Footer';
import SkipLink from '@/components/shared/SkipLink';
import { getMessages } from '@/i18n';
import RootDocument from '@/components/shared/RootDocument';
import '@/styles/globals.scss';

// Served by the host for any address that does not exist (404.html). English for now; links follow the language in the address.
export const metadata: Metadata = {
  title: 'Page not found | Orpita Community',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function GlobalNotFound() {
  const messages = getMessages('en');
  /* The same order PageShell gives every other page: skip link, nav, main, footer. */
  return (
    <RootDocument lang="en" dir="ltr">
      <SkipLink label={messages.skip} />
      <Nav messages={messages} joinHref="/en/join/" homeHref="/en/" />
      <NotFoundPage />
      <Footer messages={messages} />
    </RootDocument>
  );
}

