"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import TeamCard from "../../shared/TeamCard";
import Arrow from "../../shared/Arrow";
import { KIND_LABELS, seasonLabel } from "@/content/news/rows";
import type { NewsRow } from "@/content/news/rows";

/** One season, prepared by the page so this component stays free of content lookups. */
export interface SeasonView {
  number: number;
  label: string;
  range: string;
  badge: string;
  tagline: string;
  summary: string;
  notes: string[];
  members?: string;
  poster?: { src: string; width: number; height: number; alt: string; caption: string };
  board: { name: string; role: string; photo?: string; alt?: string; linkedin?: string }[];
  best: { name: string; note?: string; track?: string; poster?: string }[];
  games: { slug: string; title: string; note: string; href: string; image: { src: string; width: number; height: number } }[];
  jams: { name: string; entry: string; result: string; image: { src: string; width: number; height: number } }[];
  partners: { name: string; note: string }[];
  articles: NewsRow[];
}

const panelId = (n: number) => `season-panel-${n}`;
const tabId = (n: number) => `season-tab-${n}`;

/**
 * Season switcher: one large card per season, newest first, and one chapter per season below.
 * Every chapter stays in the HTML (inactive ones are hidden), so crawlers read the whole record
 * and the page works with the keyboard alone.
 */
export default function SeasonTabs({ locale, seasons }: { locale: string; seasons: SeasonView[] }) {
  const [open, setOpen] = useState(seasons[0]?.number ?? 1);
  // The opening switch runs the chapter animation; the first paint stays still.
  const [touched, setTouched] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  /* A link can name the season it wants: /seasons/?season=2 or /seasons/#season-2 opens that
     chapter on load, from a fresh tab, without a click. */
  useEffect(() => {
    const wanted = (): number => {
      const fromQuery = Number(new URLSearchParams(window.location.search).get("season"));
      if (fromQuery) return fromQuery;
      const fromHash = /^#season-(\d+)$/.exec(window.location.hash);
      return fromHash ? Number(fromHash[1]) : 0;
    };
    const apply = () => {
      const n = wanted();
      if (n && seasons.some((s) => s.number === n)) {
        setOpen(n);
        setTouched(true);
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [seasons]);

  const pick = (n: number) => {
    setTouched(true);
    setOpen(n);
  };

  const move = (from: number, step: number) => {
    const next = (from + step + seasons.length) % seasons.length;
    const target = seasons[next];
    if (!target) return;
    pick(target.number);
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
      const firstSeason = seasons[0];
      if (firstSeason) pick(firstSeason.number);
      tabs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const lastSeason = seasons[seasons.length - 1];
      if (lastSeason) pick(lastSeason.number);
      tabs.current[seasons.length - 1]?.focus();
    }
  };

  return (
    <div className="sn-switch">
      <div className="sn-picks" role="tablist" aria-label="Seasons">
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
            className={open === s.number ? "sn-pick on" : "sn-pick"}
            onClick={() => pick(s.number)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {s.poster && <img className="sn-pick-bg" src={s.poster.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
            <span className="sn-pick-top">
              <span className="mono">{s.label}</span>
              <span className={s.badge === "Next" ? "sn-badge next" : "sn-badge"}>{s.badge}</span>
            </span>
            <span className="sn-pick-tag">{s.tagline}</span>
            <span className="sn-pick-range">{s.range}</span>
            <span className="sn-pick-stats">
              {s.games.length > 0 && <span>{s.games.length} games</span>}
              {s.jams.length > 0 && <span>{s.jams.length} jams</span>}
              {s.articles.length > 0 && <span>{s.articles.length} reads</span>}
              {s.games.length === 0 && s.jams.length === 0 && <span>Starting soon</span>}
            </span>
          </button>
        ))}
      </div>

      {seasons.map((s) => (
        <section
          key={s.number}
          className={`sn-chapter${open === s.number ? " on" : ""}${touched && open === s.number ? " anim" : ""}`}
          id={panelId(s.number)}
          role="tabpanel"
          aria-labelledby={tabId(s.number)}
          hidden={open !== s.number}
          tabIndex={0}
        >
          <header className="sn-chapter-head">
            <div className="sn-chapter-copy">
              <div className="sn-chapter-top">
                <span className={s.badge === "Next" ? "sn-badge next" : "sn-badge"}>{s.badge}</span>
              </div>
              <h2>{s.tagline}</h2>
              <p>{s.summary}</p>
              {s.notes.length > 0 && (
                <ul className="sn-chips">
                  {s.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </div>
            {s.poster && (
              <figure className="sn-poster">
                <img src={s.poster.src} width={s.poster.width} height={s.poster.height} alt={s.poster.alt} loading="lazy" decoding="async" />
                <figcaption>{s.poster.caption}</figcaption>
              </figure>
            )}
          </header>

          {(s.members || s.games.length > 0) && (
            <ul className="sn-stats" aria-label={`${s.label} in numbers`}>
              {s.members && (
                <li>
                  <b dir="ltr">{s.members}</b>
                  <span>members</span>
                </li>
              )}
              <li>
                <b dir="ltr">{s.games.length}</b>
                <span>games</span>
              </li>
              <li>
                <b dir="ltr">{s.jams.length}</b>
                <span>jams</span>
              </li>
              <li>
                <b dir="ltr">{s.articles.length}</b>
                <span>articles</span>
              </li>
            </ul>
          )}

          {s.games.length > 0 && (
            <section className="sn-part" aria-label={`${s.label} games`}>
              <h3 className="sn-part-title">
                The games <span className="sn-count">{s.games.length}</span>
              </h3>
              <ul className="gm-grid">
                {s.games.map((g) => (
                  <li key={g.slug}>
                    <article className="gm-card glass">
                      <div className="gm-card-media">
                        <img src={g.image.src} width={g.image.width} height={g.image.height} alt="" loading="lazy" decoding="async" />
                      </div>
                      <div className="gm-card-body">
                        <h3>
                          <a href={g.href}>{g.title}</a>
                        </h3>
                        <p className="gm-card-sum">{g.note}</p>
                        <div className="gm-card-actions">
                          <span className="gm-card-view">
                            See the game <Arrow />
                          </span>
                        </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.jams.length > 0 && (
            <section className="sn-part" aria-label={`${s.label} jams`}>
              <h3 className="sn-part-title">
                The jams <span className="sn-count">{s.jams.length}</span>
              </h3>
              <ul className="sn-jams">
                {s.jams.map((j) => (
                  <li key={j.name} className="sn-jam glass">
                    <img src={j.image.src} width={j.image.width} height={j.image.height} alt="" loading="lazy" decoding="async" />
                    <div className="sn-jam-body">
                      <b>{j.name}</b>
                      <span className="sn-jam-entry">{j.entry}</span>
                      <span className="sn-jam-result">{j.result}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.partners.length > 0 && (
            <section className="sn-part" aria-label={`${s.label} partners`}>
              <h3 className="sn-part-title">
                The partners <span className="sn-count">{s.partners.length}</span>
              </h3>
              <ul className="sn-partners">
                {s.partners.map((p) => (
                  <li key={p.name} className="glass">
                    <b>{p.name}</b>
                    <span>{p.note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.articles.length > 0 && (
            <section className="sn-part" aria-label={`${s.label} articles`}>
              <h3 className="sn-part-title">
                The season in the news <span className="sn-count">{s.articles.length}</span>
              </h3>
              <ul className="gm-grid nw-grid">
                {s.articles.map((a) => (
                  <li key={a.slug}>
                    <article className="gm-card glass">
                      <div className="gm-card-media">
                        <img src={a.image.src} width={a.image.width} height={a.image.height} alt="" loading="lazy" decoding="async" />
                      </div>
                      <div className="gm-card-body">
                        <ul className="gp-badges nw-chips">
                          <li>{KIND_LABELS[a.kind]}</li>
                          <li>{seasonLabel(a.season)}</li>
                        </ul>
                        <h3>
                          <a href={a.href}>{a.title}</a>
                        </h3>
                        <p className="gm-card-sum">{a.description}</p>
                        <div className="gm-card-actions">
                          <span className="gm-card-view">
                            Read the article <Arrow />
                          </span>
                          <time className="nw-card-date" dateTime={new Date(a.time).toISOString().slice(0, 10)}>
                            {a.dateLabel}
                          </time>
                        </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.board.length > 0 && (
            <section className="sn-part" aria-label={`${s.label} board`}>
              <h3 className="sn-part-title">
                {s.number === 1 ? "The season's board" : "The team board"} <span className="sn-count">{s.board.length}</span>
              </h3>
              <ul className="ab-grid sn-board">
                {s.board.map((p) => (
                  <li key={p.name}>
                    <TeamCard member={p} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.best.length > 0 && (
            <section className="sn-part sn-best" aria-label={`${s.label} best members`}>
              <h3 className="sn-part-title">
                Best members <span className="sn-count">{s.best.length}</span>
              </h3>
              <ul className="sn-best-grid">
                {s.best.map((p) => (
                  <li key={p.name}>
                    {p.poster ? (
                      <figure className="sn-best-card">
                        <img src={p.poster} alt={`${p.name}, ${p.track ?? "best member"} - ${s.label} best member poster`} width={900} height={900} loading="lazy" />
                        <figcaption>
                          <span className="sn-best-name">{p.name}</span>
                          {p.track && <span className="sn-best-track">{p.track}</span>}
                        </figcaption>
                      </figure>
                    ) : (
                      <TeamCard member={{ name: p.name, role: p.note ?? `Best member of ${s.label}` }} />
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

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
