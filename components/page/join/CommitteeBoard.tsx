"use client";

/**
 * Committee board: a horizontal strip of icon tabs over one shared panel. The tab you
 * pick widens to show its name and stays attached to the panel below it, so the strip
 * and the content read as one surface with soft corners. On phones the strip scrolls
 * sideways instead of wrapping, and the panel sits under it with the same join.
 *
 * The panel is one surface per committee: the name on top at every width, then what the
 * committee does across a season, what you actually do in it, what you need to start and
 * what the committee works in. All eight panels are mounted and the hidden ones are
 * measured once so the surface keeps one height while you move between tabs.
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { committees } from "@/content/join";
import { roles } from "@/components/shared/roles";

const DESKTOP_MIN = 760;

export default function CommitteeBoard() {
  const rootRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(0);
  const [panelMin, setPanelMin] = useState<number | null>(null);
  const [atStart, setAtStart] = useState(true);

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

  /** Track whether the strip is at its start, so the panel's left corner only squares
      against a tab that is actually there. */
  useEffect(() => {
    const strip = tabsRef.current;
    if (!strip) return;
    const onScroll = () => setAtStart(strip.scrollLeft <= 1);
    onScroll();
    strip.addEventListener("scroll", onScroll, { passive: true });
    return () => strip.removeEventListener("scroll", onScroll);
  }, []);

  /**
   * One height for the surface: the tallest committee at the current width, so the
   * panel does not jump when you switch tabs. Phones keep the natural height instead,
   * because the stacked panel is already tall.
   */
  const fitPanels = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    if (innerWidth < DESKTOP_MIN) {
      setPanelMin(null);
      return;
    }
    let tallest = 0;
    root.querySelectorAll<HTMLElement>(".cb-panel").forEach((panel) => {
      const wasHidden = panel.hidden;
      panel.hidden = false;
      panel.style.visibility = "hidden";
      tallest = Math.max(tallest, panel.offsetHeight);
      panel.style.visibility = "";
      panel.hidden = wasHidden;
    });
    if (tallest > 0) setPanelMin(Math.ceil(tallest));
  }, []);

  useEffect(() => {
    const onResize = () => fitPanels();
    document.fonts.ready.then(onResize);
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, [fitPanels]);

  useLayoutEffect(() => {
    fitPanels();
  }, [fitPanels]);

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

  const style: CSSProperties & Record<string, string | number> = {
    "--cb-count": committees.length,
  };
  /** Only the first tab sits on the panel's own left edge, and only while the strip is
      scrolled to its start. There the panel squares that corner and the tab drops its
      curl, so the two surfaces meet in one straight line instead of two rounded ones. */
  const edge = open === 0 && atStart ? "start" : "none";
  if (panelMin !== null) style["--cb-panel-min"] = panelMin + "px";

  return (
    <div className="cb" style={style} data-edge={edge} ref={rootRef}>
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
              aria-controls={`cb-panel-${item.key}`}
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

      {committees.map((item, i) => (
        <div
          className="cb-panel"
          key={item.key}
          id={`cb-panel-${item.key}`}
          role="tabpanel"
          aria-labelledby={`cb-tab-${item.key}`}
          hidden={open !== i}
        >
          <div className="cb-panel-inner">
            <div className="cb-head">
              <span className="cb-art" aria-hidden="true">
                {roles[i]?.icon}
              </span>
              <h3>{item.label}</h3>
            </div>
            <p className="cb-line">{item.line}</p>
            <div className="cb-body">
              <div className="cb-do">
                <p className="cb-label">What you&apos;ll do</p>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              <div className="cb-side">
                <div className="cb-fact">
                  <p className="cb-label">What you need to start</p>
                  <p className="cb-text">{item.minimum}</p>
                </div>
                <div className="cb-fact">
                  <p className="cb-label">Tools we work in</p>
                  <p className="cb-text">{item.tools}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
