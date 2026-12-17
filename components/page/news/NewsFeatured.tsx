"use client";

import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import BadgeList from "../../shared/BadgeList";
import FeaturedSlider from "../../shared/FeaturedSlider";
import { TYPE_LABELS, seasonLabel, type NewsRow } from "@/content/news/rows";

type Labels = { read: string; published: string; type: string; season: string; dots: string; prev: string; next: string };

/**
 * Featured articles: one at a time in the shared featured slider. This file is the article slide
 * itself: the type and season chips, the title, the standfirst and the article's facts.
 */
export default function NewsFeatured({ items, labels }: { items: NewsRow[]; labels: Labels }) {
  return (
    <FeaturedSlider
      items={items}
      imageOf={(article) => article.image}
      labels={labels}
      className="nw-feat"
      renderSlide={(article) => (
        <>
          <div className="gm-slide-media">
            <div className="gm-slide-id">
              <div>
                <BadgeList items={[TYPE_LABELS[article.type], seasonLabel(article.season)]} className="nw-chips" />
                <h3>{article.title}</h3>
              </div>
            </div>
          </div>
          <div className="gm-slide-panel">
            <p className="nw-slide-text">{article.description}</p>
            <dl className="gm-slide-stats">
              <div>
                <dt>{labels.published}</dt>
                <dd>{article.dateLabel}</dd>
              </div>
              <div>
                <dt>{labels.type}</dt>
                <dd>{TYPE_LABELS[article.type]}</dd>
              </div>
              <div>
                <dt>{labels.season}</dt>
                <dd>{seasonLabel(article.season)}</dd>
              </div>
            </dl>
            <div className="gm-slide-actions">
              <Button variant="primary" href={article.href}>
                {labels.read} <Arrow />
              </Button>
            </div>
          </div>
        </>
      )}
    />
  );
}
