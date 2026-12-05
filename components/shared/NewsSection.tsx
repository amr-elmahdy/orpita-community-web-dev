import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { pageUrl } from "@/lib/site";
import Arrow from "./Arrow";

export interface NewsCardItem {
  slug: string;
  date: string;
  title: string;
  text: string;
  image: string;
  alt: string;
}

/** Article cards in the shared "news" style used on the article, game and home pages. The card is not a link; the button is. */
export default function NewsSection({ titleId, title, items, locale, messages, className = "" }: { titleId: string; title: string; items: NewsCardItem[]; locale: Locale; messages: Messages; className?: string }) {
  if (items.length === 0) return null;
  return (
    <section className={`gp-news journey-news${className ? ` ${className}` : ""}`} aria-labelledby={titleId}>
      <div className="wrap">
        <h2 id={titleId}>{title}</h2>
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
                <a className="btn s news-primary" href={pageUrl(locale, `news/${item.slug}/`)}>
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
