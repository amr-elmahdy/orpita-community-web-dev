import Arrow from "./Arrow";
import { KIND_LABELS, seasonLabel, type NewsRow } from "@/content/news/rows";

/**
 * The news card: the one the /news/ index renders, shared with the home news strip and the end of
 * the article and game pages. Markup moved here unchanged from NewsGrid's renderCard.
 */
export default function NewsCard({ article }: { article: NewsRow }) {
  return (
    <article className="gm-card glass">
      <div className="gm-card-media">
        <img src={article.image.src} width={article.image.width} height={article.image.height} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="gm-card-body">
        <ul className="gp-badges nw-chips">
          <li>{KIND_LABELS[article.kind]}</li>
          <li>{seasonLabel(article.season)}</li>
        </ul>
        <h3>
          <a href={article.href}>{article.title}</a>
        </h3>
        <p className="gm-card-sum">{article.description}</p>
        <div className="gm-card-actions">
          <span className="gm-card-view">
            Read the article <Arrow />
          </span>
          <time className="nw-card-date" dateTime={new Date(article.time).toISOString().slice(0, 10)}>
            {article.dateLabel}
          </time>
        </div>
      </div>
    </article>
  );
}
