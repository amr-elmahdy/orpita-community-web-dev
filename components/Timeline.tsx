"use client";

import { useEffect, useRef } from "react";
import { milestones, nextChapter } from "@/data/story";
import { bindTimeline } from "@/lib/timeline";
import Arrow from "./Arrow";
import ArchiveArt from "./ArchiveArt";

/** Horizontal milestone rail. Cards are in the server HTML and become floating previews on the client. */
export default function Timeline() {
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    return rail ? bindTimeline(rail) : undefined;
  }, []);

  return (
    <div
      aria-label="Orpita history. Scroll horizontally to explore milestones."
      className="timeline-scroll"
      dir="ltr"
      role="region"
      tabIndex={0}
      ref={railRef}
    >
      <ol className="journey">
        {milestones.map((m, i) => (
          <li className="journey-step" key={m.title}>
            <button
              aria-controls={`chapter-pop-${i}`}
              aria-expanded="false"
              className="timeline-node"
            >
              <span aria-hidden="true" className="timeline-orb" />
              <span className="mono">{m.date}</span>
              <span className="journey-title">{m.title}</span>
            </button>
            <a
              aria-label={`Read the article: ${m.title}`}
              className={
                m.poster
                  ? "chapter-card timeline-popover poster-card"
                  : "chapter-card timeline-popover"
              }
              hidden
              href={m.href}
              id={`chapter-pop-${i}`}
            >
              {m.art ? (
                <ArchiveArt label={m.alt} id={`archive-grad-${i}`} />
              ) : (
                <img alt={m.alt} loading="lazy" src={m.image} />
              )}
              <div>
                <p>{m.text}</p>
                <span className="btn sm">
                  {m.cta} <Arrow />
                </span>
              </div>
            </a>
          </li>
        ))}
        <li className="journey-next">
          <span aria-hidden="true" className="journey-dot" />
          <span className="mono">{nextChapter.label}</span>
          <h3>{nextChapter.title}</h3>
          <p>{nextChapter.text}</p>
          <span className="upcoming-tag">{nextChapter.tag}</span>
        </li>
      </ol>
    </div>
  );
}
