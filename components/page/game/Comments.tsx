"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { commentLifecycleEnabled, removeComment, commentsConfigured, loadComments, myCommentVote, SOURCE_LABEL, voteComment, type GameComment } from "@/lib/comments";
import Avatar from "./Avatar";
import Button from "../../shared/Button";
import CommentForm from "./CommentForm";
import { STAR_PATH } from "./star-path";
import type { Locale } from "@/i18n/config";

const copy = {
  en: {
    reactionError: "Could not save your reaction. Please try again.",
    yourComment: "Your comment",
    edited: " · edited",
    rated: (value: string) => `Rated ${value} out of 5`,
    deleteAsk: "Delete this comment? This can't be undone.",
    deleteError: "Could not delete your comment. Please try again.",
    deleteComment: "Delete comment",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    like: "Like",
    dislike: "Dislike",
    title: "Comments",
    prev: "Previous comments",
    next: "Next comments",
    empty: "No comments yet. Rate the game and be the first to leave one.",
    loading: "Loading comments",
    loadError: "Comments could not be loaded.",
    retry: "Try again",
    source: null as Record<string, string> | null,
  },
  ar: {
    reactionError: "معرفناش نحفظ تفاعلك. جرب تاني.",
    yourComment: "تعليقك",
    edited: " · اتعدل",
    rated: (value: string) => `التقييم ${value} من 5`,
    deleteAsk: "تمسح التعليق ده؟ مفيش رجوع بعد كده.",
    deleteError: "معرفناش نمسح تعليقك. جرب تاني.",
    deleteComment: "امسح التعليق",
    cancel: "خلاص",
    edit: "تعديل",
    delete: "مسح",
    like: "عجبني",
    dislike: "معجبنيش",
    title: "التعليقات",
    prev: "التعليقات اللي قبل",
    next: "التعليقات اللي بعد",
    empty: "لسه مفيش تعليقات. قيّم اللعبة وخليك أول واحد يعلق.",
    loading: "بنحمل التعليقات",
    loadError: "التعليقات معرفتش تتحمل.",
    retry: "جرب تاني",
    source: { web: "Orpita Community", itch_page: "صفحة اللعبة على itch.io", itch_jam: "صفحة الجام على itch.io" } as Record<string, string> | null,
  },
};

function Thumb({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={up ? undefined : { transform: "rotate(180deg)" }}>
      <path d="M2 21h4V9H2zM22 10a2 2 0 0 0-2-2h-6.3l.95-4.6.03-.3a1.5 1.5 0 0 0-.44-1.06L13.2 1 7.6 6.6A2 2 0 0 0 7 8v11a2 2 0 0 0 2 2h9a2 2 0 0 0 1.8-1.1l3-7c.1-.3.2-.6.2-.9z" />
    </svg>
  );
}

/** The team's replies under an imported comment. They sit inside the card's scroll area. */
function Thread({ thread }: { thread: NonNullable<GameComment["thread"]> }) {
  const replies = thread.filter((t) => t.team);
  if (!replies.length) return null;
  return (
    <div className="gp-thread">
      {replies.map((r, i) => (
        <div key={i} className="gp-thread-reply">
          <span className="gp-thread-who">
            <img src="/images/orpita.webp" width={18} height={18} alt="" />
            <span className="gp-rank">Orpita Community</span>
          </span>
          <p className="gp-thread-text">{r.text}</p>
        </div>
      ))}
    </div>
  );
}

