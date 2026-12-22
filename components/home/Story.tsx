/** Story section: our story and the latest news cards. */
import { getMilestones } from "@/content/story";
import { newsRows } from "@/content/news/rows";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../shared/Arrow";
import Button from "../shared/Button";
import NewsCard from "../shared/NewsCard";
import Timeline from "./Timeline";

export default function Story({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.story;
  // Newest first, the order the news index opens on. The list itself is file order, not editorial.
  const news = [...newsRows(locale)].sort((a, b) => b.time - a.time).slice(0, 3);
  return (
    <section id="story">
      <div className="wrap">
        <div className="sh">
          <div>
            <h2 className="section-title">{t.title}</h2>
            <p>{t.text}</p>
          </div>
        </div>
        <Timeline milestones={getMilestones(locale, messages)} t={t} />
        <div className="journey-news" id="news">
          <div className="news">
            {news.map((row) => (
              <NewsCard key={row.slug} article={row} locale={locale} />
            ))}
          </div>
          <div className="journey-all">
            <Button variant="primary" href={`/${locale}/news/`}>
              {t.seeAllNews} <Arrow />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
