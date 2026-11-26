"use client";

import { useEffect, useState } from "react";
import { GENERAL_CATEGORIES, hasRatedGeneral, submitGeneralRating, type GeneralCategory, type NewRating } from "@/lib/ratings/general";

type State = "idle" | "sending" | "done" | "already" | "error";

/** Rate-this-game form: 1 to 5 per category. Story is optional. One rating per visitor (enforced by the database rules). */
export default function RateForm({ slug, hasStory, onSaved }: { slug: string; hasStory: boolean; onSaved: () => void }) {
  const cats = GENERAL_CATEGORIES.filter((c) => hasStory || !c.needsStory);
  const [vals, setVals] = useState<Partial<Record<GeneralCategory["key"], number>>>({});
  const [state, setState] = useState<State>("idle");
  useEffect(() => {
    let live = true;
    hasRatedGeneral(slug).then((r) => live && r && setState("already"));
    return () => {
      live = false;
    };
  }, [slug]);

  if (state === "already" || state === "done") {
    return (
      <p className="gp-rate-thanks glass" role="status">
        {state === "done" ? "Thanks, your rating is in." : "You already rated this game. Thank you."}
      </p>
    );
  }
  const ready = cats.every((c) => c.needsStory || vals[c.key]);
  const send = async () => {
    setState("sending");
    try {
      const r: NewRating = { fun: vals.fun!, creativity: vals.creativity!, audio: vals.audio!, art: vals.art! };
      if (hasStory && vals.story) r.story = vals.story;
      await submitGeneralRating(slug, r);
      setState("done");
      onSaved();
    } catch (e) {
      const denied = String((e as { code?: string })?.code ?? "").includes("permission");
      setState(denied ? "already" : "error");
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
      <h3>Rate this game</h3>
      <ul>
        {cats.map((c) => (
          <li key={c.key}>
            <span className="gp-rate-name">
              {c.label}
              {c.needsStory && <small> (optional)</small>}
            </span>
            <span className="gp-rate-stars" role="radiogroup" aria-label={c.label}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={vals[c.key] === n}
                  aria-label={`${n} of 5`}
                  className={(vals[c.key] ?? 0) >= n ? "on" : undefined}
                  onClick={() => setVals((v) => ({ ...v, [c.key]: v[c.key] === n && c.needsStory ? undefined : n }))}
                >
                  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                    <path d="M12.00,3.60 L14.70,9.18 L20.84,10.03 L16.37,14.32 L17.47,20.42 L12.00,17.50 L6.53,20.42 L7.63,14.32 L3.16,10.03 L9.30,9.18 Z" />
                  </svg>
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <button className="btn" type="submit" disabled={!ready || state === "sending"}>
        {state === "sending" ? "Sending…" : "Submit rating"}
      </button>
      {state === "error" && <p className="gp-rate-err" role="alert">Could not save your rating. Please try again in a moment.</p>}
    </form>
  );
}
