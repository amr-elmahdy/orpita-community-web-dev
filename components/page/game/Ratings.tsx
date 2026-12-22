"use client";

import { useEffect, useRef, useState } from "react";
import type { JamResult } from "@/content/types";
import type { GameFacts } from "@/content/types";
import type { Messages } from "@/i18n";
import { fill } from "@/i18n";
import { GENERAL_CATEGORIES, loadGeneralRatings, type GeneralRatings } from "@/lib/ratings/general";
import { RECORD_LIMIT, recordsOf, topPercent } from "@/lib/game-stats";
import LiquidStar from "./LiquidStar";
import Button from "../../shared/Button";
import Records from "../../shared/Records";
import { formatNumber } from "@/lib/format";
import { useNearViewport } from "@/lib/near-viewport";
import type { Locale } from "@/i18n/config";

const copy = {
  en: {
    jam: "Jam",
    general: "General",
    average: (n: number) => `Average of ${n} jam categories`,
    top: (value: number) => `Top ${value}%`,
    overallIn: (name: string) => `overall in ${name}`,
    rankOf: (rank: string, entries: string) => `#${rank} of ${entries} entries`,
    detail: (entries: string) => `of ${entries} entries`,
    generalRatings: "General ratings",
    noRatings: "No ratings yet",
    count: (n: string, one: boolean) => `${n} ${one ? "rating" : "ratings"}`,
    playerRatings: "{t.playerRatings}",
    cats: null as Record<string, string> | null,
  },
  ar: {
    jam: "الجام",
    general: "عام",
    average: (n: number) => `متوسط ${n} فئات من الجام`,
    top: (value: number) => `من أعلى ${value}٪`,
    overallIn: (name: string) => `إجمالي في ${name}`,
    rankOf: (rank: string, entries: string) => `المركز ${rank} من ${entries} مشاركة`,
    detail: (entries: string) => `من ${entries} مشاركة`,
    generalRatings: "التقييمات العامة",
    noRatings: "لسه مفيش تقييمات",
    count: (n: string) => `${n} تقييم`,
    playerRatings: "تقييمات اللاعبين هتظهر هنا أول ما الناس تبدأ تقيم اللعبة دي.",
    cats: { fun: "المتعة", gameplay: "أسلوب اللعب", creativity: "الإبداع", audio: "الصوت", visuals: "الشكل والفن" } as Record<string, string> | null,
  },
};

type Cats = Messages["games"]["categories"];
const label = (messages: Messages, key: string) => messages.games.categories[key as keyof Cats] ?? key;


type Tab = "jam" | "general";

/**
 * Ratings with two views: the jam results, and the general player ratings (same five categories for every game).
 * Jam view: overall star, category bars with score and top %, and record badges for results in the top 20%.
 * General view: reads from the ratings source; shows an empty state until one is connected and has data.
 */
