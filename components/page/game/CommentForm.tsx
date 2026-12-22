"use client";

import { useEffect, useState } from "react";
import { AVATAR_COUNT, COMMENT_NAME_MAX, COMMENT_TEXT_MAX, hasCommented, postComment, editComment, type GameComment } from "@/lib/comments";
import Avatar from "./Avatar";
import Button from "../../shared/Button";
import { readCommentName, rememberCommentName } from "@/lib/comment-name";
import { AVATAR_NAMES, AVATAR_NAMES_AR } from "./AvatarGlyphs";
import type { Locale } from "@/i18n/config";

const copy = {
  en: { done: "You already submitted a comment here. Your visible comment is first in the comments list.", ask: "Want to leave a comment too?", write: "Write a comment", noThanks: "No thanks", edit: "Edit your comment", leave: "Leave a comment", avatar: "Avatar", name: "Display name", comment: "Your comment", saving: "Saving…", save: "Save changes", post: "Post comment", cancel: "Cancel", error: "{t.error}" },
  ar: { done: "إنت سيبت تعليق هنا خلاص. تعليقك اللي ظاهر هو أول واحد في قايمة التعليقات.", ask: "عايز تسيب تعليق إنت كمان؟", write: "اكتب تعليق", noThanks: "لا، شكرًا", edit: "عدل تعليقك", leave: "سيب تعليق", avatar: "الأفاتار", name: "الاسم اللي هيظهر", comment: "تعليقك", saving: "بنحفظ…", save: "احفظ التعديلات", post: "انشر التعليق", cancel: "إلغاء", error: "معرفناش نحفظ تعليقك. جرب تاني كمان شوية." },
};

/** Shown after rating: optional comment with a display name and one of the built-in avatars. */
export default function CommentForm({ slug, startOpen = false, near = true, onCancel, editing, onSaved, locale = "en" }: { slug: string; startOpen?: boolean; near?: boolean; onCancel?: () => void; editing?: GameComment; onSaved?: () => void; locale?: Locale }) {
  const t = copy[locale];
  const [open, setOpen] = useState(startOpen);
  const [skipped, setSkipped] = useState(false);
  const [done, setDone] = useState(false);
  const [name, setName] = useState(editing?.name ?? "");
  const [text, setText] = useState(editing?.text ?? "");
  const [avatar, setAvatar] = useState(typeof editing?.avatar === "number" ? editing.avatar : 0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  useEffect(() => {
    setName((current) => current || readCommentName());
    let live = true;
    const check = () => hasCommented(slug).then((c) => live && setDone(c));
    if (!editing && near) check();
    // After the visitor deletes their comment the form is available again.
    window.addEventListener("orpita:comment-posted", check);
    return () => {
      live = false;
      window.removeEventListener("orpita:comment-posted", check);
    };
  }, [slug, editing, near]);

  if (done) return <p className="gp-rate-thanks glass" role="status">{t.done}</p>;
  if (skipped) return null;
  if (!open) {
    return (
      <div className="gp-comment-ask glass">
        <p>{t.ask}</p>
        <div>
          <Button variant="primary" type="button" onClick={() => setOpen(true)}>
            {t.write}
          </Button>
          <Button variant="secondary" type="button" onClick={() => setSkipped(true)}>
            {t.noThanks}
          </Button>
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
          const value = { name: name.trim(), text: text.trim(), avatar };
          if (editing) await editComment(slug, editing.id, value);
          else await postComment(slug, value);
          rememberCommentName(name);
          if (editing) onSaved?.();
          else setDone(true);
        } catch {
          setErr(true);
          setBusy(false);
        }
      }}
    >
      <h3>{editing ? t.edit : t.leave}</h3>
      <div className="gp-avatar-pick" role="radiogroup" aria-label={t.avatar}>
        {Array.from({ length: AVATAR_COUNT }, (_, i) => (
          <button key={i} type="button" role="radio" aria-checked={avatar === i} aria-label={locale === "ar" ? AVATAR_NAMES_AR[i] : AVATAR_NAMES[i]} className={avatar === i ? "on" : undefined} onClick={() => setAvatar(i)}>
            <Avatar value={i} size={44} />
          </button>
        ))}
      </div>
      <label>
        <span>{t.name}</span>
        <input value={name} maxLength={COMMENT_NAME_MAX} onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      </label>
      <label>
        <span>{t.comment}</span>
        <textarea value={text} maxLength={COMMENT_TEXT_MAX} rows={4} onChange={(e) => setText(e.target.value)} />
        <small dir="ltr">
          {text.length} / {COMMENT_TEXT_MAX}
        </small>
      </label>
      <div className="gp-comment-actions">
        <Button variant="primary" type="submit" disabled={!ok}>
          {busy ? t.saving : editing ? t.save : t.post}
        </Button>
        <Button variant="secondary" type="button" onClick={() => (onCancel ? onCancel() : setSkipped(true))}>
          {t.cancel}
        </Button>
      </div>
      {err && <p className="gp-rate-err" role="alert">Could not save your comment. Please try again in a moment.</p>}
    </form>
  );
}
