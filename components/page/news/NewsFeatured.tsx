"use client";

import Arrow from "../../shared/Arrow";
import SliderControls from "../../shared/SliderControls";
import { useBannerTints } from "../../shared/panorama";
import { useLoopSlider } from "../../shared/useLoopSlider";
import { KIND_LABELS, seasonLabel, type NewsRow } from "./data";
import { AUTO_ADVANCE_MS } from "@/lib/motion";

/** Time each featured article stays on screen before the slider advances. */

type Labels = { read: string; published: string; type: string; season: string; dots: string; prev: string; next: string };

/**
 * Featured articles: one at a time in a wide card (same slider and look as the Games page).
 * The cover fills the card, centered and cropped; the lower half is a dark, blurred panel.
 */
export default function NewsFeatured({ items, labels }: { items: NewsRow[]; labels: Labels }) {
  const n = items.length;
  const { idx, cur, instant, next, prev, goTo, onEnd, pause, resume } = useLoopSlider(n, AUTO_ADVANCE_MS);
  const tints = useBannerTints(items.map((a) => a.image.src));

  // Render data: slides with a clone at each end (see useLoopSlider).
  const slides = [items[n - 1], ...items, items[0]];
  return (
    <div className="gm-feat nw-feat" onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && resume()} onTouchStart={pause}>
      <div className="gm-pano" aria-hidden="true">
        {items.map((a, i) => (
          <span key={a.slug} className={i === cur ? "on" : undefined} style={tints[i] ? ({ "--p1": tints[i][0], "--p2": tints[i][1], "--p3": tints[i][2] } as React.CSSProperties) : undefined} />
        ))}
      </div>
      <div className="gm-feat-view">
        <div className={`gm-feat-track${instant ? " is-instant" : ""}`} style={{ transform: `translate3d(-${idx * 100}%, 0, 0)` }} onTransitionEnd={onEnd}>
          {slides.map((a, i) => {
            const clone = i === 0 || i === n + 1;
            const hidden = clone || i - 1 !== cur;
            return (
              <article className="gm-slide" key={clone ? `clone${i}` : a.slug} aria-hidden={hidden ? true : undefined} {...(hidden ? { inert: true } : {})} aria-roledescription="slide" aria-label={`${cur + 1} of ${n}`}>
                <img className="gm-slide-bg" src={a.image.src} width={a.image.width} height={a.image.height} alt="" loading="eager" decoding="async" />
                <div className="gm-slide-media">
                  <div className="gm-slide-id">
                    <div>
                      <ul className="gp-badges nw-chips">
                        <li>{KIND_LABELS[a.kind]}</li>
                        <li>{seasonLabel(a.season)}</li>
                      </ul>
                      <h3>{a.title}</h3>
                    </div>
                  </div>
                </div>
                <div className="gm-slide-panel">
                  <p className="nw-slide-text">{a.description}</p>
                  <dl className="gm-slide-stats">
                    <div>
                      <dt>{labels.published}</dt>
                      <dd>{a.dateLabel}</dd>
                    </div>
                    <div>
                      <dt>{labels.type}</dt>
                      <dd>{KIND_LABELS[a.kind]}</dd>
                    </div>
                    <div>
                      <dt>{labels.season}</dt>
                      <dd>{seasonLabel(a.season)}</dd>
                    </div>
                  </dl>
                  <div className="gm-slide-actions">
                    <a className="btn" href={a.href}>
                      {labels.read} <Arrow />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <SliderControls count={n} cur={cur} titles={items.map((a) => a.title)} labels={labels} onPrev={prev} onNext={next} onGo={goTo} />
    </div>
  );
}
