"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { commentsConfigured, loadComments, myCommentVote, SOURCE_LABEL, voteComment, type GameComment } from "@/lib/comments";
import Avatar from "./Avatar";

/** Text clamped to two lines. A Read more / Show less control appears only when the text is actually cut. */
function ReadMore({ text, className }: { text: string; className: string }) {
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const n = el.current;
    if (!n || open) return;
    const check = () => setCut(n.scrollHeight > n.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(n);
    return () => ro.disconnect();
  }, [text, open]);
  return (
    <>
      <p ref={el} className={`${className}${open ? " is-open" : ""}`}>
        {text}
      </p>
      {(cut || open) && (
        <button type="button" className="gp-readmore" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </>
  );
}

function Thumb({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={up ? undefined : { transform: "rotate(180deg)" }}>
      <path d="M2 21h4V9H2zM22 10a2 2 0 0 0-2-2h-6.3l.95-4.6.03-.3a1.5 1.5 0 0 0-.44-1.06L13.2 1 7.6 6.6A2 2 0 0 0 7 8v11a2 2 0 0 0 2 2h9a2 2 0 0 0 1.8-1.1l3-7c.1-.3.2-.6.2-.9z" />
    </svg>
  );
}

/** Team replies under an imported comment: the first team reply as a preview, the whole conversation on demand. */
function Thread({ thread }: { thread: NonNullable<GameComment["thread"]> }) {
  const [open, setOpen] = useState(false);
  const first = thread.find((t) => t.team) ?? thread[0];
  return (
    <div className="gp-thread">
      {!open && (
        <div className="gp-thread-line">
          <span className="gp-thread-who">
            <img src="/images/orpita.webp" width={18} height={18} alt="" />
            <span className="gp-rank">Orpita Community</span>
          </span>
          <ReadMore text={first.text} className="gp-thread-text" />
        </div>
      )}
      {open && (
        <ul className="gp-thread-list">
          {thread.map((t, i) => (
            <li key={i} className={t.team ? "is-team" : undefined}>
              <span className="gp-thread-who">
                {t.team ? <img src="/images/orpita.webp" width={18} height={18} alt="" /> : null}
                {t.team ? <span className="gp-rank">Orpita Community</span> : <b>{t.by}</b>}
              </span>
              <span className="gp-thread-text">{t.text}</span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="gp-thread-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? "Hide the conversation" : `Read the conversation (${thread.length})`}
      </button>
    </div>
  );
}

function Card({ c, slug }: { c: GameComment; slug: string }) {
  const [mine, setMine] = useState<0 | 1 | -1>(0);
  const [busy, setBusy] = useState(false);
  const [likes, setLikes] = useState(c.likes);
  const [dislikes, setDislikes] = useState(c.dislikes);
  // The visitor's own vote is read from the database, so it survives a reload or cleared storage.
  useEffect(() => {
    let live = true;
    myCommentVote(slug, c.id).then((v) => live && setMine(v));
    return () => {
      live = false;
    };
  }, [slug, c.id]);
  // Tap the same button again to undo; tap the other one to switch.
  const vote = async (v: 1 | -1) => {
    if (busy) return;
    const prev = mine;
    const next = prev === v ? 0 : v;
    setBusy(true);
    try {
      await voteComment(slug, c.id, prev, next);
      setMine(next);
      if (prev === 1) setLikes((n) => n - 1);
      if (prev === -1) setDislikes((n) => n - 1);
      if (next === 1) setLikes((n) => n + 1);
      if (next === -1) setDislikes((n) => n + 1);
    } catch {
      myCommentVote(slug, c.id).then(setMine);
    }
    setBusy(false);
  };
  return (
    <li className="gp-comment glass" tabIndex={0}>
      <div className="gp-comment-head">
        <Avatar value={c.avatar} size={48} />
        <div className="gp-comment-who">
          <b>{c.name}</b>
          <small>{SOURCE_LABEL[c.source]}</small>
        </div>
        {c.avg != null && (
          <span className="gp-comment-rate" dir="ltr" aria-label={`Rated ${c.avg.toFixed(1)} out of 5`}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M12.00,3.60 L14.70,9.18 L20.84,10.03 L16.37,14.32 L17.47,20.42 L12.00,17.50 L6.53,20.42 L7.63,14.32 L3.16,10.03 L9.30,9.18 Z" />
            </svg>
            {c.avg.toFixed(1)}
          </span>
        )}
      </div>
      <ReadMore text={c.text} className="gp-comment-text" />
      {c.thread && <Thread thread={c.thread} />}
      <div className="gp-comment-votes">
        <button type="button" className={mine === 1 ? "on" : undefined} aria-pressed={mine === 1} disabled={busy} onClick={() => vote(1)} aria-label="Like">
          <Thumb up /> <span dir="ltr">{likes}</span>
        </button>
        <button type="button" className={mine === -1 ? "on" : undefined} aria-pressed={mine === -1} disabled={busy} onClick={() => vote(-1)} aria-label="Dislike">
          <Thumb up={false} /> <span dir="ltr">{dislikes}</span>
        </button>
      </div>
    </li>
  );
}

/** Side-scrolling comments: the 3 most liked plus 2 random. Auto-advances until hovered or focused; never on touch devices. */
export default function Comments({ slug }: { slug: string }) {
  const [items, setItems] = useState<GameComment[] | null>(null);
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const paused = useRef(false);
  const load = useCallback(() => {
    loadComments(slug).then(setItems);
  }, [slug]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return load();
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (load(), io.disconnect()), { rootMargin: "300px" });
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
      const end = ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 4;
      ul.scrollTo({ left: end ? 0 : ul.scrollLeft + step + 16, behavior: "smooth" });
    }, 5000);
    return () => clearInterval(t);
  }, [items]);

  if (!commentsConfigured) return null;
  const scroll = (dir: number) => {
    const ul = track.current;
    if (ul) ul.scrollBy({ left: dir * (ul.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <section ref={root} className="wrap gp-comments" aria-label="Comments">
      <div className="gp-comments-head">
        <h2>Comments</h2>
        {items && items.length > 1 && (
          <span className="gp-comments-arrows">
            <button type="button" onClick={() => scroll(-1)} aria-label="Previous comments">‹</button>
            <button type="button" onClick={() => scroll(1)} aria-label="Next comments">›</button>
          </span>
        )}
      </div>
      {items && items.length === 0 && (
        <p className="gp-comments-empty glass">No comments yet. Rate the game and be the first to leave one.</p>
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
            <Card key={c.id} c={c} slug={slug} />
          ))}
        </ul>
      )}
    </section>
  );
}
