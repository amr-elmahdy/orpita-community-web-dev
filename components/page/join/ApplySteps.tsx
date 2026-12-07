"use client";

/**
 * How to apply: one tall card per stage, side by side in a transparent track that scrolls
 * sideways on any screen. Each card carries the stage icon, its title, a short line about
 * what happens and the button for that stage. On a desktop the track gets the same pair of
 * arrow buttons the sliders use, and the mouse wheel scrolls it sideways.
 */
import { useEffect, useRef } from "react";
import { applySteps, type StepText } from "@/content/apply-steps";
import { stageIcons } from "./StageIcons";

/** Words with links in them, or plain words. */
function StepWords({ text }: { text: string | StepText[] }) {
  if (typeof text === "string") return <>{text}</>;
  return (
    <>
      {text.map((part, i) =>
        typeof part === "string" ? (
          part
        ) : (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer">
            {part.label}
          </a>
        ),
      )}
    </>
  );
}

const GAP = 20;

export default function ApplySteps() {
  const track = useRef<HTMLUListElement>(null);

  /** Move the track by one card in either direction. */
  const nudge = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".as-card");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + GAP), behavior: "smooth" });
  };

  /* A wheel over the track moves it one card sideways, so a mouse can reach the last stage.
     One card per notch keeps every stop on a scroll-snap point instead of snapping back. */
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let last = 0;
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const now = Date.now();
      if (now - last < 360) return;
      last = now;
      nudge(event.deltaY > 0 ? 1 : -1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <section className="jn-sec jn-apply" id="apply" aria-labelledby="jn-apply-title">
      <div className="wrap">
        <div className="as-top">
          <div>
            <h2 className="section-title" id="jn-apply-title">
              How to apply
            </h2>
            <p className="jn-apply-lead">
              Five steps from picking a committee to your first day on a game.
            </p>
          </div>
          <div className="as-nav">
            <button
              type="button"
              className="gm-arrow gm-arrow-prev"
              aria-label="Previous steps"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => nudge(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              className="gm-arrow gm-arrow-next"
              aria-label="Next steps"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => nudge(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
        <ul className="as-track" ref={track}>
          {applySteps.map((step, i) => (
            <li className="as-card" key={step.key}>
              <div className="as-head">
                <span className="as-ico" aria-hidden="true">
                  {stageIcons[step.key]}
                  <span className="as-step">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <h3>{step.title}</h3>
              </div>
              <div className="as-body">
                <p>
                  <StepWords text={step.text} />
                </p>
                {step.href && (
                  <a
                    className="btn sm as-cta"
                    href={step.href}
                    {...(step.href.startsWith("#")
                      ? {}
                      : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {step.cta}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
