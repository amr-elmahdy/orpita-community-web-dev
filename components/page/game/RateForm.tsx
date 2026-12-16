"use client";

import { useEffect, useState } from "react";
import CommentForm from "./CommentForm";
import Button from "../../shared/Button";
import { GENERAL_CATEGORIES, hasRatedGeneral, submitGeneralRating, type GeneralCategory, type NewRating } from "@/lib/ratings/general";
import { STAR_PATH } from "./star-path";

type State = "idle" | "sending" | "done" | "already" | "error";

/** Rate-this-game form: 1 to 5 per category. One rating per visitor (enforced by the database rules). */
export default function RateForm({ slug, onSaved, near = true }: { slug: string; onSaved: () => void; near?: boolean }) {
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
          {state === "done" ? "Thanks, your rating is in." : "You already rated this game. Thank you."}
        </p>
        <CommentForm slug={slug} />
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
      <h3>Rate this game</h3>
      <ul>
        {cats.map((c) => (
          <li key={c.key}>
            <span className="gp-rate-name">
              {c.label}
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
        {state === "sending" ? "Sending…" : "Submit rating"}
      </Button>
      {state === "error" && <p className="gp-rate-err" role="alert">Could not save your rating. Please try again in a moment.</p>}
    </form>
  );
}
