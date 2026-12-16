"use client";

import { useEffect, useRef } from "react";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import ExtArrow from "../../shared/ExtArrow";

type Props = {
  heading?: string;
  text?: string;
  label: string;
  href: string;
  external?: boolean;
  source?: { label: string; href: string };
  sourceWord: string;
};

/** End-of-article call to action: a wide glass banner over a purple glow. Driven by the article's cta block. */
export default function CtaBanner({ heading, text, label, href, external, source, sourceWord }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    el.classList.add("ar-rv");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="ar-banner" ref={ref}>
      {heading && <h2>{heading}</h2>}
      {text && <p className="ar-banner-text">{text}</p>}
      <Button variant="primary" href={href} external={external}>
        {label} {external ? <ExtArrow /> : <Arrow />}
      </Button>
      {source && (
        <p className="ar-source">
          {sourceWord}:{" "}
          <a href={source.href} target="_blank" rel="noopener noreferrer">
            {source.label}
          </a>
        </p>
      )}
    </section>
  );
}
