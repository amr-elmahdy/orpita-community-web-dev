"use client";

import { useEffect, useState } from "react";
import type { Messages } from "@/i18n";

/** Event ticker with its own pause control. Starts paused for reduced-motion users. */
export default function Ticker({ t }: { t: Messages["ticker"] }) {
  const tickerEvents = t.events;
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(mq.matches);
      setPaused(mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div className={paused ? "mq ticker-paused" : "mq"}>
      <button
        type="button"
        className="ticker-toggle"
        aria-pressed={paused}
        onClick={() => setPaused(!paused)}
      >
        {paused ? t.resume : t.pause}
      </button>
      <div className="mqw" id="mqw">
        <div
          className="mqt"
          ref={(el) => {
            // The motion override must win over the reduced-motion stylesheet rule.
            if (!el) return;
            if (!paused && reduced)
              el.style.setProperty(
                "animation",
                "mq 60s linear infinite",
                "important",
              );
            else el.style.removeProperty("animation");
          }}
        >
          {tickerEvents.map((e) => (
            <span key={e}>{e}</span>
          ))}
          {tickerEvents.map((e) => (
            <span key={`${e}-copy`} aria-hidden="true">
              {e}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
