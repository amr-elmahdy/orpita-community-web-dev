"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Arrow from "../../shared/Arrow";
import Wreath from "../game/Wreath";
import { PlatformIcon } from "../Icons";
import type { OverviewGame } from "./data";
import { num } from "./data";

const EVERY = 6500;

/** Lifts a banner colour to a glow: keeps its hue, with enough saturation and a mid lightness. */
function tint(r: number, g: number, b: number) {
  const mx = Math.max(r, g, b) / 255;
  const mn = Math.min(r, g, b) / 255;
  const l = (mx + mn) / 2;
  const d = mx - mn;
  let h = 0;
  if (d) {
    if (mx * 255 === r) h = ((g - b) / 255 / d) % 6;
    else if (mx * 255 === g) h = (b - r) / 255 / d + 2;
    else h = (r - g) / 255 / d + 4;
  }
  h = Math.round((h * 60 + 360) % 360);
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return `hsl(${h} ${Math.round(Math.max(0.55, Math.min(0.9, sat)) * 100)}% ${Math.round(Math.max(0.42, Math.min(0.58, l + 0.12)) * 100)}%)`;
}

type Labels = { platforms: Record<string, string>; plays: string; rating: string; jam: string; primary: string; secondary: string; dots: string; prev: string; next: string };

/**
 * Featured games: one game at a time in a wide card. The slides move right to left inside the card.
 * Auto-advances, stops while the pointer is over the card (or focus is inside, or after a touch) and carries on after.
 */
export default function GamesFeatured({ items, labels }: { items: OverviewGame[]; labels: Labels }) {
  const n = items.length;
  const [idx, setIdx] = useState(1); // position in [last clone, ...slides, first clone]; the real slides are 1..n
  const [instant, setInstant] = useState(false);
  const paused = useRef(false);
  const reduced = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const [tints, setTints] = useState<string[][]>([]);

  // Panorama colours: three tints per banner (left, middle, right), read once from a tiny copy of the image.
  useEffect(() => {
    let live = true;
    items.forEach((g, i) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = 3;
          c.height = 1;
          const x = c.getContext("2d", { willReadFrequently: true });
          if (!x) return;
          x.drawImage(img, 0, 0, 3, 1);
          const d = x.getImageData(0, 0, 3, 1).data;
          const out = [0, 1, 2].map((k) => tint(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]));
          if (live) setTints((t) => { const n = [...t]; n[i] = out; return n; });
        } catch {}
      };
      img.src = g.banner.src;
    });
    return () => {
      live = false;
    };
  }, [items]);

  const busy = useRef(false);
  const busyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const move = useCallback((to: number | ((i: number) => number)) => {
    if (busy.current) return;
    busy.current = true;
    if (busyTimer.current) clearTimeout(busyTimer.current);
    busyTimer.current = setTimeout(() => (busy.current = false), 1100);
    setInstant(false);
    setIdx(to);
  }, []);
  const next = useCallback(() => move((i) => i + 1), [move]);
  const prev = useCallback(() => move((i) => i - 1), [move]);

  const arm = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (reduced.current || paused.current || n < 2) return;
    timer.current = setTimeout(next, EVERY);
  }, [n, next]);

  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Decode every banner now so the first slide-in never waits for an image.
    items.forEach((g) => {
      const im = new Image();
      im.src = g.banner.src;
      im.decode?.().catch(() => {});
    });
  }, [items]);
  useEffect(() => {
    arm();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [idx, arm]);

  // After sliding onto a clone, jump to the matching real slide without animating.
  const onEnd = (e: React.TransitionEvent) => {
    if (e.target !== e.currentTarget) return;
    busy.current = false;
    if (idx === n + 1 || idx === 0) {
      setInstant(true);
      setIdx(idx === 0 ? n : 1);
    }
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

  const slides = [items[n - 1], ...items, items[0]];
  const cur = (((idx - 1) % n) + n) % n;
  return (
    <div className="gm-feat" ref={root} onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && resume()} onTouchStart={pause}>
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
                    <div className="gm-rank" title={`#${num(g.record.rank)}`}>
                      <Wreath>
                        <small>Top</small>
                        <b dir="ltr">{g.record.top}%</b>
                        <em dir="ltr">#{num(g.record.rank)}</em>
                      </Wreath>
                      <span>{g.record.label}</span>
                    </div>
                  )}
                </div>
                <div className="gm-slide-panel">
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
                </div>
              </article>
            );
          })}
        </div>
      </div>
      {n > 1 && (
        <>
          <button type="button" className="gm-arrow gm-arrow-prev" aria-label={labels.prev} onMouseDown={(e) => e.preventDefault()} onClick={prev}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button type="button" className="gm-arrow gm-arrow-next" aria-label={labels.next} onMouseDown={(e) => e.preventDefault()} onClick={next}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </>
      )}
      <div className="gm-dots" role="group" aria-label={labels.dots}>
        {items.map((g, i) => (
          <button key={g.slug} type="button" className={i === cur ? "on" : undefined} aria-label={g.title} aria-current={i === cur ? "true" : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => move(i + 1)} />
        ))}
      </div>
    </div>
  );
}
