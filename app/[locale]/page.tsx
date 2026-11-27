/** Home page route: assembles the home sections for the locale. */
import { notFound } from 'next/navigation';
import Footer from '@/components/shared/Footer';
import Games from '@/components/home/Games';
import Hero from '@/components/home/Hero';
import HowWeWork from '@/components/home/HowWeWork';
import Join from '@/components/home/Join';
import Nav from '@/components/shared/Nav';
import ScrollProgress from '@/components/shared/ScrollProgress';
import Story from '@/components/home/Story';
import Ticker from '@/components/home/Ticker';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  return (
    <>
      <a className="skip-link" href="#main-content">
        {m.skip}
      </a>
      <ScrollProgress />
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <Nav locale={locale} m={m} />
      <main id="main-content" tabIndex={-1}>
        <Hero m={m} />
        <Ticker t={m.ticker} />
        <HowWeWork locale={locale} m={m} />
        <Games locale={locale} m={m} />
        <Story locale={locale} m={m} />
        <Join locale={locale} m={m} />
      </main>
      <Footer m={m} />
    </>
  );
}
