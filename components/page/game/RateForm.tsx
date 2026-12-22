"use client";

import { useEffect, useState } from "react";
import CommentForm from "./CommentForm";
import Button from "../../shared/Button";
import { GENERAL_CATEGORIES, hasRatedGeneral, submitGeneralRating, type GeneralCategory, type NewRating } from "@/lib/ratings/general";
import { STAR_PATH } from "./star-path";
import type { Locale } from "@/i18n/config";

const copy = {
  en: { done: "Thanks, your rating is in.", already: "You already rated this game. Thank you.", title: "Rate this game", of5: (n: number) => `${n} of 5`, sending: "Sending…", submit: "Submit rating", error: "{t.error}", cats: null as Record<string, string> | null },
  ar: { done: "شكرًا، تقييمك وصل.", already: "إنت قيّمت اللعبة دي خلاص. شكرًا ليك.", title: "قيّم اللعبة دي", of5: (n: number) => `${n} من 5`, sending: "بنبعت…", submit: "ابعت التقييم", error: "معرفناش نحفظ تقييمك. جرب تاني كمان شوية.", cats: { fun: "المتعة", gameplay: "أسلوب اللعب", creativity: "الإبداع", audio: "الصوت", visuals: "الشكل والفن" } as Record<string, string> | null },
};

type State = "idle" | "sending" | "done" | "already" | "error";

/** Rate-this-game form: 1 to 5 per category. One rating per visitor (enforced by the database rules). */
export default function RateForm({ slug, onSaved, near = true, locale = "en" }: { slug: string; onSaved: () => void; near?: boolean; locale?: Locale }) {
  const t = copy[locale];
  const catLabel = (c: GeneralCategory) => t.cats?.[c.key] ?? c.label;
  const cats = GENERAL_CATEGORIES;
  const [vals, setVals] = useState<Partial<Record<GeneralCategory["key"], number>>>({});
  const [state, setState] = useState<State>("idle");
  useEffect(() => {
    if (!near) return;
    let live = true;
    hasRatedGeneral(slug).then((r) => live && r && setState("already"));
    return () => {
      live = false;
    };
  }, [slug, near]);

  if (state === "already" || state === "done") {
    return (
      <>
        <p className="gp-rate-thanks glass" role="status">
          {state === "done" ? t.done : t.already}
        </p>
        <CommentForm slug={slug} locale={locale} />
      </>
    );
  }
  const ready = cats.every((c) => vals[c.key]);
  const send = async () => {
    setState("sending");
    try {
      const r = { ...vals } as NewRating;
      await submitGeneralRating(slug, r);
      setState("done");
      onSaved();
    } catch {
      const rated = await hasRatedGeneral(slug).catch(() => false);
      setState(rated ? "already" : "error");
    }
  };
  return (
    <form
      className="gp-rate glass"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready && state !== "sending") send();
      }}
    >
      <h3>{t.title}</h3>
      <ul>
        {cats.map((c) => (
          <li key={c.key}>
            <span className="gp-rate-name">
              {catLabel(c)}
            </span>
            <span className="gp-rate-stars" role="radiogroup" aria-label={catLabel(c)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={vals[c.key] === n}
                  aria-label={t.of5(n)}
                  className={(vals[c.key] ?? 0) >= n ? "on" : undefined}
                  onClick={() => setVals((v) => ({ ...v, [c.key]: n }))}
                >
                  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                    <path d={STAR_PATH} />
                  </svg>
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <Button variant="primary" type="submit" disabled={!ready || state === "sending"}>
        {state === "sending" ? t.sending : t.submit}
      </Button>
      {state === "error" && <p className="gp-rate-err" role="alert">Could not save your rating. Please try again in a moment.</p>}
    </form>
  );
}
