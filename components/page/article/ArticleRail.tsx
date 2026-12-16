"use client";

import { useEffect, useState } from "react";

type Item = { id: string; text: string };

/**
 * The article's contents, in the left margin from the top of the page to the end. It is always
 * there: no fade, no collision check, nothing that appears or disappears while the reader scrolls.
 * Only the current section is marked, which the scroll listener below keeps up to date.
 */
export default function ArticleRail() {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const heads = [...document.querySelectorAll<HTMLElement>(".ar-body .ar-sec-head[id]")];
    setItems(heads.map((h) => ({ id: h.id, text: h.querySelector("h2")?.textContent ?? "" })));
    let frame = 0;
    const update = () => {
      frame = 0;
      let cur = heads[0]?.id ?? "";
      for (const h of heads) if (h.getBoundingClientRect().top <= 150) cur = h.id;
      setActive(cur);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <aside className="ar-rail" aria-label="On this page">
      {/* The aside stretches to the height of the body's grid row and this box does the sticking, so
          the contents stop where the article stops instead of riding the whole page. */}
      <div className="ar-rail-inner">
        <p className="ar-rail-title">On this page</p>
      <ol>
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={it.id === active ? "on" : undefined} aria-current={it.id === active ? "true" : undefined}>
              {it.text}
            </a>
          </li>
        ))}
        </ol>
      </div>
    </aside>
  );
}
