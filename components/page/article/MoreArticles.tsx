import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { articleCards } from "@/content/article-cards";
import { pageUrl } from "@/lib/site";
import Arrow from "../../shared/Arrow";

/** The other articles, in the same card style as the game page News section. The card is not a link; the button is. */
export default function MoreArticles({ current, locale, messages }: { current: string; locale: Locale; messages: Messages }) {
  const items = articleCards().filter((c) => c.slug !== current);
  if (items.length === 0) return null;
  return (
    <section className="gp-news journey-news ar-more" aria-labelledby="ar-more-title">
      <div className="wrap">
        <h2 id="ar-more-title">More articles</h2>
        <div className="news">
          {items.map((item) => (
            <article className="glass nc sp" key={item.slug}>
              <div className="im">
                <img alt={item.alt} width={640} height={360} loading="lazy" decoding="async" src={item.image} />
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
