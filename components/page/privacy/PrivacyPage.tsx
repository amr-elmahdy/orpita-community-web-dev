import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Footer from "../../shared/Footer";
import { SITE } from "@/lib/site";
import Nav from "@/components/shared/Nav";
import Arrow from "../../shared/Arrow";

export default function PrivacyPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const appCheckEnabled = Boolean(process.env.NEXT_PUBLIC_APPCHECK_SITE_KEY?.trim());
  return <>
    <div className="quiet-bg" aria-hidden="true"><i /><i /><i /><i /></div>
    <Nav messages={messages} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} />
    <main id="main-content" className="cp gm privacy-page" lang="en" dir="ltr">
      <header className="gm-hero">
        <span className="gm-hero-glow" aria-hidden="true" />
        <div className="gm-hero-body wrap">
          <a className="ar-back" href={`/${locale}/`}>
            <Arrow /> {messages.pages.home}
          </a>
          <h1>Privacy</h1>
          <p>What we keep when you rate a game or leave a comment.</p>
        </div>
      </header>
      <div className="wrap privacy-content">
        <section><h2>Ratings and your browser</h2>
          <p>You can browse without an account being created. When you first rate, comment or vote on a comment, we create a random anonymous account and keep it in your browser. You do not need to give us an email address or password.</p>
          <p>We use that account to limit ratings to one per game and connect your comments and comment votes to the same account. Clearing your browser data, using private browsing or changing browsers can give you a new account.</p>
        </section>
        <section><h2>Comments are visible to other visitors</h2>
          <p>We store the name, comment and built-in avatar you choose, along with the time you post. Your comment, name and avatar can be shown on the site. A game comment can also show your rating.</p>
          <p>Please do not include private information in a comment. You can choose a display name rather than your real name.</p>
        </section>
        <section><h2>Remembering your name</h2>
          <p>After you post a comment, we remember the name you entered on that device so your next comment can start with the same name. You can edit it before posting. That saved copy stays in your browser and is not synced to other devices.</p>
        </section>
        <section><h2>Google services and bot protection</h2>
          <p>We use Google Firebase to host the site and store ratings, comments and anonymous accounts.</p>
          {appCheckEnabled
            ? <p>We use Google reCAPTCHA to help protect ratings and comments from bots. Google may process information about your browser and connection, including your IP address, for this protection.</p>
            : <p>Google reCAPTCHA bot protection is being prepared but is not active in this preview.</p>}
          <p>Read Google&apos;s <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> for how its services handle information.</p>
        </section>
        <section><h2>What we do not collect</h2>
          <p>Our site code does not store your IP address or create a device fingerprint. The site does not currently use an analytics tool. These statements do not mean that the services used to run or protect the site process no connection information.</p>
        </section>
        <section><h2>Your choices</h2>
          {process.env.NEXT_PUBLIC_COMMENT_LIFECYCLE === "true" && <p>While this browser still recognizes your account, you can edit or delete your own comment. A deleted comment is no longer shown on the site and you cannot bring it back. We may still keep deleted comments and earlier versions in our records. They are not available to other visitors through the site. After deleting, you can write a new comment on that page. Only one comment from your account is visible on a page at a time.</p>}
          <p>You can browse without rating or commenting. You can remove the saved anonymous account and remembered name by clearing this site&apos;s data in your browser. This does not remove ratings or comments already stored with us.</p>
          <p>To ask about your data or request removal of a comment, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Include a link to the page and enough detail to find the comment. We may need more information to check the request.</p>
        </section>
      </div>
    </main>
    <Footer messages={messages} />
  </>;
}

