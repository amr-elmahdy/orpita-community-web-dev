/** Home page route: assembles the home sections for the locale. */
import { notFound } from 'next/navigation';
import Footer from '@/components/shared/Footer';
import Games from '@/components/home/Games';
import Hero from '@/components/home/Hero';
import HowWeWork from '@/components/shared/HowWeWork';
import Join from '@/components/shared/Join';
import Nav from '@/components/shared/Nav';
import ScrollProgress from '@/components/shared/ScrollProgress';
import Story from '@/components/home/Story';
import Ticker from '@/components/home/Ticker';
import WhoWeAre from '@/components/page/about/WhoWeAre';
import { isLocale } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { homePageJsonLd } from '@/lib/schema';
import '@/styles/routes/home.scss';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageJsonLd(locale, messages)) }} />
      <a className="skip-link" href="#main-content">
        {messages.skip}
      </a>
      <ScrollProgress />
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <Nav messages={messages} locale={locale} />
      <main id="main-content" tabIndex={-1}>
        <Hero locale={locale} messages={messages} />
        <Ticker t={messages.ticker} />
        <WhoWeAre locale={locale} pauseLabel={messages.games.pause} resumeLabel={messages.games.resume} />
        <HowWeWork locale={locale} messages={messages} cycle={false} />
        <Games locale={locale} messages={messages} />
        <Story locale={locale} messages={messages} />
        <Join locale={locale} messages={messages} hideIntroText />
      </main>
      <Footer messages={messages} locale={locale} />
    </>
  );
}
