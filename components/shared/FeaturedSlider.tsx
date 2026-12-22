"use client";

import type { CSSProperties, ReactNode } from "react";
import SliderControls from "./SliderControls";
import { useBannerTints } from "./panorama";
import { useLoopSlider } from "./useLoopSlider";
import { AUTO_ADVANCE_MS } from "@/lib/motion";
import type { Locale } from "@/i18n/config";

/** What the slider needs from a slide: an identity, a title for the dots, and the picture behind it. */
export type SlideItem = { slug: string; title: string };
export type SlideImage = { src: string; width: number; height: number };

type Props<T extends SlideItem> = {
  items: T[];
  /** The banner behind the slide, also read for the glow colours. */
  imageOf: (item: T) => SlideImage;
  /** The slide's own content: the media block and the panel. The slider owns the frame around them. */
  renderSlide: (item: T) => ReactNode;
  /** Extra class on the frame, e.g. "nw-feat". */
  className?: string;
  /** Dots label, previous and next button labels. */
  labels: { dots: string; prev: string; next: string };
  locale?: Locale;
};

/**
 * The featured slider the Games and News pages share: one card at a time, a clone at each end so
 * the loop never jumps, a glow read from the banner, and auto-advance that pauses on hover, focus
 * and touch. The pages supply only the slide's content.
 */
export default function FeaturedSlider<T extends SlideItem>({ items, imageOf, renderSlide, className, labels, locale = "en" }: Props<T>) {
  const n = items.length;
  const { idx, cur, instant, next, prev, goTo, onEnd, pause, resume } = useLoopSlider(n, AUTO_ADVANCE_MS);
  const tints = useBannerTints(items.map((item) => imageOf(item).src));

  // Render data: slides with a clone at each end (see useLoopSlider).
  const first = items[0];
  const last = items[n - 1];
  const slides: T[] = [...(last ? [last] : []), ...items, ...(first ? [first] : [])];
  return (
    <div
      className={className ? `gm-feat ${className}` : "gm-feat"}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && resume()}
      onTouchStart={pause}
    >
      <div className="gm-pano" aria-hidden="true">
        {items.map((item, i) => (
          <span
            key={item.slug}
            className={i === cur ? "on" : undefined}
            style={tints[i] ? ({ "--p1": tints[i][0], "--p2": tints[i][1], "--p3": tints[i][2] } as CSSProperties) : undefined}
          />
        ))}
      </div>
      <div className="gm-feat-view">
        <div className={`gm-feat-track${instant ? " is-instant" : ""}`} style={{ transform: `translate3d(-${idx * 100}%, 0, 0)` }} onTransitionEnd={onEnd}>
          {slides.map((item, i) => {
            const image = imageOf(item);
            const clone = i === 0 || i === n + 1;
            const hidden = clone || i - 1 !== cur;
            return (
              <article
                className="gm-slide"
                key={clone ? `clone${i}` : item.slug}
                aria-hidden={hidden ? true : undefined}
                {...(hidden ? { inert: true } : {})}
                aria-roledescription={locale === "ar" ? "شريحة" : "slide"}
                aria-label={locale === "ar" ? `${cur + 1} من ${n}` : `${cur + 1} of ${n}`}
              >
                <img className="gm-slide-bg" src={image.src} width={image.width} height={image.height} alt="" loading={i === 1 ? "eager" : "lazy"} fetchPriority={i === 1 ? "high" : "low"} decoding="async" />
                {renderSlide(item)}
              </article>
            );
          })}
        </div>
      </div>
      <SliderControls count={n} cur={cur} titles={items.map((item) => item.title)} labels={labels} onPrev={prev} onNext={next} onGo={goTo} />
    </div>
  );
}
