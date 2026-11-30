"use client";

import { commentsConfigured } from "@/lib/comments";
import Arrow from "../../shared/Arrow";
import Comments from "../game/Comments";
import CommentForm from "../game/CommentForm";
import { DialogShell, useModalDialog } from "../../shared/ModalDialog";

/**
 * Comments on an article: the game-page comments carousel and the same form, comment only (no star rating).
 * Stored under articles/{slug}/comments, apart from game comments.
 */
export default function ArticleComments({ slug }: { slug: string }) {
  const key = `article:${slug}`;
  const { dialog, opener, open, close } = useModalDialog();
  if (!commentsConfigured) return null;
  return (
    <div className="ar-comments">
      <Comments slug={key} empty="No comments yet. Be the first to leave one." />
      <section className="wrap gp-ratecta" aria-label="Leave a comment">
        <div className="gp-ratecta-card glass">
          <div>
            <h2>Read it?</h2>
            <p>Leave a comment.</p>
          </div>
          <button className="btn" type="button" ref={opener} onClick={open} aria-haspopup="dialog">
            Leave a comment <Arrow />
          </button>
        </div>
        <DialogShell dialog={dialog} labelledBy="ar-comment-dialog-title" title="Leave a comment" closeLabel="Close" className="gp-ratedialog" onClose={close}>
          <CommentForm slug={key} startOpen onCancel={close} />
        </DialogShell>
      </section>
    </div>
  );
}
