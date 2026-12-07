"use client";

/**
 * Committee board: a horizontal strip of icon tabs over one shared panel. The tab you
 * pick widens to show its name and stays attached to the panel below it, so the strip
 * and the content read as one surface. On phones the strip scrolls sideways and the
 * panel sits under it with the same join.
 */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { committees } from "@/content/join";
import { roles } from "@/components/shared/roles";

export default function CommitteeBoard() {
  const [open, setOpen] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /** Keep the open tab in view when the strip scrolls sideways on phones. */
  useEffect(() => {
    const strip = tabsRef.current;
    const tab = tabRefs.current[open];
    if (!strip || !tab) return;
    if (strip.scrollWidth <= strip.clientWidth + 1) return;
    const left = tab.offsetLeft - strip.offsetLeft;
    const target = left - (strip.clientWidth - tab.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [open]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = committees.length;
    let next = i;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (i + 1) % n;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (i + n - 1) % n;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    else return;
    event.preventDefault();
    setOpen(next);
    tabRefs.current[next]?.focus();
  };

  const committee = committees[open];
  // open is always a valid index: it is set from 0 or from a value taken modulo the list length.
  // The guard is here so the type is honest about it, and an empty list draws nothing rather than
  // reading past the end.
  if (!committee) return null;
  const style: CSSProperties & Record<string, string | number> = { "--cb-count": committees.length };

  return (
    <div className="cb" style={style}>
      <div className="cb-tabs" role="tablist" aria-label="Committees" ref={tabsRef}>
        {committees.map((item, i) => {
          const active = open === i;
          return (
            <button
              type="button"
              role="tab"
              className="cb-tab"
              key={item.key}
              id={`cb-tab-${item.key}`}
              aria-selected={active}
              aria-controls="cb-panel"
              tabIndex={active ? 0 : -1}
              data-active={active}
              onClick={() => setOpen(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
            >
              <span className="cb-ico" aria-hidden="true">
                {roles[i]?.icon}
              </span>
              <span className="cb-name">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className="cb-panel"
        id="cb-panel"
        role="tabpanel"
        aria-labelledby={`cb-tab-${committee.key}`}
      >
        <div className="cb-panel-inner" key={committee.key}>
          <span className="cb-panel-art" aria-hidden="true">
            {roles[open]?.icon}
          </span>
          <div className="cb-panel-copy">
            <h3>{committee.label}</h3>
            <p>{committee.blurb}</p>
          </div>
          <p className="cb-min">
            <strong>What you need to start</strong>
            {committee.minimum}
          </p>
        </div>
      </div>
    </div>
  );
}
