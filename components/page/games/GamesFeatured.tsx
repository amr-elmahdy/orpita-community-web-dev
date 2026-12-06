"use client";

import Arrow from "../../shared/Arrow";
import Wreath from "../game/Wreath";
import { PlatformIcon } from "../Icons";
import type { OverviewGame } from "@/content/games";
import { formatNumber } from "@/lib/format";
import SliderControls from "../../shared/SliderControls";
import { useBannerTints } from "../../shared/panorama";
import { useLoopSlider } from "../../shared/useLoopSlider";
import { AUTO_ADVANCE_MS } from "@/lib/motion";

/** Time each featured game stays on screen before the slider advances. */

type Labels = { platforms: Record<string, string>; plays: string; rating: string; jam: string; primary: string; secondary: string; dots: string; prev: string; next: string };

/**
 * Featured games: one game at a time in a wide card. The slides move right to left inside the card.
 * Auto-advances, stops while the pointer is over the card (or focus is inside, or after a touch) and carries on after.
 */
export default function GamesFeatured({ items, labels }: { items: OverviewGame[]; labels: Labels }) {
  const n = items.length;
  const { idx, cur, instant, next, prev, goTo, onEnd, pause, resume } = useLoopSlider(n, AUTO_ADVANCE_MS);
  const tints = useBannerTints(items.map((g) => g.banner.src));

  const slides = [items[n - 1], ...items, items[0]];
  return (
    <div className="gm-feat" onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && resume()} onTouchStart={pause}>
      <div className="gm-pano" aria-hidden="true">
        {items.map((g, i) => (
          <span key={g.slug} className={i === cur ? "on" : undefined} style={tints[i] ? ({ "--p1": tints[i][0], "--p2": tints[i][1], "--p3": tints[i][2] } as React.CSSProperties) : undefined} />
        ))}
      </div>
      <div className="gm-feat-view">
        <div className={`gm-feat-track${instant ? " is-instant" : ""}`} style={{ transform: `translate3d(-${idx * 100}%, 0, 0)` }} onTransitionEnd={onEnd}>
          {slides.map((g, i) => {
            const clone = i === 0 || i === n + 1;
            return (
              <article className="gm-slide" key={clone ? `clone${i}` : g.slug} aria-hidden={clone || i - 1 !== cur ? true : undefined} {...(clone || i - 1 !== cur ? { inert: true } : {})} aria-roledescription="slide" aria-label={`${cur + 1} of ${n}`}>
                <img className="gm-slide-bg" src={g.banner.src} width={g.banner.width} height={g.banner.height} alt="" loading="eager" decoding="async" />
                <div className="gm-slide-media">
                  <div className="gm-slide-id">
                    <img className="gm-slide-icon" src={g.icon} width={72} height={72} alt="" />
                    <div>
                      <h3>{g.title}</h3>
                      <div className="gm-slide-meta">
                        <ul className="gp-badges">
                          {g.badges.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                        <span className="gp-platforms">
                          {g.platforms.map((p) => (
                            <PlatformIcon key={p} platform={p} label={labels.platforms[p]} />
                          ))}
                        </span>
                      </div>
                    </div>
                  </div>
                  {g.record && (
                    <div className="gm-rank" title={`#${formatNumber(g.record.rank)}`}>
                      <Wreath>
                        <small>Top</small>
                        <b dir="ltr">{g.record.top}%</b>
                        <em dir="ltr">#{formatNumber(g.record.rank)}</em>
                      </Wreath>
                      <span>{g.record.label}</span>
                    </div>
                  )}
                </div>
                <div className="gm-slide-panel">
                <dl className="gm-slide-stats">
                  <div>
                    <dt>{labels.plays}</dt>
                    <dd>{formatNumber(g.plays)}</dd>
                  </div>
                  {g.rating && (
                    <div>
                      <dt>{labels.rating}</dt>
                      <dd>
                        {g.rating.value.toFixed(1)} <small>({formatNumber(g.rating.count)})</small>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>{labels.jam}</dt>
                    <dd>{g.jam}</dd>
                  </div>
                </dl>
                <div className="gm-slide-actions">
                  <a className="btn" href={g.gameHref}>
                    {labels.primary} <Arrow />
                  </a>
                  {g.storyHref && (
                    <a className="btn s" href={g.storyHref}>
                      {labels.secondary} <Arrow />
                    </a>
                  )}
                </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <SliderControls count={n} cur={cur} titles={items.map((g) => g.title)} labels={labels} onPrev={prev} onNext={next} onGo={goTo} />
    </div>
  );
}
