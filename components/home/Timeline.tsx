"use client";

import { useEffect, useRef } from "react";
import type { Milestone } from "@/content/story";
import { fill, type Messages } from "@/i18n";
import { bindTimeline } from "@/lib/timeline";
import Arrow from "../shared/Arrow";
import ArchiveArt from "./ArchiveArt";

/** Horizontal milestone rail. Cards are in the server HTML and become floating previews on the client. */
export default function Timeline({ milestones, t }: { milestones: Milestone[]; t: Messages["story"] }) {
  const nextChapter = t.next;
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    return rail ? bindTimeline(rail) : undefined;
  }, []);

  return (
    <div
      aria-label={t.timelineLabel}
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
            {(() => {
              const cardClass = m.poster
                ? "chapter-card timeline-popover poster-card"
                : "chapter-card timeline-popover";
              const body = (
                <>
                  {m.art ? (
                    <ArchiveArt label={m.alt} id={`archive-grad-${i}`} />
                  ) : (
                    <img alt={m.alt} loading="lazy" src={m.image} />
                  )}
                  <div>
                    <p>{m.text}</p>
                    {m.href && (
                      <span className="btn s sm">
                        {m.cta} <Arrow />
                      </span>
                    )}
                  </div>
                </>
              );
              /* A chapter with no page of its own keeps its card, without a link or a button. */
              return m.href ? (
                <a
                  aria-label={fill(t.readArticleNamed, { title: m.title })}
                  className={cardClass}
                  hidden
                  href={m.href}
                  id={`chapter-pop-${i}`}
                >
                  {body}
                </a>
              ) : (
                <div
                  aria-label={m.title}
                  className={cardClass}
                  hidden
                  id={`chapter-pop-${i}`}
                  role="group"
                  tabIndex={0}
                >
                  {body}
                </div>
              );
            })()}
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
