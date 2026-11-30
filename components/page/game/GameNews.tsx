import type { GameNewsItem } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { pageUrl } from "@/lib/site";
import Arrow from "../../shared/Arrow";

/** Articles about this game, in the same card style as the home page news. */
export default function GameNews({ items, locale, messages }: { items: GameNewsItem[]; locale: Locale; messages: Messages }) {
  return (
    <section className="gp-news journey-news" aria-labelledby="gp-news-title">
      <div className="wrap">
        <h2 id="gp-news-title">News</h2>
        <div className="news">
          {items.map((item) => (
            <article className="glass nc sp" key={item.slug}>
              <div className="im">
                <img alt={item.alt} width={640} height={360} decoding="async" src={item.image} />
              </div>
              <div className="nc-copy">
                <span className="mono">{item.date}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <a className="btn news-primary" href={pageUrl(locale, `news/${item.slug}/`)}>
                  {messages.story.readArticle} <Arrow />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