export default function Ratings({ slug, facts, jam, messages, locale = "en" }: { slug: string; facts: GameFacts; jam?: JamResult; hasStory?: boolean; messages: Messages; locale?: Locale }) {
  const t = copy[locale];
  const catLabel = (key: string, fallback: string) => t.cats?.[key] ?? fallback;
  const rating = facts.rating;
  const [tab, setTab] = useState<Tab>(jam ? "jam" : "general");
  const [general, setGeneral] = useState<GeneralRatings | null>(null);
  // The general tab is loading until the first read returns; null general after that means nobody rated yet.
  const [generalState, setGeneralState] = useState<"loading" | "error" | "ready">("loading");
  const [reload, setReload] = useState(0);
  // The general view reads from Firestore, so it waits until the section is near the viewport too.
  const root = useRef<HTMLElement>(null);
  const near = useNearViewport(root);
  useEffect(() => {
    if (tab !== "general" || !near) return; // Firebase is only loaded once the General view is opened and in reach
    let live = true;
    setGeneralState("loading");
    const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 8000));
    Promise.race([loadGeneralRatings(slug), timeout]).then(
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
  }, [slug, reload, tab, near]);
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
  const bigValue = rating && jam?.overall ? rating.value : catAvg;
  const records = jam
    ? [
        ...(jam.overall && overallTop !== null && overallTop <= RECORD_LIMIT
          ? [{ key: "overall", rank: jam.overall.rank, top: overallTop, name: messages.games.overall }]
          : []),
        ...recordsOf(jam.categories, jam.entries).map((r) => ({ key: r.key, rank: r.rank, top: r.top, name: label(messages, r.key) })),
      ]
    : [];

  return (
    <section ref={root} className="gp-ratings wrap" aria-labelledby="gp-ratings-title">
      <div className="gp-ratings-head">
        <h2 id="gp-ratings-title" className="cp-h2">
          {messages.pages.ratingsTitle}
        </h2>
        {jam && (
          <div className="gp-tabs" role="tablist" aria-label={messages.pages.ratingsTitle}>
            {(["jam", "general"] as const).map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
                {t === "jam" ? copy[locale].jam : copy[locale].general}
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
            {rating || jam.categories.length > 0 ? (
              <div className="gp-overall" role="group" aria-label={messages.pages.overallRating}>
                <div className="gp-big-star">
                  <LiquidStar value={bigValue} size={104} />
                  <b dir="ltr">
                    {bigValue.toFixed(1)}
                    <span> / 5</span>
                  </b>
                </div>
                <small>{rating && jam.overall ? fill(messages.pages.ratingsFrom, { count: rating.count }) : t.average(jam.categories.length)}</small>
              </div>
            ) : null}
            {overallTop !== null && overallTop <= RECORD_LIMIT && jam.overall && (
              <div className="gp-rankline">
                <b dir="ltr">{t.top(overallTop)}</b>
                <span>{t.overallIn(jam.name)}</span>
                <em dir="ltr">
                  {t.rankOf(formatNumber(jam.overall.rank), formatNumber(jam.entries))}
                </em>
              </div>
            )}
          </div>
          <Records
            locale={locale}
            title={messages.pages.recordsTitle}
            items={records.map((r) => ({
              key: r.key,
              topWord: messages.pages.recordTopWord,
              top: r.top,
              rank: r.rank,
              name: r.name,
              detail: t.detail(formatNumber(jam.entries)),
            }))}
            footer={
              <>
                {messages.pages.recordSource}{" "}
                <a href={jam.url} target="_blank" rel="noopener noreferrer">
                  {jam.name}
                </a>
              </>
            }
          />
        </>
      ) : generalState === "loading" ? (
        <div className="gp-ratings-grid glass">
          <ul className="gp-cats" aria-busy="true" aria-label={messages.pages.ratingsLoading}>
            {categories.map((c) => (
              <li key={c.key}>
                <div className="gp-cat-head">
                  <span className="gp-cat-name">{catLabel(c.key, c.label)}</span>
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
            <Button variant="secondarySmall" type="button" onClick={() => setReload((n) => n + 1)}>
              {messages.pages.retry}
            </Button>
          </p>
        </div>
      ) : (
        <div className="gp-ratings-grid glass" data-empty={general ? undefined : ""}>
          <ul className="gp-cats" aria-label={t.generalRatings}>
            {categories.map((c) => {
              const avg = general?.averages[c.key];
              return (
                <li key={c.key}>
                  <div className="gp-cat-head">
                    <span className="gp-cat-name">{catLabel(c.key, c.label)}</span>
                    <b dir="ltr">{avg ? avg.toFixed(1) : "–"}</b>
                  </div>
                  <span className="gp-bar" role="img" aria-label={avg ? `${avg.toFixed(1)} / 5` : t.noRatings}>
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
            <small>{general ? t.count(formatNumber(general.count), general.count === 1) : t.noRatings}</small>
            {!general && <span className="gp-overall-rank is-quiet">{locale === "ar" ? t.playerRatings : "Player ratings will appear here once people start rating this game."}</span>}
          </div>
        </div>
      )}
    </section>
  );
}
