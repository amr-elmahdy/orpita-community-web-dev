import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";

/** Code of Conduct: how people treat each other on the site, the Discord server and at events. */
export default function CodeOfConductPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <PageShell locale={locale} messages={messages} mainClassName="cp gm privacy-page">
      <PageHero locale={locale} homeLabel={messages.pages.home} title="Code of Conduct">
        <p>How we treat each other here, on the Discord server and at our events.</p>
      </PageHero>
      <div className="wrap privacy-content">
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
