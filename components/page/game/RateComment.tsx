"use client";

import { useEffect, useRef } from "react";
import InteractionPrivacy from "./InteractionPrivacy";
import { ratingsConfigured } from "@/lib/ratings/general";
import RateForm from "./RateForm";

/**
 * The entry point to rate the game and leave a comment, right after the Comments section. The form lives in a
 * native <dialog> (same pattern as the Game info popup): on phones it rises from the bottom as a sheet.
 * Rules are unchanged: one rating per visitor, a comment only after rating, one comment each, 400 characters.
 */
export default function RateComment({ slug }: { slug: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      document.documentElement.classList.remove("gp-locked");
      opener.current?.focus();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);
  if (!ratingsConfigured) return null;
  const open = () => {
    document.documentElement.classList.add("gp-locked");
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  return (
    <section className="wrap gp-ratecta" aria-label="Rate and comment">
      <div className="gp-ratecta-card glass">
        <div>
          <h2>Played it?</h2>
          <p>Rate the game and leave a comment.</p>
        </div>
        <button className="btn" type="button" ref={opener} onClick={open} aria-haspopup="dialog">
          Rate and comment
        </button>
      </div>
      <dialog className="gp-dialog gp-ratedialog glass" ref={dialog} aria-labelledby="gp-rate-dialog-title" onClick={(e) => e.target === dialog.current && close()}>
        <div className="gp-dialog-head">
          <h2 id="gp-rate-dialog-title">Rate and comment</h2>
          <button className="gp-close" type="button" onClick={close} aria-label="Close">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="gp-dialog-body">
          <InteractionPrivacy />
          <RateForm slug={slug} onSaved={() => window.dispatchEvent(new CustomEvent("orpita:rated"))} />
        </div>
      </dialog>
    </section>
  );
}
