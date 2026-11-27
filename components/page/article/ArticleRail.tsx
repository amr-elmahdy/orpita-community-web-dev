"use client";

import { useEffect, useRef, useState } from "react";

type Fact = { label: string; value: string };
type Item = { id: string; text: string };

/**
 * Desktop rail beside the reading column: the article's section headings with scroll-spy, and the opening facts.
 * It is built from the rendered sections (.ar-sec-head with an id), so it needs no per-article setup.
 */
export default function ArticleRail({ facts }: { facts: Fact[] }) {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState("");
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const heads = [...document.querySelectorAll<HTMLElement>(".ar-body .ar-sec-head[id]")];
    setItems(heads.map((h) => ({ id: h.id, text: h.querySelector("h2")?.textContent ?? "" })));
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = rail.current;
      if (!r) return;
      // active section: the last heading that has passed the top offset
      let cur = heads[0]?.id ?? "";
      for (const h of heads) if (h.getBoundingClientRect().top <= 150) cur = h.id;
      setActive(cur);
      // show after the hero, hide near the end of the article, and step aside for wide blocks
      const hero = document.querySelector(".ar-hero")?.getBoundingClientRect();
      const body = document.querySelector(".ar-body")?.getBoundingClientRect();
      const box = r.getBoundingClientRect();
      let on = !!hero && !!body && hero.bottom < 90 && body.bottom > box.height + 140;
      if (on) {
        for (const w of document.querySelectorAll(".ar-body .ar-image, .ar-body .ar-photos, .ar-body .ar-facts, .ar-body .ar-people, .ar-body .ar-steps, .ar-body .ar-banner")) {
          const q = w.getBoundingClientRect();
          if (q.right > box.left - 12 && q.bottom > box.top - 12 && q.top < box.bottom + 12) {
            on = false;
            break;
          }
        }
      }
      r.classList.toggle("is-on", on);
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
    <aside className="ar-rail" ref={rail} aria-label="On this page">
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
      {facts.length > 0 && (
        <dl className="ar-rail-facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
