"use client";

import { useEffect, useRef } from "react";

/**
 * Pause / resume button for a carousel, shown as a small light round button in the top-right corner of the image.
 * It appears on hover or keyboard focus; on touch screens a tap on the image shows it for a few seconds.
 * Place it inside the stage element (.gstage).
 */
export default function PauseChip({ paused, onToggle, pauseLabel, resumeLabel }: { paused: boolean; onToggle: () => void; pauseLabel: string; resumeLabel: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const stage = ref.current?.closest(".gstage");
    if (!stage) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const tap = (e: Event) => {
      if ((e as PointerEvent).pointerType === "mouse") return;
      stage.classList.add("chip-show");
      clearTimeout(t);
      t = setTimeout(() => stage.classList.remove("chip-show"), 3000);
    };
    stage.addEventListener("pointerdown", tap);
    return () => {
      stage.removeEventListener("pointerdown", tap);
      clearTimeout(t);
    };
  }, []);
  const label = paused ? resumeLabel : pauseLabel;
  return (
    <button ref={ref} type="button" className="pause-chip" aria-pressed={paused} aria-label={label} title={label} onClick={onToggle} onMouseDown={(e) => e.preventDefault()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {paused ? <path d="M8 5.5v13l11-6.5Z" /> : <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />}
      </svg>
    </button>
  );
}
