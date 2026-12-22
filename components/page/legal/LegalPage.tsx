import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";

/** Legal: Terms, Privacy and Code of Conduct on one page, three anchored sections. */
export default function LegalPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const appCheckEnabled = Boolean(process.env.NEXT_PUBLIC_APPCHECK_SITE_KEY?.trim());
  return (
    <PageShell locale={locale} messages={messages} mainClassName="cp gm privacy-page">
      <PageHero locale={locale} title="Legal">
        <p>Terms of Use, Privacy and the Code of Conduct, in one place.</p>
      </PageHero>
      <nav className="wrap" aria-label="Legal sections">
        <a href="#terms">Terms of Use</a> · <a href="#privacy">Privacy</a> · <a href="#code-of-conduct">Code of Conduct</a>
      </nav>
      <div className="wrap privacy-content" id="terms"><h2>Terms of Use</h2>
          <section><h2>Using the site</h2>
            <p>This site is run by Orpita Community, a volunteer game-making community. It is not a registered organisation: the organisers run it as individuals, and nothing here creates a company or a partnership.</p>
            <p>You can read every page without an account. Using the site means you accept these terms and the Code of Conduct.</p>
            <p>You need to be 13 or older to comment or to join the Discord server. If you are under 18, you take part in events with a guardian&apos;s consent.</p>
            <p>The site is offered as it is. Pages, games and features can change, and something can be unavailable while we work on it.</p>
          </section>
          <section><h2>Ratings and comments</h2>
            <p>Rating a game or writing a comment creates a random anonymous account in your browser, as described in the Privacy page. One rating per game is kept. Comments, the display name you choose and your avatar can be shown to other visitors.</p>
            <p>Please write in a way you would be happy for anyone to read. Do not post private information about yourself or anyone else.</p>
          </section>
          <section><h2>Your comments stay yours</h2>
            <p>You keep ownership of what you write. By posting, you allow us to show that comment on the site, keep it in our records, and remove it if it breaks these terms or the Code of Conduct.</p>
            <p>We do not promise to keep any comment. A comment can be removed, and a page or the whole site can close, without notice.</p>
            <p>You can ask for a comment to be removed by emailing <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We answer a removal request within 7 days.</p>
          </section>
          <section><h2>Community behaviour</h2>
            <p>The <a href="#code-of-conduct">Code of Conduct</a> applies to comments here, to the Discord server and to community events. Breaking it can lead to a comment being removed or access being withdrawn.</p>
          </section>
          <section><h2>Games, downloads and other sites</h2>
            <p>Games linked from this site are made by the community and may be hosted somewhere else, such as itch.io. Their own terms and privacy practices apply once you leave this site. We do not control those services and cannot promise a download is free of problems.</p>
            <p>Every game keeps its own licence, and its page links to it. These terms do not add download terms of their own.</p>
          </section>
          <section><h2>Names and logos</h2>
            <p>Orpita, Orpita Community and the site&apos;s logos belong to the community. Do not use them in a way that suggests an official partnership you do not have.</p>
          </section>
          <section><h2>Governing law</h2>
            <p>These terms are governed by the law of Egypt. A dispute about them is settled in the courts of Alexandria.</p>
          </section>
          <section><h2>Changes and questions</h2>
            <p>These terms can change as the site grows. The current version is always on this page. If something here is unclear, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
          </section>
      </div>
      <div className="wrap privacy-content" id="privacy"><h2>Privacy</h2>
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
      <div className="wrap privacy-content" id="code-of-conduct"><h2>Code of Conduct</h2>
          <section><h2>Where this applies</h2>
            <p>This code covers comments on this site, the Orpita Discord server, community game jams and any event we run. It applies to everyone taking part, including organisers and volunteers.</p>
            <p>The <a href={SITE.discord.invite}>Discord server</a> keeps its own rules, and this code applies on top of them.</p>
            <p>Signing up to a jam means you accept this code.</p>
            <p>If you are under 18, you take part in events with a guardian&apos;s consent. Each event carries a short safety note with what that means for that event.</p>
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
            <p>If something happens, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with what happened, where it happened and any links or screenshots. Reports go to the organisers at that address, and they are the only people who read them. If the problem is on Discord, you can also message a moderator there.</p>
            <p>Please do not post a report publicly, and do not confront the person yourself if it feels unsafe.</p>
          </section>
          <section><h2>What happens after a report</h2>
            <p>We acknowledge a report within 7 days. We look at what was reported and talk to the people involved where that helps. Depending on what we find, we may remove a comment, give a warning, mute or remove someone from the server, or decline a jam entry. We keep a record of reports so a pattern is visible.</p>
            <p>We will not share who reported something with the person reported, unless keeping it private would make the situation unsafe for someone.</p>
            <p>If you disagree with a decision, reply to the same email within 14 days. A second organiser reviews it and answers you.</p>
          </section>
      </div>
    </PageShell>
  );
}
