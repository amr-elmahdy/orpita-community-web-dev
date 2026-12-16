import PageShell from "../../shared/PageShell";
import OverviewHero from "../../shared/OverviewHero";
import OverviewSection from "../../shared/OverviewSection";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import RevealMotion from "../../shared/RevealMotion";
import NewsGrid from "./NewsGrid";
import NewsFeatured from "./NewsFeatured";
import { FEATURED_NEWS, newsRows, shortDate } from "@/content/news/rows";

/** News index: header with numbers, featured articles, then all news with filters. English text on both language routes for now. */
export default function NewsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const all = newsRows(locale);
  const featured = FEATURED_NEWS.map((slug) => all.find((article) => article.slug === slug)!).filter(Boolean);
  const events = all.filter((article) => article.kind === "event").length;
  const latest = shortDate(Math.max(...all.map((article) => article.time)));
  return (
    <PageShell locale={locale} messages={messages} path="news/" mainClassName="cp gm nw">
      <OverviewHero
        locale={locale}
        title="News"
        intro="Events, game news and devlogs from Orpita."
        stats={[
          { label: "Articles", value: all.length },
          { label: "Events", value: events },
          { label: "Latest", value: latest, valueClassName: "nw-stat-date" },
        ]}
      />

      <OverviewSection className="gm-sec-feat" label="Featured articles">
        <NewsFeatured
          items={featured}
          labels={{ read: "Read the article", published: "Published", type: "Type", season: "Season", dots: "Featured articles", prev: "Previous article", next: "Next article" }}
        />
      </OverviewSection>

      <OverviewSection labelledBy="nw-all-title">
        <aside className="nw-seasons" aria-label="Seasons">
          <p>
            News tells you what happened. Seasons show what each one added up to: the games, the
            jams, the partnerships and the articles that came out of it.
          </p>
          <Button variant="small" href={`/${locale}/seasons/`}>
            Browse the seasons <Arrow />
          </Button>
        </aside>
        <h2 id="nw-all-title">All news</h2>
        <NewsGrid items={all} />
      </OverviewSection>
      <RevealMotion variant="games" />
    </PageShell>
  );
}
