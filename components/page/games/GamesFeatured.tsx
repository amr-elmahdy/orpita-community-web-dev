"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Arrow from "../../Arrow";
import { PlatformIcon } from "../Icons";
import type { OverviewGame } from "./data";
import { num } from "./data";

const EVERY = 6500;

type Labels = { platforms: Record<string, string>; plays: string; rating: string; jam: string; primary: string; secondary: string; dots: string };

/**
 * Featured games: one game at a time in a wide card. The slides move right to left inside the card.
 * Auto-advances, stops while the pointer is over the card (or focus is inside, or after a touch) and carries on after.
 */
export default function GamesFeatured({ items, labels }: { items: OverviewGame[]; labels: Labels }) {
  const n = items.length;
  const [idx, setIdx] = useState(0); // idx === n is the clone of slide 0
  const [instant, setInstant] = useState(false);
  const paused = useRef(false);
  const reduced = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (to: number) => {
      setInstant(false);
      setIdx(to);
    },
    [],
  );

  const arm = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (reduced.current || paused.current || n < 2) return;
    timer.current = setTimeout(() => {
      setInstant(false);
      setIdx((i) => (i >= n ? 1 : i + 1));
    }, EVERY);
  }, [n]);

  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  useEffect(() => {
    arm();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [idx, arm]);

  // After sliding onto the clone, jump back to the real first slide without animating.
  const onEnd = (e: React.TransitionEvent) => {
    if (e.target !== e.currentTarget || idx !== n) return;
    setInstant(true);
    setIdx(0);
  };
  useEffect(() => {
    if (!instant) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
    return () => cancelAnimationFrame(id);
  }, [instant]);

  const pause = () => {
    paused.current = true;
    if (timer.current) clearTimeout(timer.current);
  };
  const resume = () => {
    paused.current = false;
    arm();
  };

  const slides = [...items, items[0]];
  const cur = idx % n;
  return (
    <div className="gm-feat" ref={root} onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && resume()} onTouchStart={pause}>
      <div className="gm-feat-view">
        <div className={`gm-feat-track${instant ? " is-instant" : ""}`} style={{ transform: `translateX(-${idx * 100}%)` }} onTransitionEnd={onEnd}>
          {slides.map((g, i) => {
            const clone = i === n;
            return (
              <article className="gm-slide" key={clone ? "clone" : g.slug} aria-hidden={clone || i !== cur ? true : undefined} {...(clone || i !== cur ? { inert: true } : {})} aria-roledescription="slide" aria-label={`${i + 1 > n ? 1 : i + 1} of ${n}`}>
                <div className="gm-slide-media">
                  <img src={g.banner.src} width={g.banner.width} height={g.banner.height} alt="" loading={i === 0 ? "eager" : "lazy"} decoding="async" />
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
                </div>
                <dl className="gm-slide-stats">
                  <div>
                    <dt>{labels.plays}</dt>
                    <dd>{num(g.plays)}</dd>
                  </div>
                  {g.rating && (
                    <div>
                      <dt>{labels.rating}</dt>
                      <dd>
                        {g.rating.value.toFixed(1)} <small>({num(g.rating.count)})</small>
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
              </article>
            );
          })}
        </div>
      </div>
      <div className="gm-dots" role="group" aria-label={labels.dots}>
        {items.map((g, i) => (
          <button key={g.slug} type="button" className={i === cur ? "on" : undefined} aria-label={g.title} aria-current={i === cur ? "true" : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}
