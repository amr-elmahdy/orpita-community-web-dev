"use client";

import { ratingsConfigured } from "@/lib/ratings/general";
import RateForm from "./RateForm";
import { DialogShell, useModalDialog } from "../../shared/ModalDialog";

/**
 * The entry point to rate the game and leave a comment, right after the Comments section. The form lives in a
 * native <dialog> (same pattern as the Game info popup): on phones it rises from the bottom as a sheet.
 * Rules are unchanged: one rating per visitor, a comment only after rating, one comment each, 400 characters.
 */
export default function RateComment({ slug }: { slug: string }) {
  const { dialog, opener, open, close } = useModalDialog();
  if (!ratingsConfigured) return null;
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
      <DialogShell dialog={dialog} labelledBy="gp-rate-dialog-title" title="Rate and comment" closeLabel="Close" className="gp-ratedialog" onClose={close}>
        <RateForm slug={slug} onSaved={() => window.dispatchEvent(new CustomEvent("orpita:rated"))} />
      </DialogShell>
    </section>
  );
}
