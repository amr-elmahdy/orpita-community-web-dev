import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import Arrow from "../../shared/Arrow";
import { SITE } from "@/lib/site";

/**
 * Code of Conduct. Plain-language draft written for review, not legal advice.
 * The last section lists the points only Amr can decide; it must stay until he answers.
 */
export default function CodeOfConductPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <>
      <div className="quiet-bg" aria-hidden="true"><i /><i /><i /><i /></div>
      <SubNav locale={locale} messages={messages} path="code-of-conduct/" />
      <main id="main-content" className="cp gm privacy-page" lang="en" dir="ltr">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}><Arrow /> {messages.pages.home}</a>
            <h1>Code of Conduct</h1>
            <p>How we treat each other here, on the Discord server and at our events.</p>
          </div>
        </header>
        <div className="wrap privacy-content">
          <section><h2>Where this applies</h2>
            <p>This code covers comments on this site, the Orpita Discord server, community game jams and any event we run. It applies to everyone taking part, including organisers and volunteers.</p>
          </section>
          <section><h2>How we want people to behave</h2>
            <ul>
              <li>Be direct about the work and kind about the person. Critique a game, a design or an idea, not the person who made it.</li>
              <li>Assume someone may be new. Questions that feel obvious to you are the reason a community is useful.</li>
              <li>Give credit for art, music, code and ideas that are not yours.</li>
              <li>Ask before sharing someone else&apos;s work, screenshots or private messages.</li>
              <li>Keep feedback specific enough to act on. &quot;This part is confusing&quot; helps more than &quot;this is bad&quot;.</li>
            </ul>
          </section>
          <section><h2>What is not allowed</h2>
            <ul>
              <li>Harassment, threats, hate speech or slurs aimed at anyone for who they are.</li>
              <li>Sexual content or attention in community spaces, and any sexual content involving minors.</li>
              <li>Sharing someone&apos;s private information without their permission.</li>
              <li>Spam, unsolicited advertising, scams, or links to pirated games and assets.</li>
              <li>Deliberately disrupting a jam, a stream or a discussion after being asked to stop.</li>
              <li>Passing off someone else&apos;s work as your own, or submitting it to a jam as an entry.</li>
            </ul>
          </section>
          <section><h2>Reporting a problem</h2>
            <p>If something happens, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with what happened, where it happened and any links or screenshots. If the problem is on Discord, you can also message a moderator there.</p>
            <p>Reports are read by the organisers. Please do not post a report publicly, and do not confront the person yourself if it feels unsafe.</p>
          </section>
          <section><h2>What happens after a report</h2>
            <p>We look at what was reported and talk to the people involved where that helps. Depending on what we find, we may remove a comment, give a warning, mute or remove someone from the server, or decline a jam entry. We keep a record of reports so a pattern is visible.</p>
            <p>We will not share who reported something with the person reported, unless keeping it private would make the situation unsafe for someone.</p>
          </section>
          <section className="legal-open"><h2>Points needing a decision</h2>
            <p>This page is a draft written for review. It is general wording, not legal advice, and the points below are open until Amr decides them.</p>
            <ul>
              <li>Who handles reports. The page says &quot;the organisers&quot; because there is no named moderation team yet; a named contact or a small team would be clearer.</li>
              <li>How long a report takes to answer. No time is promised on the page.</li>
              <li>Whether there is an appeal route after a decision, and who hears it.</li>
              <li>Whether the Discord server has its own rules that should be linked or merged into this page.</li>
              <li>Whether minors need a guardian&apos;s consent for events, and whether events need a separate safety note.</li>
              <li>Whether the code is adopted as-is by jam participants through the jam sign-up form.</li>
            </ul>
            <p className="legal-defaults-note" style={{ marginTop: '32px' }}>Defaults applied while the points above are open. Each line says what was open, what was picked, and that it can be changed.</p>
            <ul className="legal-defaults">
              <li>Open: who handles reports. Picked: the organisers, reached at the email on this page, until a named moderation team exists. Changeable.</li>
              <li>Open: how long a report takes to answer. Picked: an acknowledgement within 7 days. Changeable.</li>
              <li>Open: appeal route. Picked: reply to the decision within 14 days and a second organiser reviews it. Changeable.</li>
              <li>Open: Discord rules. Picked: the Discord keeps its own rules, linked from here, and this code applies on top. Changeable.</li>
              <li>Open: minors at events. Picked: under-18s take part with a guardian&apos;s consent, and each event carries a short safety note. Changeable.</li>
              <li>Open: jam adoption. Picked: signing up to a jam accepts this code. Changeable.</li>
            </ul>

          </section>
        </div>
      </main>
      <Footer messages={messages} />
    </>
  );
}
