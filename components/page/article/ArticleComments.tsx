"use client";

import { useEffect, useRef } from "react";
import InteractionPrivacy from "../game/InteractionPrivacy";
import { commentsConfigured } from "@/lib/comments";
import Arrow from "../../shared/Arrow";
import Comments from "../game/Comments";
import CommentForm from "../game/CommentForm";

/**
 * Comments on an article: the game-page comments carousel and the same form, comment only (no star rating).
 * Stored under articles/{slug}/comments, apart from game comments.
 */
export default function ArticleComments({ slug }: { slug: string }) {
  const key = `article:${slug}`;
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
  if (!commentsConfigured) return null;
  const open = () => {
    document.documentElement.classList.add("gp-locked");
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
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
        <dialog className="gp-dialog gp-ratedialog glass" ref={dialog} aria-labelledby="ar-comment-dialog-title" onClick={(e) => e.target === dialog.current && close()}>
          <div className="gp-dialog-head">
            <h2 id="ar-comment-dialog-title">Leave a comment</h2>
            <button className="gp-close" type="button" onClick={close} aria-label="Close">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="gp-dialog-body">
          <InteractionPrivacy />
            <CommentForm slug={key} startOpen onCancel={close} />
          </div>
        </dialog>
      </section>
    </div>
  );
}
