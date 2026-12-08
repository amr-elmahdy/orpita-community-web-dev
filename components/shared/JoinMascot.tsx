"use client";

import { useState } from "react";

/**
 * The tiny mascot in the Find your place card. It spins without stopping, and each press pops the
 * next line of copy out of it; the press after the last line makes it fade out for good.
 * Absolutely positioned by the stylesheet, so it never touches the card's own spacing.
 */
export default function JoinMascot({ messages }: { messages: readonly string[] }) {
  const [index, setIndex] = useState(-1);
  const [gone, setGone] = useState(false);
  /* Six lines a tier: the character gets louder and shakes harder the longer it cannot stop. */
  const tier = Math.min(3, Math.floor(Math.max(0, index) / 6) + 1);

  const press = () => {
    if (gone) return;
    const next = index + 1;
    if (next >= messages.length) {
      setGone(true);
      return;
    }
    setIndex(next);
  };

  return (
    <div className={gone ? "jm is-gone" : "jm"}>
      {index >= 0 && !gone && (
        <p className={`jm-msg jm-tier-${tier}`} role="status">
          {messages[index]}
        </p>
      )}
      <button
        type="button"
        className="jm-hit"
        onClick={press}
        disabled={gone}
        aria-label="Press the spinning mascot"
      >
        <svg className="jm-body" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <g fill="currentColor">
            <rect x="4" y="0" width="2" height="2" />
            <rect x="10" y="0" width="2" height="2" />
            <rect x="3" y="2" width="10" height="8" />
            <rect x="2" y="4" width="1" height="4" />
            <rect x="13" y="4" width="1" height="4" />
            <rect x="3" y="10" width="3" height="3" />
            <rect x="10" y="10" width="3" height="3" />
            <rect x="7" y="10" width="2" height="1.5" />
          </g>
          <g className="jm-eye">
            <rect x="5" y="4.5" width="1.7" height="1.7" />
            <rect x="9.3" y="4.5" width="1.7" height="1.7" />
          </g>
        </svg>
      </button>
    </div>
  );
}
