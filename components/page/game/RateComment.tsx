"use client";

import { ratingsConfigured } from "@/lib/ratings/general";
import RateForm from "./RateForm";
import RateCtaCard from "../../shared/RateCtaCard";

/**
 * The entry point to rate the game and leave a comment, right after the Comments section. The form lives in a
 * native <dialog> (same pattern as the Game info popup): on phones it rises from the bottom as a sheet.
 * Rules are unchanged: one rating per visitor, a comment only after rating, one comment each, 400 characters.
 */
export default function RateComment({ slug }: { slug: string }) {
  if (!ratingsConfigured) return null;
  return (
    <RateCtaCard
      ariaLabel="Rate and comment"
      title="Played it?"
      line="Rate the game and leave a comment."
      cta="Rate and comment"
      dialogTitle="Rate and comment"
      dialogLabelledBy="gp-rate-dialog-title"
    >
      {(_, near) => <RateForm slug={slug} near={near} onSaved={() => window.dispatchEvent(new CustomEvent("orpita:rated"))} />}
    </RateCtaCard>
  );
}
