"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import PauseChip from "../../shared/PauseChip";

/**
 * Amr's own images for this frame are still to come. Until he sends them, it rotates Orpita's
 * event photos from the FCAI GD Club Jam 3, where Orpita was the community partner: people
 * playing the entries, the group photo, and the closing ceremony. Nothing is drawn over the
 * picture by the site.
 */
const IMAGES = [
  {
    src: "/images/news/fcai-gd-club-jam-3/event-laptop.webp",
    width: 715,
    height: 414,
    alt: "Participants trying a game on a laptop at the FCAI GD Club Jam 3 game fair",
  },
  {
    src: "/images/story/a-community-partnership.webp",
    width: 720,
    height: 540,
    alt: "Participants and organizers at the FCAI GD Club Jam 3 closing event",
  },
  {
    src: "/images/news/fcai-gd-club-jam-3/closing-event.webp",
    width: 800,
    height: 463,
    alt: "The closing event of FCAI GD Club Jam 3, with the top teams on stage",
  },
];

const DWELL = 5000;

/**
 * One media container on the About page. Images rotate on their own, nothing is drawn over them,
 * and the pause control is the same chip the games carousel uses, inside the frame.
 */
export default function AboutMedia({ pauseLabel, resumeLabel }: { pauseLabel: string; resumeLabel: string }) {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);

  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (reducedMotion) setPaused(true);
  }, [reducedMotion]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setCur((c) => (c + 1) % IMAGES.length), DWELL);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div className="ab-media">
      <div className="gstage ab-stage">
        {IMAGES.map((image, i) => (
          <div key={image.src} className={i === cur ? "slide on" : "slide"} inert={i !== cur}>
            <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading={i === 0 ? "eager" : "lazy"} />
          </div>
        ))}
        <PauseChip
          paused={paused}
          onToggle={() => setPaused((value) => !value)}
          pauseLabel={pauseLabel}
          resumeLabel={resumeLabel}
        />
      </div>
    </div>
  );
}
