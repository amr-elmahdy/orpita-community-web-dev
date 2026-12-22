import type { Metadata, Viewport } from 'next';
import NotFoundPage from '@/components/page/notfound/NotFoundPage';
import PageShell from '@/components/shared/PageShell';
import { getMessages } from '@/i18n';
import RootDocument from '@/components/shared/RootDocument';
import '@/styles/globals.scss';
import '@/styles/motion.scss';
import '@/styles/routes/notfound.scss';

// Served by the host for any address that does not exist (404.html). English for now; links follow the language in the address.
export const metadata: Metadata = {
  title: 'Page not found | Orpita Community',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b0629' };

export default function GlobalNotFound() {
  const messages = getMessages('en');
  /* The same shell every other page wears. The 404 only names its own main class; the background,
     the skip link, the nav, the landmark and the footer all come from PageShell. */
  return (
    <RootDocument lang="en" dir="ltr">
      <PageShell locale="en" messages={messages} mainClassName="nf">
        <NotFoundPage />
      </PageShell>
    </RootDocument>
  );
}
