"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { glassDefs, phases } from "./work-phases";
import { bindWorkflowMotion } from "@/lib/work-cycle-motion";
import type { Messages } from "@/i18n";

interface Glass {
  d: string;
  w: number;
  h: number;
}

const DESKTOP_MIN = 760;

/** The season cycle: connected phase tabs on desktop, an accordion on small screens. */
export default function WorkCycle({ label, phases: text }: { label: string; phases: Messages["how"]["phases"] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(0);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  const [glass, setGlass] = useState<Glass | null>(null);

  /** Equalise the desktop panels from their real rendered content, including fonts. */
  const fitPanels = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    if (innerWidth < DESKTOP_MIN) {
      setPanelHeight(null);
      return;
    }
    const tab = root.querySelector<HTMLElement>(".work-tab");
    if (!tab) return;
    let height = 480;
    root.querySelectorAll<HTMLElement>(".work-panel").forEach((panel) => {
      const hidden = panel.hidden;
      const style = panel.getAttribute("style");
      panel.hidden = false;
      panel.style.position = "absolute";
      panel.style.visibility = "hidden";
      panel.style.width =
        root.clientWidth - tab.getBoundingClientRect().width + "px";
      const last = [...panel.querySelectorAll<HTMLElement>("p")].at(-1);
      if (last)
        height = Math.max(
          height,
          last.offsetTop + last.offsetHeight + 25 + 137 + 30,
        );
      if (style === null) panel.removeAttribute("style");
      else panel.setAttribute("style", style);
      panel.hidden = hidden;
    });
    setPanelHeight(Math.ceil(height));
  }, []);

  /** One outline for panel + active phase, including concave rounded joins. */
  const drawGlass = useCallback(() => {
    const root = rootRef.current;
    if (!root || innerWidth < DESKTOP_MIN) return;
    const tab = root.querySelector<HTMLElement>(
      ".work-tab[aria-expanded=true]",
    );
    if (!tab) return;
    const R = root.getBoundingClientRect();
    const B = tab.getBoundingClientRect();
    const W = R.width;
    const H = R.height;
    const T = B.width - 1;
    const Y = B.top - R.top;
    const A = B.height;
    const points: [number, number][] =
      Y < 1
        ? [
            [0, 0],
            [W, 0],
            [W, H],
            [T, H],
            [T, A],
            [0, A],
          ]
        : [
            [T, 0],
            [W, 0],
            [W, H],
            [T, H],
            [T, Y + A],
            [0, Y + A],
            [0, Y],
            [T, Y],
          ];
    const entries: {
      p: [number, number];
      a: [number, number];
      b: [number, number];
    }[] = [];
    for (let i = 0; i < points.length; i += 1) {
      const p = points[i];
      const prev = points[(i + points.length - 1) % points.length];
      const next = points[(i + 1) % points.length];
      if (!p || !prev || !next) continue;
      const l1 = Math.hypot(prev[0] - p[0], prev[1] - p[1]);
      const l2 = Math.hypot(next[0] - p[0], next[1] - p[1]);
      const r = Math.min(22, l1 / 2, l2 / 2);
      entries.push({
        p,
        a: [
          p[0] + ((prev[0] - p[0]) * r) / l1,
          p[1] + ((prev[1] - p[1]) * r) / l1,
        ],
        b: [
          p[0] + ((next[0] - p[0]) * r) / l2,
          p[1] + ((next[1] - p[1]) * r) / l2,
        ],
      });
    }
    const first = entries[0];
    if (!first) return;
    let d = "M" + first.a.join(" ");
    entries.forEach((e) => {
      d += " L" + e.a.join(" ") + " Q" + e.p.join(" ") + " " + e.b.join(" ");
    });
    d += " Z";
    setGlass({ d, w: W, h: H });
  }, []);

  useEffect(() => {
    const onResize = () => {
      fitPanels();
      drawGlass();
    };
    document.fonts.ready.then(onResize);
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, [fitPanels, drawGlass]);

  useLayoutEffect(() => {
    drawGlass();
  }, [open, panelHeight, drawGlass]);

  // Outline, panel motion, ghost and off-screen pause: the behaviour the
  // identity script used to add from outside React, now owned here.
  useEffect(() => {
    const root = rootRef.current;
    return root ? bindWorkflowMotion(root) : undefined;
  }, []);

  const choose = (index: number) => setOpen(index);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = phases.length;
    let next = i;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (i + 1) % n;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (i + n - 1) % n;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    else return;
    event.preventDefault();
    choose(next);
    tabRefs.current[next]?.focus();
  };

  const style: CSSProperties & Record<string, string | number> = {};
  if (panelHeight !== null) style["--work-panel-height"] = panelHeight + "px";
  if (glass) style["--glass-clip"] = `path('${glass.d}')`;

  return (
    <div
      aria-label={label}
      className="workflow"
      ref={rootRef}
      style={style}
    >
      <div aria-hidden="true" className="work-glass-backdrop" />
      <svg
        aria-hidden="true"
        className="work-glass"
        viewBox={glass ? `0 0 ${glass.w} ${glass.h}` : undefined}
      >
        {glassDefs}
        <path
          fill="url(#work-glass-fill)"
          stroke="url(#work-glass-edge)"
          strokeWidth="1"
          d={glass?.d}
        />
      </svg>
      {phases.map((phase, i) => {
        const active = open === i;
        const copy = text[i];
        if (!copy) return null;
        return (
          <div
            className={active ? "work-phase is-active" : "work-phase"}
            style={{ "--phase": i + 1 } as CSSProperties}
            key={phase.num}
          >
            <button
              aria-controls={`phase-panel-${i}`}
              aria-expanded={active}
              className="work-tab"
              id={`phase-tab-${i}`}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              onClick={() =>
                choose(innerWidth < DESKTOP_MIN && active ? -1 : i)
              }
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <span className="num">{phase.num}</span>
              <span className="tab-name">
                {copy.name}
                {copy.note && <small className="tab-note">{copy.note}</small>}
              </span>
              {phase.icon}
            </button>
            <div
              aria-labelledby={`phase-tab-${i}`}
              className={phase.upcoming ? "work-panel upcoming" : "work-panel"}
              hidden={!active}
              id={`phase-panel-${i}`}
              role="region"
            >
              <h3>{copy.title}</h3>
              {copy.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {phase.extra}
            </div>
          </div>
        );
      })}
    </div>
  );
}