function Card({ c, slug, locale = "en" }: { c: GameComment; slug: string; locale?: Locale }) {
  const t = copy[locale];
  const [mine, setMine] = useState<0 | 1 | -1>(0);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [likes, setLikes] = useState(c.likes);
  const [dislikes, setDislikes] = useState(c.dislikes);
  useEffect(() => { setLikes(c.likes); setDislikes(c.dislikes); }, [c.likes, c.dislikes]);
  // Saved reactions survive reload while the same anonymous account is recognized.
  // Read lazily, only for cards that come into view, to keep database reads low.
  const li = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const n = li.current;
    if (!n) return;
    let live = true;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        io.disconnect();
        myCommentVote(slug, c.id).then((v) => live && setMine(v));
      }
    });
    io.observe(n);
    return () => {
      live = false;
      io.disconnect();
    };
  }, [slug, c.id]);
  // Tap the same button again to undo; tap the other one to switch.
  const vote = async (v: 1 | -1) => {
    if (busy) return;
    const prev = mine;
    const next = prev === v ? 0 : v;
    setBusy(true);
    setError("");
    try {
      await voteComment(slug, c.id, prev, next);
      setMine(next);
      window.dispatchEvent(new CustomEvent("orpita:comment-posted"));
      if (prev === 1) setLikes((n) => n - 1);
      if (prev === -1) setDislikes((n) => n - 1);
      if (next === 1) setLikes((n) => n + 1);
      if (next === -1) setDislikes((n) => n + 1);
    } catch {
      setError(t.reactionError);
      myCommentVote(slug, c.id).then(setMine);
    }
    setBusy(false);
  };
  return (
    <li ref={li} className="gp-comment glass" tabIndex={0}>
      <div className="gp-comment-head">
        <Avatar value={c.avatar} size={48} seed={`${c.id}|${c.name}`} />
        <div className="gp-comment-who">
          <b>{c.name}</b>
          <small>{c.own ? t.yourComment : (t.source?.[c.source] ?? SOURCE_LABEL[c.source])}{c.edited ? t.edited : ""}</small>
        </div>
        {c.avg != null && (
          <span className="gp-comment-rate" dir="ltr" aria-label={t.rated(c.avg.toFixed(1))}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d={STAR_PATH} />
            </svg>
            {c.avg.toFixed(1)}
          </span>
        )}
      </div>
      <div className="gp-comment-scroll" tabIndex={0}>
        {editing ? <CommentForm slug={slug} editing={c} startOpen locale={locale} onCancel={() => setEditing(false)} onSaved={() => setEditing(false)} /> : <>

        <p className="gp-comment-text">{c.text}</p>
        {c.thread && <Thread thread={c.thread} />}
        </>}
      </div>
      {c.own && commentLifecycleEnabled && !editing && <div className="gp-comment-manage">
        {confirmDelete ? <>
          <span>{t.deleteAsk}</span>
          <button type="button" disabled={busy} onClick={async () => {
            setBusy(true); setError("");
            try { await removeComment(slug, c.id); } catch { setError(t.deleteError); }
            setBusy(false);
          }}>{t.deleteComment}</button>
          <button type="button" onClick={() => setConfirmDelete(false)}>{t.cancel}</button>
        </> : <>
          <button type="button" onClick={() => setEditing(true)}>{t.edit}</button>
          <button type="button" onClick={() => setConfirmDelete(true)}>{t.delete}</button>
        </>}
      </div>}
      {error && <p role="alert" className="gp-comment-error">{error}</p>}
      <div className="gp-comment-votes">
        <button type="button" className={mine === 1 ? "on" : undefined} aria-pressed={mine === 1} disabled={busy} onClick={() => vote(1)} aria-label={t.like}>
          <Thumb up /> <span dir="ltr">{likes}</span>
        </button>
        <button type="button" className={mine === -1 ? "on" : undefined} aria-pressed={mine === -1} disabled={busy} onClick={() => vote(-1)} aria-label={t.dislike}>
          <Thumb up={false} /> <span dir="ltr">{dislikes}</span>
        </button>
      </div>
    </li>
  );
}

