import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import Arrow from "../../shared/Arrow";
import { SITE } from "@/lib/site";

/**
 * Terms of Use. Plain-language draft written for review, not legal advice.
 * The last section lists the points only Amr can decide; it must stay until he answers.
 */
export default function TermsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <>
      <div className="quiet-bg" aria-hidden="true"><i /><i /><i /><i /></div>
      <SubNav locale={locale} messages={messages} path="terms/" />
      <main id="main-content" className="cp gm privacy-page" lang="en" dir="ltr">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}><Arrow /> {messages.pages.home}</a>
            <h1>Terms of Use</h1>
            <p>What you agree to when you browse, rate or comment on this site.</p>
          </div>
        </header>
        <div className="wrap privacy-content">
          <section><h2>Using the site</h2>
            <p>This site is run by Orpita Community, a volunteer game-making community. You can read every page without an account. Using the site means you accept these terms and the Code of Conduct.</p>
            <p>The site is offered as it is. Pages, games and features can change, and something can be unavailable while we work on it.</p>
          </section>
          <section><h2>Ratings and comments</h2>
            <p>Rating a game or writing a comment creates a random anonymous account in your browser, as described in the Privacy page. One rating per game is kept. Comments, the display name you choose and your avatar can be shown to other visitors.</p>
            <p>Please write in a way you would be happy for anyone to read. Do not post private information about yourself or anyone else.</p>
          </section>
          <section><h2>Your comments stay yours</h2>
            <p>You keep ownership of what you write. By posting, you allow us to show that comment on the site, keep it in our records, and remove it if it breaks these terms or the Code of Conduct.</p>
            <p>We do not promise to keep any comment. A comment can be removed, and a page or the whole site can close, without notice.</p>
          </section>
          <section><h2>Community behaviour</h2>
            <p>The <a href={`/${locale}/code-of-conduct/`}>Code of Conduct</a> applies to comments here, to the Discord server and to community events. Breaking it can lead to a comment being removed or access being withdrawn.</p>
          </section>
          <section><h2>Games, downloads and other sites</h2>
            <p>Games linked from this site are made by the community and may be hosted somewhere else, such as itch.io. Their own terms and privacy practices apply once you leave this site. We do not control those services and cannot promise a download is free of problems.</p>
          </section>
          <section><h2>Names and logos</h2>
            <p>Orpita, Orpita Community and the site&apos;s logos belong to the community. Do not use them in a way that suggests an official partnership you do not have.</p>
          </section>
          <section><h2>Changes and questions</h2>
            <p>These terms can change as the site grows. The current version is always on this page. If something here is unclear, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
          </section>
          <section className="legal-open"><h2>Points needing a decision</h2>
            <p>This page is a draft written for review. It is general wording, not legal advice, and the points below are open until Amr decides them.</p>
            <ul>
              <li>Governing law and the country whose courts would settle a dispute. Nothing is named on this page because only Amr knows which legal entity or individual runs Orpita.</li>
              <li>Whether Orpita is a registered organisation, a team inside a university, or an informal group. That decides whether the page speaks as an entity or as a group of individuals.</li>
              <li>Age. The page currently assumes visitors of any age can read, and does not state a minimum age for commenting or for the Discord server.</li>
              <li>Whether there is a formal takedown route for a comment, and how long we say a request takes to answer.</li>
              <li>Whether game downloads need their own terms, licences or a licence statement per game.</li>
            </ul>
            <p className="legal-defaults-note" style={{ marginTop: '32px' }}>Defaults applied while the points above are open. Each line says what was open, what was picked, and that it can be changed.</p>
            <ul className="legal-defaults">
              <li>Open: governing law and courts. Picked: law of Egypt, courts of Alexandria. Changeable.</li>
              <li>Open: whether Orpita is an entity or a group. Picked: an informal volunteer group of individuals, not a registered entity. Changeable.</li>
              <li>Open: minimum age. Picked: 13 to comment or join the Discord, and under-18s take part in events with a guardian&apos;s consent. Changeable.</li>
              <li>Open: takedown route and reply time. Picked: a removal request by email, answered within 7 days. Changeable.</li>
              <li>Open: terms and licences for game downloads. Picked: no separate download terms here; each game keeps its own licence and links to it. Changeable.</li>
            </ul>

          </section>
        </div>
      </main>
      <Footer messages={messages} />
    </>
  );
}
