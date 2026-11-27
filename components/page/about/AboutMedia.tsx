"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** Filler artwork until Amr sends the images he wants here. */
const IMAGES = [
  {
    src: "/images/games/the-last-lantern/the-last-lantern-banner.webp",
    alt: "The Last Lantern, one of the games the community made",
  },
  {
    src: "/images/games/catastrophe/catastrophe-banner.webp",
    alt: "Catastrophe, a card game made for Brackeys Game Jam 2026.2",
  },
  { src: "/images/orpita.webp", alt: "Orpita Community logo" },
];

const DWELL = 5000;

/**
 * One media container on the About page. Images rotate on their own, nothing is drawn over them,
 * and the pause control sits under the frame instead of on top of the picture.
 */
export default function AboutMedia() {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) setPaused(true);
  }, []);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setCur((c) => (c + 1) % IMAGES.length), DWELL);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div className="ab-media">
      <div className="gstage ab-stage">
        {IMAGES.map((image, i) => (
          <div key={image.src} className={i === cur ? "slide on" : "slide"}>
            <img src={image.src} alt={image.alt} loading={i === 0 ? "eager" : "lazy"} />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="ab-media-pause"
        onClick={() => setPaused((value) => !value)}
        aria-pressed={paused}
      >
        {paused ? "Play slideshow" : "Pause slideshow"}
      </button>
    </div>
  );
}
