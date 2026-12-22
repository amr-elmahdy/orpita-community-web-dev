"use client";

import PauseChip from "../../shared/PauseChip";
import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import type { Img } from "@/content/types";
import type { Messages } from "@/i18n";
import { fill } from "@/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useStageClock } from "../../shared/useStageClock";
import type { Locale } from "@/i18n/config";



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
export default function GameGallery({ video, images, messages, credit, locale = "en" }: { video?: GalleryVideo; images: Img[]; messages: Messages; credit?: string; locale?: Locale }) {
  const items: Item[] = [...(video ? [{ kind: "video" as const, video }] : []), ...images.map((image) => ({ kind: "image" as const, image }))];
  const n = items.length;
  /* The stage takes the shape of the screenshots themselves when there is no video, so a set that
     is not 16:9 shows whole instead of losing its edges to a cover crop. */
  const stageRatio = !video && images[0]?.width && images[0]?.height ? `${images[0].width} / ${images[0].height}` : undefined;
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  /** While a video is playing the clock holds. */
  const held = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dropPlayback = useCallback(() => {
    held.current = false;
    setPlaying(false);
  }, []);

  const { cur, paused, show, step, setPaused } = useStageClock({
    length: n,
    rootRef,
    stageRef,
    thumbRefs,
    reducedMotion,
    heldRef: held,
    onShow: dropPlayback,
  });
  // The slide on screen. Optional because an empty gallery has no current item.
  const current = items[cur];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
  };
  const play = () => {
    held.current = true;
    setPlaying(true);
  };

  const thumbSrc = (it: Item) => (it.kind === "video" ? it.video.thumb : it.image.src);

  return (
    <section className="gs gp-gallery wrap" ref={rootRef} aria-roledescription={locale === "ar" ? "عرض صور" : "carousel"} aria-label={messages.pages.galleryLabel} onKeyDown={onKey}>
      <div className="amb" style={current ? { backgroundImage: `url(${thumbSrc(current)})` } : undefined} />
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
                <img src={it.video.thumb} width={1280} height={720} alt="" loading={i === 0 ? "eager" : "lazy"} decoding="async" />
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
                <img src={thumbSrc(it)} width={320} height={180} alt="" loading="lazy" decoding="async" />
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
      {(credit || (current?.kind === "image" && current.image.caption)) && (
        <p className="gp-credit">
          {current?.kind === "image" && current.image.caption && <span>{current.image.caption} </span>}
          {credit}
        </p>
      )}
    </section>
  );
}
