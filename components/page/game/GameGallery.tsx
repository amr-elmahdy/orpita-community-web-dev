"use client";

import PauseChip from "../../shared/PauseChip";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Img } from "@/content/types";
import type { Messages } from "@/i18n";
import { fill } from "@/i18n";
import { prefersReducedMotion } from "@/lib/motion";
import { AUTO_ADVANCE_MS } from "@/lib/motion";



export interface GalleryVideo {
  id: string;
  title: string;
  /** Local thumbnail, so the page makes no request to YouTube until the visitor presses play. */
  thumb: string;
}

type Item = { kind: "video"; video: GalleryVideo } | { kind: "image"; image: Img };

/**
 * Screenshots (and an optional YouTube video first) in the same stage-and-thumbnails box as the home page showcase.
 * No text over the images. The video loads from youtube-nocookie.com only after the visitor presses play,
 * and auto-advance stops while it plays.
 */
export default function GameGallery({ video, images, messages, credit }: { video?: GalleryVideo; images: Img[]; messages: Messages; credit?: string }) {
  const items: Item[] = [...(video ? [{ kind: "video" as const, video }] : []), ...images.map((image) => ({ kind: "image" as const, image }))];
  const n = items.length;
  /* The stage takes the shape of the screenshots themselves when there is no video, so a set that
     is not 16:9 shows whole instead of losing its edges to a cover crop. */
  const stageRatio = !video && images[0]?.width && images[0]?.height ? `${images[0].width} / ${images[0].height}` : undefined;
  const [cur, setCur] = useState(0);
  const [paused, setPausedState] = useState(false);
  const [playing, setPlaying] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const clock = useRef({ cur: 0, remaining: AUTO_ADVANCE_MS, last: 0, visible: false, hovered: false, focused: false, paused: false, playing: false });

  const show = useCallback((i: number) => {
    const c = clock.current;
    c.cur = i;
    c.remaining = AUTO_ADVANCE_MS;
    c.last = 0;
    c.playing = false;
    setPlaying(false);
    setCur(i);
  }, []);
  const setPaused = useCallback((v: boolean) => {
    clock.current.paused = v;
    clock.current.last = 0;
    setPausedState(v);
  }, []);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    if (prefersReducedMotion()) setPaused(true);
    const onChange = () => setPaused(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setPaused]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage || n < 2) return;
    const c = clock.current;
    let raf = 0;
    const tick = (t: number) => {
      const running = !c.paused && !c.playing && c.visible && !c.hovered && !c.focused && !document.hidden;
      if (running && c.last) {
        c.remaining = Math.max(0, c.remaining - (t - c.last));
        if (c.remaining === 0) show((c.cur + 1) % n);
      }
      c.last = running ? t : 0;
      const elapsed = 1 - c.remaining / AUTO_ADVANCE_MS;
      thumbRefs.current.forEach((el, k) => el?.style.setProperty("--game-progress", String(k === c.cur ? elapsed : 0)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(
      ([e]) => {
        c.visible = e.isIntersecting;
        c.last = 0;
      },
      { threshold: 0.25 },
    );
    io.observe(stage);
    const enter = () => ((c.hovered = true), (c.last = 0));
    const leave = () => ((c.hovered = false), (c.last = 0));
    const focusIn = () => {
      c.focused = true;
      setPaused(true);
    };
    const focusOut = () =>
      queueMicrotask(() => {
        c.focused = root.contains(document.activeElement);
        c.last = 0;
      });
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", focusIn);
    root.addEventListener("focusout", focusOut);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", focusIn);
      root.removeEventListener("focusout", focusOut);
    };
  }, [n, show, setPaused]);

  const step = (d: number) => show((cur + d + n) % n);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowRight") step(rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
    else return;
    e.preventDefault();
  };
  const play = () => {
    clock.current.playing = true;
    setPlaying(true);
  };

  const thumbSrc = (it: Item) => (it.kind === "video" ? it.video.thumb : it.image.src);

  return (
    <section className="gs gp-gallery wrap" ref={rootRef} aria-roledescription="carousel" aria-label={messages.pages.galleryLabel} onKeyDown={onKey}>
      <div className="amb" style={{ backgroundImage: `url(${thumbSrc(items[cur])})` }} />
      <div className="gstage" ref={stageRef} style={stageRatio ? { aspectRatio: stageRatio } : undefined}>
        {items.map((it, i) => (
          <div className={i === cur ? "slide on" : "slide"} inert={i !== cur} key={i} aria-label={fill(messages.pages.showSlide, { n: i + 1, total: n })}>
            {it.kind === "image" ? (
              <img src={it.image.src} width={it.image.width} height={it.image.height} alt={it.image.alt} loading={i === 0 ? "eager" : "lazy"} />
            ) : playing && i === cur ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${it.video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={it.video.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <>
                <img src={it.video.thumb} alt="" />
                <button className="gp-play" type="button" onClick={play} aria-label={fill(messages.pages.playVideo, { title: it.video.title })}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5.5v13l11-6.5Z" />
                  </svg>
                </button>
              </>
            )}
          </div>
        ))}
        {n > 1 && (
          <>
            <button className="gp-step gp-prev" type="button" onClick={() => step(-1)} aria-label={messages.pages.prevSlide}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m15 5-7 7 7 7" />
              </svg>
            </button>
            <button className="gp-step gp-next" type="button" onClick={() => step(1)} aria-label={messages.pages.nextSlide}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 5 7 7-7 7" />
              </svg>
            </button>
            {!playing && <PauseChip paused={paused} onToggle={() => setPaused(!paused)} pauseLabel={messages.games.pause} resumeLabel={messages.games.resume} />}
          </>
        )}
      </div>
      {n > 1 && (
        <>
          <div className="gthumbs" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {items.map((it, i) => (
              <button
                className={i === cur ? "gt on" : "gt"}
                type="button"
                key={i}
                aria-label={fill(messages.pages.showSlide, { n: i + 1, total: n })}
                aria-pressed={i === cur}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                onClick={() => show(i)}
              >
                <img src={thumbSrc(it)} alt="" loading="lazy" />
                {it.kind === "video" && (
                  <svg className="gp-thumb-play" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5.5v13l11-6.5Z" />
                  </svg>
                )}
                <svg className="thumb-progress" aria-hidden="true">
                  <rect pathLength={100} />
                </svg>
              </button>
            ))}
          </div>
        </>
      )}
      {(credit || (items[cur].kind === "image" && items[cur].image.caption)) && (
        <p className="gp-credit">
          {items[cur].kind === "image" && items[cur].image.caption && <span>{items[cur].image.caption} </span>}
          {credit}
        </p>
      )}
    </section>
  );
}
