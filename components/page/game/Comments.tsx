"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { commentsConfigured, loadComments, SOURCE_LABEL, voteComment, type GameComment } from "@/lib/comments";
import Avatar from "./Avatar";

const voted = (slug: string, id: string) => (typeof localStorage !== "undefined" ? localStorage.getItem(`orpita-cv:${slug}:${id}`) : null);

function Thumb({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={up ? undefined : { transform: "rotate(180deg)" }}>
      <path d="M2 21h4V9H2zM22 10a2 2 0 0 0-2-2h-6.3l.95-4.6.03-.3a1.5 1.5 0 0 0-.44-1.06L13.2 1 7.6 6.6A2 2 0 0 0 7 8v11a2 2 0 0 0 2 2h9a2 2 0 0 0 1.8-1.1l3-7c.1-.3.2-.6.2-.9z" />
    </svg>
  );
}

function Card({ c, slug }: { c: GameComment; slug: string }) {
  const [mine, setMine] = useState<string | null>(null);
  const [likes, setLikes] = useState(c.likes);
  const [dislikes, setDislikes] = useState(c.dislikes);
  useEffect(() => setMine(voted(slug, c.id)), [slug, c.id]);
  const vote = async (v: 1 | -1) => {
    if (mine) return;
    const key = v === 1 ? "up" : "down";
    setMine(key);
    try {
      await voteComment(slug, c.id, v);
      v === 1 ? setLikes((n) => n + 1) : setDislikes((n) => n + 1);
    } catch (e) {
      // Permission denied means this visitor already voted on it.
      if (!String((e as { code?: string })?.code ?? "").includes("permission")) {
        setMine(null);
        return;
      }
    }
    localStorage.setItem(`orpita-cv:${slug}:${c.id}`, key);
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
      <p className="gp-comment-text">{c.text}</p>
      <div className="gp-comment-votes">
        <button type="button" className={mine === "up" ? "on" : undefined} disabled={!!mine} onClick={() => vote(1)} aria-label="Like">
          <Thumb up /> <span dir="ltr">{likes}</span>
        </button>
        <button type="button" className={mine === "down" ? "on" : undefined} disabled={!!mine} onClick={() => vote(-1)} aria-label="Dislike">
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
