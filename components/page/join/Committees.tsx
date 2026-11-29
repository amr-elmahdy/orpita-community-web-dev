"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { committees } from "@/data/join";
import { roles } from "@/data/roles";

/** Committee tabs with one panel. Arrow keys, Home and End move between tabs. */
export default function Committees() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = committees[active];

  const onKey = (e: KeyboardEvent) => {
    const last = committees.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="jn-roles-block">
      <div className="jn-tabs" role="tablist" aria-label="Orpita committees" onKeyDown={onKey}>
        {committees.map((c, i) => (
          <button
            type="button"
            key={c.key}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`jn-tab-${c.key}`}
            role="tab"
            aria-selected={i === active}
            aria-controls="jn-role-panel"
            tabIndex={i === active ? 0 : -1}
            className="jn-tab"
            onClick={() => setActive(i)}
          >
            <span className="jn-tab-icon">{roles[i]?.icon}</span>
            <span className="jn-tab-name">{c.label}</span>
          </button>
        ))}
      </div>
      <div className="jn-panel" id="jn-role-panel" role="tabpanel" aria-labelledby={`jn-tab-${current.key}`} tabIndex={0}>
        <h3>{current.label}</h3>
        <p className="jn-panel-lead">{current.blurb}</p>
        <dl className="jn-min">
          <dt>Minimum to join</dt>
          <dd>{current.minimum}</dd>
        </dl>
      </div>
    </div>
  );
}
