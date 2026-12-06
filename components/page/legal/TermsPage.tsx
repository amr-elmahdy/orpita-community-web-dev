import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";

/** Terms of Use: using the site, rating games, commenting, and the rules that come with them. */
export default function TermsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <PageShell locale={locale} messages={messages} mainClassName="cp gm privacy-page">
      <PageHero locale={locale} homeLabel={messages.pages.home} title="Terms of Use">
        <p>What you agree to when you browse, rate or comment on this site.</p>
      </PageHero>
      <div className="wrap privacy-content">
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
            <p>The <a href={`/${locale}/code-of-conduct/`}>Code of Conduct</a> applies to comments here, to the Discord server and to community events. Breaking it can lead to a comment being removed or access being withdrawn.</p>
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
    </PageShell>
  );
}
