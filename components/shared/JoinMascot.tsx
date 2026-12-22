"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";

/**
 * The mascot in the Find your place card. It is the hero's own voxel character, spinning without
 * stopping, and each press pops the next line out of it; the press after the last line makes it
 * fade out for good. The scene lives in lib/mascot/createCardMascot.
 */
export default function JoinMascot({ messages, locale = "en" }: { messages: readonly { text: string; level: number }[]; locale?: Locale }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(-1);
  const [gone, setGone] = useState(false);
  const [removed, setRemoved] = useState(false);
  /* Each line carries its own intensity (0 calm pitch, 4 full rage), so the shake
     follows the script's mood instead of just counting presses. */
  const level = (index >= 0 ? messages[index]?.level : undefined) ?? 0;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || removed) return;
    let dispose: (() => void) | void;
    let cancelled = false;
    import("@/lib/mascot/createCardMascot")
      .then(({ createCardMascot }) => {
        if (!cancelled) dispose = createCardMascot(host);
      })
      .catch((error) => {
        if (process.env.NODE_ENV !== "production") console.warn("Card mascot unavailable", error);
      });
    return () => {
      cancelled = true;
      if (dispose) dispose();
    };
  }, [removed]);

  /* Once it has faded out the scene goes too, so nothing keeps rendering behind an invisible box. */
  useEffect(() => {
    if (!gone) return;
    const timer = window.setTimeout(() => setRemoved(true), 520);
    return () => window.clearTimeout(timer);
  }, [gone]);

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
    <div className={gone ? (removed ? "jm is-gone is-removed" : "jm is-gone") : "jm"}>
      {index >= 0 && !gone && (
        <p key={index} className={`jm-msg jm-lvl-${level}`} role="status">
          {messages[index]?.text}
        </p>
      )}
      <button
        type="button"
        className="jm-hit"
        onClick={press}
        disabled={gone}
        aria-label={locale === "ar" ? "دوس على الماسكوت اللي بيلف" : "Press the spinning mascot"}
      >
        {!removed && <div className="jm-figure" ref={hostRef} aria-hidden="true" />}
      </button>
    </div>
  );
}
