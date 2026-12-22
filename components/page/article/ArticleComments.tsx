"use client";

import { commentsConfigured } from "@/lib/comments";
import Arrow from "../../shared/Arrow";
import Comments from "../game/Comments";
import CommentForm from "../game/CommentForm";
import RateCtaCard from "../../shared/RateCtaCard";
import type { Locale } from "@/i18n/config";

const copy = {
  en: { empty: "No comments yet. Be the first to leave one.", leave: "Leave a comment", title: "Read it?", line: "Leave a comment." },
  ar: { empty: "لسه مفيش تعليقات. خليك أول واحد يعلق.", leave: "قولنا رأيك", title: "خلصت قراية؟", line: "قولنا رأيك." },
};

/**
 * Comments on an article: the game-page comments carousel and the same form, comment only (no star rating).
 * Stored under articles/{slug}/comments, apart from game comments.
 */
export default function ArticleComments({ slug, locale = "en" }: { slug: string; locale?: Locale }) {
  const t = copy[locale];
  const key = `article:${slug}`;
  if (!commentsConfigured) return null;
  return (
    <div className="ar-comments">
      <Comments slug={key} locale={locale} empty={t.empty} />
      <RateCtaCard
        ariaLabel={t.leave}
        title={t.title}
        line={t.line}
        cta={<>{t.leave} <Arrow /></>}
        dialogTitle={t.leave}
        locale={locale}
        dialogLabelledBy="ar-comment-dialog-title"
      >
        {(close, near) => <CommentForm slug={key} startOpen near={near} onCancel={close} locale={locale} />}
      </RateCtaCard>
    </div>
  );
}
