"use client";

import { useEffect, useState } from "react";
import { AVATAR_COUNT, COMMENT_NAME_MAX, COMMENT_TEXT_MAX, hasCommented, postComment } from "@/lib/comments";
import Avatar from "./Avatar";
import { readCommentName, rememberCommentName } from "@/lib/comment-name";
import { AVATAR_NAMES } from "./AvatarGlyphs";

/** Shown after rating: optional comment with a display name and one of the built-in avatars. */
export default function CommentForm({ slug, startOpen = false, onCancel }: { slug: string; startOpen?: boolean; onCancel?: () => void }) {
  const [open, setOpen] = useState(startOpen);
  const [skipped, setSkipped] = useState(false);
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [avatar, setAvatar] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  useEffect(() => {
    setName((current) => current || readCommentName());
    let live = true;
    hasCommented(slug).then((c) => live && c && setDone(true));
    return () => {
      live = false;
    };
  }, [slug]);

  if (done) return <p className="gp-rate-thanks glass" role="status">Your comment is posted. Thank you.</p>;
  if (skipped) return null;
  if (!open) {
    return (
      <div className="gp-comment-ask glass">
        <p>Want to leave a comment too?</p>
        <div>
          <button className="btn" type="button" onClick={() => setOpen(true)}>
            Write a comment
          </button>
          <button className="btn s" type="button" onClick={() => setSkipped(true)}>
            No thanks
          </button>
        </div>
      </div>
    );
  }
  const ok = name.trim().length > 0 && text.trim().length > 0 && !busy;
  return (
    <form
      className="gp-comment-form glass"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!ok) return;
        setBusy(true);
        setErr(false);
        try {
          await postComment(slug, { name: name.trim(), text: text.trim(), avatar });
          rememberCommentName(name);
          setDone(true);
        } catch {
          setErr(true);
          setBusy(false);
        }
      }}
    >
      <h3>Leave a comment</h3>
      <div className="gp-avatar-pick" role="radiogroup" aria-label="Avatar">
        {Array.from({ length: AVATAR_COUNT }, (_, i) => (
          <button key={i} type="button" role="radio" aria-checked={avatar === i} aria-label={AVATAR_NAMES[i]} className={avatar === i ? "on" : undefined} onClick={() => setAvatar(i)}>
            <Avatar value={i} size={44} />
          </button>
        ))}
      </div>
      <label>
        <span>Display name</span>
        <input value={name} maxLength={COMMENT_NAME_MAX} onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      </label>
      <label>
        <span>Your comment</span>
        <textarea value={text} maxLength={COMMENT_TEXT_MAX} rows={4} onChange={(e) => setText(e.target.value)} />
        <small dir="ltr">
          {text.length} / {COMMENT_TEXT_MAX}
        </small>
      </label>
      <div className="gp-comment-actions">
        <button className="btn" type="submit" disabled={!ok}>
          {busy ? "Posting…" : "Post comment"}
        </button>
        <button className="btn s" type="button" onClick={() => (onCancel ? onCancel() : setSkipped(true))}>
          Cancel
        </button>
      </div>
      {err && <p className="gp-rate-err" role="alert">Could not post your comment. Please try again in a moment.</p>}
    </form>
  );
}
