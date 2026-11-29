"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Arrow from "../../shared/Arrow";

/** One season, prepared by the page so this component stays free of content lookups. */
export interface SeasonView {
  number: number;
  label: string;
  range: string;
  badge: string;
  tagline: string;
  summary: string;
  notes: string[];
  games: { slug: string; title: string; note: string }[];
  jams: { name: string; entry: string; result: string }[];
  partners: { name: string; note: string }[];
  articles: { slug: string; title: string }[];
}

const panelId = (n: number) => `season-panel-${n}`;
const tabId = (n: number) => `season-tab-${n}`;

/**
 * Season switcher: one tab per season, newest first, one chapter panel per season.
 * Every panel stays in the HTML (inactive ones are hidden), so crawlers read the whole record
 * and the page works with the keyboard alone.
 */
export default function SeasonTabs({ locale, seasons }: { locale: string; seasons: SeasonView[] }) {
  const [open, setOpen] = useState(seasons[0]?.number ?? 1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (from: number, step: number) => {
    const next = (from + step + seasons.length) % seasons.length;
    setOpen(seasons[next].number);
    tabs.current[next]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      move(i, 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      move(i, -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      setOpen(seasons[0].number);
      tabs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      setOpen(seasons[seasons.length - 1].number);
      tabs.current[seasons.length - 1]?.focus();
    }
  };

  return (
    <div className="sn-switch">
      <div className="sn-tabs" role="tablist" aria-label="Seasons">
        {seasons.map((s, i) => (
          <button
            key={s.number}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={tabId(s.number)}
            aria-selected={open === s.number}
            aria-controls={panelId(s.number)}
            tabIndex={open === s.number ? 0 : -1}
            className={open === s.number ? "sn-tab on" : "sn-tab"}
            onClick={() => setOpen(s.number)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="sn-tab-name">{s.label}</span>
            <span className="sn-tab-range">{s.range}</span>
          </button>
        ))}
      </div>

      {seasons.map((s) => (
        <section
          key={s.number}
          className="sn-chapter"
          id={panelId(s.number)}
          role="tabpanel"
          aria-labelledby={tabId(s.number)}
          hidden={open !== s.number}
          tabIndex={0}
        >
          <header className="sn-chapter-head">
            <div className="sn-chapter-top">
              <span className="mono">
                {s.label} · {s.range}
              </span>
              <span className={s.badge === "Next" ? "sn-badge next" : "sn-badge"}>{s.badge}</span>
            </div>
            <h2>{s.tagline}</h2>
            <p>{s.summary}</p>
          </header>

          {s.notes.length > 0 && (
            <ul className="sn-notes">
              {s.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}

          <div className="sn-grid">
            {s.games.length > 0 && (
              <div className="sn-block">
                <h3>Games</h3>
                <ul className="sn-list">
                  {s.games.map((g) => (
                    <li key={g.slug}>
                      <a href={`/${locale}/games/${g.slug}/`}>
                        <b>{g.title}</b>
                        <span>{g.note}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {s.jams.length > 0 && (
              <div className="sn-block">
                <h3>Jams</h3>
                <ul className="sn-list">
                  {s.jams.map((j) => (
                    <li key={j.name}>
                      <b>{j.name}</b>
                      <span className="sn-jam-entry">{j.entry}</span>
                      <span className="sn-jam-result">{j.result}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {s.partners.length > 0 && (
              <div className="sn-block">
                <h3>Partners</h3>
                <ul className="sn-list">
                  {s.partners.map((p) => (
                    <li key={p.name}>
                      <b>{p.name}</b>
                      <span>{p.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {s.articles.length > 0 && (
              <div className="sn-block">
                <h3>Reading</h3>
                <ul className="sn-list">
                  {s.articles.map((a) => (
                    <li key={a.slug}>
                      <a href={`/${locale}/news/${a.slug}/`}>
                        <b>{a.title}</b>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {s.number === 3 && (
            <a className="btn sn-join" href={`/${locale}/join/`}>
              Join the next season <Arrow />
            </a>
          )}
        </section>
      ))}
    </div>
  );
}
