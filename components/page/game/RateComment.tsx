"use client";

import { ratingsConfigured } from "@/lib/ratings/general";
import RateForm from "./RateForm";
import RateCtaCard from "../../shared/RateCtaCard";
import type { Locale } from "@/i18n/config";

const copy = {
  en: { ariaLabel: "Rate and comment", title: "Played it?", line: "Rate the game and leave a comment.", cta: "Rate and comment" },
  ar: { ariaLabel: "قيّم وعلّق", title: "لعبتها؟", line: "قيّم اللعبة وقولنا رأيك.", cta: "قيّم وعلّق" },
};

/**
 * The entry point to rate the game and leave a comment, right after the Comments section. The form lives in a
 * native <dialog> (same pattern as the Game info popup): on phones it rises from the bottom as a sheet.
 * Rules are unchanged: one rating per visitor, a comment only after rating, one comment each, 400 characters.
 */
export default function RateComment({ slug, locale = "en" }: { slug: string; locale?: Locale }) {
  const t = copy[locale];
  if (!ratingsConfigured) return null;
  return (
    <RateCtaCard
      ariaLabel={t.ariaLabel}
      title={t.title}
      line={t.line}
      cta={t.cta}
      dialogTitle={t.cta}
      locale={locale}
      dialogLabelledBy="gp-rate-dialog-title"
    >
      {(_, near) => <RateForm slug={slug} near={near} locale={locale} onSaved={() => window.dispatchEvent(new CustomEvent("orpita:rated"))} />}
    </RateCtaCard>
  );
}
