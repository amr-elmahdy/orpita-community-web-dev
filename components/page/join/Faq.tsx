"use client";

import { useState } from "react";
import { faqs } from "@/content/join";
import type { Locale } from "@/i18n/config";

/** FAQ accordion: one answer open at a time, opening and closing with motion. */
export default function Faq({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="jn-faq-list">
      {faqs[locale].map((item, i) => {
        const isOpen = open === i;
        return (
          <div className={`jn-faq-item${isOpen ? " open" : ""}`} key={item.q}>
            <button
              type="button"
              className="jn-faq-q"
              aria-expanded={isOpen}
              aria-controls={`jn-faq-a-${i}`}
              onClick={() => setOpen(isOpen ? -1 : i)}
            >
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <span className="q">{item.q}</span>
              <span className="chev" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
            <div className="jn-faq-a" id={`jn-faq-a-${i}`} data-open={isOpen} aria-hidden={!isOpen}>
              <div className="jn-faq-a-inner">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