/** Side-scrolling comments: the 3 most liked plus 2 random. Auto-advances until hovered or focused; never on touch devices. */
export default function Comments({
  slug,
  empty,
  loadingLabel,
  loadError,
  retry,
  locale = "en",
}: {
  slug: string;
  empty?: string;
  loadingLabel?: string;
  loadError?: string;
  retry?: string;
  locale?: Locale;
}) {
  const t = copy[locale];
  const emptyText = empty ?? t.empty;
  const loadingText = loadingLabel ?? t.loading;
  const loadErrorText = loadError ?? t.loadError;
  const retryText = retry ?? t.retry;
  const [items, setItems] = useState<GameComment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const paused = useRef(false);
  const load = useCallback(() => {
    /* A hung Firestore read must not leave skeletons forever: fail to the retry state. */
    const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 8000));
    Promise.race([loadComments(slug), timeout]).then(
      (cs) => {
        setItems(cs);
        setFailed(false);
      },
      // A failed reload keeps the comments already on screen; only a failed first load shows the error.
      () => setFailed(true),
    );
  }, [slug]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return load();
    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting) {
        load();
        io.disconnect();
      }
    }, { rootMargin: "300px" });
    io.observe(el);
    const again = () => load();
    window.addEventListener("orpita:comment-posted", again);
    return () => {
      io.disconnect();
      window.removeEventListener("orpita:comment-posted", again);
    };
  }, [load]);

  useEffect(() => {
    if (!items || items.length < 2) return;
    if (window.matchMedia("(hover: none)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const ul = track.current;
      if (!ul || paused.current) return;
      const step = (ul.firstElementChild as HTMLElement | null)?.getBoundingClientRect().width ?? 320;
      const rtl = getComputedStyle(ul).direction === "rtl";
      const pos = Math.abs(ul.scrollLeft);
      const end = pos + ul.clientWidth >= ul.scrollWidth - 4;
      const target = end ? 0 : pos + step + 16;
      ul.scrollTo({ left: rtl ? -target : target, behavior: "smooth" });
    }, 5000);
    return () => clearInterval(t);
  }, [items]);

  if (!commentsConfigured) return null;
  const scroll = (dir: number) => {
    const ul = track.current;
    if (!ul) return;
    const rtl = getComputedStyle(ul).direction === "rtl";
    ul.scrollBy({ left: (rtl ? -dir : dir) * (ul.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <section ref={root} className="wrap gp-comments" aria-label={t.title}>
      <div className="gp-comments-head">
        <h2>{t.title}</h2>
        {items && items.length > 1 && (
          <span className="gp-comments-arrows">
            <button type="button" onClick={() => scroll(-1)} aria-label={t.prev}>{locale === "ar" ? "›" : "‹"}</button>
            <button type="button" onClick={() => scroll(1)} aria-label={t.next}>{locale === "ar" ? "‹" : "›"}</button>
          </span>
        )}
      </div>
      {items === null && !failed && (
        <ul className="gp-comments-track" aria-busy="true" aria-label={loadingText}>
          {[0, 1, 2].map((i) => (
            <li key={i} className="gp-skel glass" aria-hidden="true">
              <span className="gp-skel-line" />
              <span className="gp-skel-line" />
              <span className="gp-skel-line short" />
            </li>
          ))}
        </ul>
      )}
      {items === null && failed && (
        <p className="gp-comments-empty glass" role="alert">
          {loadErrorText}{" "}
          <Button variant="secondarySmall" type="button" onClick={() => { setFailed(false); load(); }}>
            {retryText}
          </Button>
        </p>
      )}
      {items && items.length === 0 && (
        <p className="gp-comments-empty glass">{emptyText}</p>
      )}
      {items && items.length > 0 && (
        <ul
          ref={track}
          className="gp-comments-track"
          onPointerEnter={(e) => (paused.current = e.pointerType === "mouse")}
          onPointerLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = false)}
        >
          {items.map((c) => (
            <Card key={`${c.id}:${c.version ?? 0}`} c={c} slug={slug} locale={locale} />
          ))}
        </ul>
      )}
    </section>
  );
}
