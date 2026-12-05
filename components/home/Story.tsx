/** Story section: our story and the latest news cards. */
import { getMilestones, getNews } from "@/data/story";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";
import Arrow from "../shared/Arrow";
import ArchiveArt from "./ArchiveArt";
import Timeline from "./Timeline";

export default function Story({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.story;
  const news = getNews(locale, messages);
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
            {news.map((item) => (
              <article className="glass nc sp" key={item.title}>
                <div className="im">
                  {item.art ? (
                    <ArchiveArt label={t.archiveLabel} id="archive-grad-news" />
                  ) : (
                    <img alt={item.alt} loading="lazy" src={item.image} />
                  )}
                </div>
                <div className="nc-copy">
                  <span className="mono">{item.date}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  {item.href && (
                    <a className="btn s news-primary" href={item.href}>
                      {item.cta} <Arrow />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div className="journey-all">
            <a className="btn s" href={`${SITE.origin}/${locale}/news/`}>
              {t.seeAllNews} <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
