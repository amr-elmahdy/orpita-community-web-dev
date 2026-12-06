"use client";

import { useEffect, useState } from "react";
import type { JamResult } from "@/content/types";
import type { GameFacts } from "@/content/types";
import type { Messages } from "@/i18n";
import { fill } from "@/i18n";
import { GENERAL_CATEGORIES, loadGeneralRatings, type GeneralRatings } from "@/lib/ratings/general";
import { RECORD_LIMIT, recordsOf, topPercent } from "@/lib/game-stats";
import LiquidStar from "./LiquidStar";
import Wreath from "./Wreath";
import { formatNumber } from "@/lib/format";

type Cats = Messages["games"]["categories"];
const label = (messages: Messages, key: string) => messages.games.categories[key as keyof Cats] ?? key;


type Tab = "jam" | "general";

/** Moves the glow on a record card with the pointer. */
const glow = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
  el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
  el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
};
const unglow = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty("--ry", "0deg");
  e.currentTarget.style.setProperty("--rx", "0deg");
};

/**
 * Ratings with two views: the jam results, and the general player ratings (same five categories for every game).
 * Jam view: overall star, category bars with score and top %, and record badges for results in the top 20%.
 * General view: reads from the ratings source; shows an empty state until one is connected and has data.
 */
export default function Ratings({ slug, facts, jam, messages }: { slug: string; facts: GameFacts; jam?: JamResult; hasStory?: boolean; messages: Messages }) {
  const rating = facts.rating;
  const [tab, setTab] = useState<Tab>(jam ? "jam" : "general");
  const [general, setGeneral] = useState<GeneralRatings | null>(null);
  // The general tab is loading until the first read returns; null general after that means nobody rated yet.
  const [generalState, setGeneralState] = useState<"loading" | "error" | "ready">("loading");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (tab !== "general") return; // Firebase is only loaded once the General view is opened
    let live = true;
    setGeneralState("loading");
    loadGeneralRatings(slug).then(
      (g) => {
        if (!live) return;
        setGeneral(g);
        setGeneralState("ready");
      },
      () => live && setGeneralState("error"),
    );
    return () => {
      live = false;
    };
  }, [slug, reload, tab]);
  useEffect(() => {
    const on = () => setReload((n) => n + 1);
    window.addEventListener("orpita:rated", on);
    return () => window.removeEventListener("orpita:rated", on);
  }, []);
  if (!rating && !jam) return null;

  const categories = GENERAL_CATEGORIES;
  const genVals = categories.map((c) => general?.averages[c.key]).filter((v): v is number => typeof v === "number");
  const genAvg = genVals.length ? genVals.reduce((a, b) => a + b, 0) / genVals.length : null;
  const overallTop = jam?.overall ? topPercent(jam.overall.rank, jam.entries) : null;
  const catAvg = jam && jam.categories.length ? jam.categories.reduce((a, c) => a + c.score, 0) / jam.categories.length : 0;
  const bigValue = rating && jam?.ratings != null ? rating.value : catAvg;
  const records = jam
    ? [
        ...(jam.overall && overallTop !== null && overallTop <= RECORD_LIMIT
          ? [{ key: "overall", rank: jam.overall.rank, top: overallTop, name: "Overall" }]
          : []),
        ...recordsOf(jam.categories, jam.entries).map((r) => ({ key: r.key, rank: r.rank, top: r.top, name: label(messages, r.key) })),
      ]
    : [];

  return (
    <section className="gp-ratings wrap" aria-labelledby="gp-ratings-title">
      <div className="gp-ratings-head">
        <h2 id="gp-ratings-title" className="cp-h2">
          {messages.pages.ratingsTitle}
        </h2>
        {jam && (
          <div className="gp-tabs" role="tablist" aria-label={messages.pages.ratingsTitle}>
            {(["jam", "general"] as const).map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
                {t === "jam" ? "Jam" : "General"}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "jam" && jam ? (
        <>
          <div className="gp-ratings-grid glass">
            <ul className="gp-cats" aria-label={jam.name}>
              {jam.categories.map((c) => (
                <li key={c.key}>
                  <div className="gp-cat-head">
                    <span className="gp-cat-name">{label(messages, c.key)}</span>
                    <b dir="ltr">{c.score.toFixed(1)}</b>
                    <small>({fill(messages.pages.topPct, { value: topPercent(c.rank, jam.entries) })})</small>
                  </div>
                  <span className="gp-bar" role="img" aria-label={`${c.score.toFixed(1)} / 5`}>
                    <i style={{ width: `${(c.score / 5) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
            {(rating && jam.ratings != null) || jam.categories.length > 0 ? (
              <div className="gp-overall" role="group" aria-label={messages.pages.overallRating}>
                <div className="gp-big-star">
                  <LiquidStar value={bigValue} size={104} />
                  <b dir="ltr">
                    {bigValue.toFixed(1)}
                    <span> / 5</span>
                  </b>
                </div>
                <small>{rating && jam.ratings != null ? fill(messages.pages.ratingsFrom, { count: rating.count }) : `Average of ${jam.categories.length} jam categories`}</small>
              </div>
            ) : null}
            {overallTop !== null && overallTop <= RECORD_LIMIT && jam.overall && (
              <div className="gp-rankline">
                <b dir="ltr">Top {overallTop}%</b>
                <span>overall in {jam.name}</span>
                <em dir="ltr">
                  #{formatNumber(jam.overall.rank)} of {formatNumber(jam.entries)} entries
                </em>
              </div>
            )}
          </div>
          {records.length > 0 && (
            <div className="gp-records">
              <h3 className="gp-records-title">{messages.pages.recordsTitle}</h3>
              <ul>
                {records.map((r) => (
                  <li key={r.key} onPointerMove={glow} onPointerLeave={unglow}>
                    <Wreath>
                      <small>{messages.pages.recordTopWord}</small>
                      <b dir="ltr">{r.top}%</b>
                      <em dir="ltr">#{formatNumber(r.rank)}</em>
                    </Wreath>
                    <span className="gp-record-name">{r.name}</span>
                    <span className="gp-record-rank" dir="ltr">
                      of {formatNumber(jam.entries)} entries
                    </span>
                  </li>
                ))}
              </ul>
              <p>
                {messages.pages.recordSource}{" "}
                <a href={jam.url} target="_blank" rel="noopener noreferrer">
                  {jam.name}
                </a>
              </p>
            </div>
          )}
        </>
      ) : generalState === "loading" ? (
        <div className="gp-ratings-grid glass">
          <ul className="gp-cats" aria-busy="true" aria-label={messages.pages.ratingsLoading}>
            {categories.map((c) => (
              <li key={c.key}>
                <div className="gp-cat-head">
                  <span className="gp-cat-name">{c.label}</span>
                </div>
                <span className="gp-bar gp-skel-bar" aria-hidden="true">
                  <i />
                </span>
              </li>
            ))}
          </ul>
          <div className="gp-overall" aria-hidden="true">
            <div className="gp-big-star">
              <span className="gp-skel-star" />
            </div>
          </div>
        </div>
      ) : generalState === "error" ? (
        <div className="gp-ratings-grid glass" data-empty="">
          <p className="gp-ratings-error" role="alert">
            {messages.pages.ratingsError}{" "}
            <button type="button" className="btn s sm" onClick={() => setReload((n) => n + 1)}>
              {messages.pages.retry}
            </button>
          </p>
        </div>
      ) : (
        <div className="gp-ratings-grid glass" data-empty={general ? undefined : ""}>
          <ul className="gp-cats" aria-label="General ratings">
            {categories.map((c) => {
              const avg = general?.averages[c.key];
              return (
                <li key={c.key}>
                  <div className="gp-cat-head">
                    <span className="gp-cat-name">{c.label}</span>
                    <b dir="ltr">{avg ? avg.toFixed(1) : "–"}</b>
                  </div>
                  <span className="gp-bar" role="img" aria-label={avg ? `${avg.toFixed(1)} / 5` : "No ratings yet"}>
                    <i style={{ width: `${avg ? (avg / 5) * 100 : 0}%` }} />
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="gp-overall" role="group" aria-label={messages.pages.overallRating}>
            <div className="gp-big-star">
              <LiquidStar key={genAvg ?? "none"} value={genAvg ?? 0} size={104} />
              <b dir="ltr">
                {genAvg ? genAvg.toFixed(1) : "–"}
                <span> / 5</span>
              </b>
            </div>
            <small>{general ? `${formatNumber(general.count)} ${general.count === 1 ? "rating" : "ratings"}` : "No ratings yet"}</small>
            {!general && <span className="gp-overall-rank is-quiet">Player ratings will appear here once people start rating this game.</span>}
          </div>
        </div>
      )}
    </section>
  );
}
