"use client";

import { commentsConfigured } from "@/lib/comments";
import Arrow from "../../shared/Arrow";
import Comments from "../game/Comments";
import CommentForm from "../game/CommentForm";
import RateCtaCard from "../../shared/RateCtaCard";

/**
 * Comments on an article: the game-page comments carousel and the same form, comment only (no star rating).
 * Stored under articles/{slug}/comments, apart from game comments.
 */
export default function ArticleComments({ slug }: { slug: string }) {
  const key = `article:${slug}`;
  if (!commentsConfigured) return null;
  return (
    <div className="ar-comments">
      <Comments slug={key} empty="No comments yet. Be the first to leave one." />
      <RateCtaCard
        ariaLabel="Leave a comment"
        title="Read it?"
        line="Leave a comment."
        cta={<>Leave a comment <Arrow /></>}
        dialogTitle="Leave a comment"
        dialogLabelledBy="ar-comment-dialog-title"
      >
        {(close, near) => <CommentForm slug={key} startOpen near={near} onCancel={close} />}
      </RateCtaCard>
    </div>
  );
}
