"use client";

import { useEffect, useRef } from "react";
import Blocks from "../Blocks";
import type { GameText } from "@/content/types";
import type { Messages } from "@/i18n";

/**
 * Two-line summary and the Game info button. The button opens a dialog with the full description, controls,
 * publish date, last update and developers. It is a native <dialog>, so Escape, focus trapping and the
 * backdrop come from the browser. On phones it rises from the bottom as a sheet.
 */
export default function GameInfo({ title, text, m }: { title: string; text: GameText; m: Messages }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      document.documentElement.classList.remove("gp-locked");
      opener.current?.focus();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const open = () => {
    document.documentElement.classList.add("gp-locked");
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const { info } = text;

  return (
    <section className="gp-summary wrap">
      <p>{text.summary}</p>
      <button className="btn s sm" type="button" ref={opener} onClick={open} aria-haspopup="dialog">
        {m.pages.gameInfo}
      </button>
      <dialog
        className="gp-dialog glass"
        ref={dialog}
        aria-labelledby="gp-dialog-title"
        onClick={(e) => e.target === dialog.current && close()}
      >
        <div className="gp-dialog-head">
          <h2 id="gp-dialog-title">{title}</h2>
          <button className="gp-close" type="button" onClick={close} aria-label={m.pages.close}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="gp-dialog-body">
          <Blocks blocks={text.about} />
          <dl className="gp-info">
            <div>
              <dt>{m.pages.published}</dt>
              <dd>{info.published}</dd>
            </div>
            {info.updated && (
              <div>
                <dt>{m.pages.updated}</dt>
                <dd>{info.updated}</dd>
              </div>
            )}
            <div>
              <dt>{m.pages.developers}</dt>
              <dd>{info.developers}</dd>
            </div>
          </dl>
        </div>
      </dialog>
    </section>
  );
}
