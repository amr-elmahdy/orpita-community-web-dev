import Footer from '@/components/Footer';
import Games from '@/components/Games';
import Hero from '@/components/Hero';
import HowWeWork from '@/components/HowWeWork';
import Join from '@/components/Join';
import Nav from '@/components/Nav';
import ScrollProgress from '@/components/ScrollProgress';
import Story from '@/components/Story';
import Ticker from '@/components/Ticker';

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <ScrollProgress />
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <Nav />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Ticker />
        <HowWeWork />
        <Games />
        <Story />
        <Join />
      </main>
      <Footer />
    </>
  );
}
