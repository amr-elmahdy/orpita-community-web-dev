"use client";

/**
 * Committee board: the committees as one connected surface, the same shape as the
 * season cycle on the home page. Tabs on the left join the panel on desktop; on
 * phones each committee opens under its own tab.
 */
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { committees } from "@/data/join";
import { roles } from "@/data/roles";

const DESKTOP_MIN = 760;

export default function CommitteeBoard() {
  const [open, setOpen] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = committees.length;
    let next = i;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (i + 1) % n;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (i + n - 1) % n;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    else return;
    event.preventDefault();
    setOpen(next);
    tabRefs.current[next]?.focus();
  };

  const style: CSSProperties & Record<string, string | number> = { "--cb-count": committees.length };

  return (
    <div className="cb" ref={rootRef} style={style}>
      {committees.map((committee, i) => {
        const active = open === i;
        return (
          <div className="cb-item" key={committee.key} style={{ "--i": i + 1 } as CSSProperties}>
            <button
              type="button"
              className="cb-tab"
              id={`cb-tab-${committee.key}`}
              aria-expanded={active}
              aria-controls={`cb-panel-${committee.key}`}
              onClick={() => setOpen(innerWidth < DESKTOP_MIN && active ? -1 : i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
            >
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <span className="cb-tab-name">{committee.label}</span>
              <span className="cb-tab-chev" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
            <div
              className="cb-panel"
              id={`cb-panel-${committee.key}`}
              role="region"
              aria-labelledby={`cb-tab-${committee.key}`}
              aria-hidden={!active}
              data-open={active}
            >
              <div className="cb-panel-inner">
                <div className="cb-panel-text">
                  <h3>{committee.label}</h3>
                  <p>{committee.blurb}</p>
                  <p className="cb-min">
                    <span>To start</span>
                    {committee.minimum}
                  </p>
                </div>
                <span className="cb-panel-art" aria-hidden="true">
                  {roles[i]?.icon}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
