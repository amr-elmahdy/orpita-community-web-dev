"use client";

import { useEffect, useRef } from "react";
import type { Block, GameText } from "@/content/types";
import type { Messages } from "@/i18n";

/** Plain formatted text for the popup: headings, paragraphs, short bullet lists and keycaps. No boxes. */
function PopupBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === "text")
          return (
            <section key={i}>
              <h3>{b.heading}</h3>
              {b.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {b.list && (
                <ul>
                  {b.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        if (b.type === "cards")
          return (
            <section key={i}>
              <h3>{b.heading}</h3>
              <ul className="gp-how">
                {b.items.map((c) => (
                  <li key={c.title}>
                    <b>{c.title}.</b> {c.text}
                  </li>
                ))}
              </ul>
            </section>
          );
        if (b.type === "keys")
          return (
            <section key={i}>
              <h3>{b.heading}</h3>
              <ul className="gp-keys">
                {b.items.map((k) => (
                  <li key={k.key}>
                    <span dir="ltr">
                      {k.key.split(" / ").map((x) => (
                        <kbd key={x}>{x}</kbd>
                      ))}
                    </span>
                    {k.action}
                  </li>
                ))}
              </ul>
            </section>
          );
        return null;
      })}
    </>
  );
}

/**
 * Two-line summary and the Game info button. The button opens a dialog with the full description, controls,
 * publish date, last update and developers. It is a native <dialog>, so Escape, focus trapping and the
 * backdrop come from the browser. On phones it rises from the bottom as a sheet.
 */
export default function GameInfo({ title, text, messages }: { title: string; text: GameText; messages: Messages }) {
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
        {messages.pages.gameInfo}
      </button>
      <dialog
        className="gp-dialog glass"
        ref={dialog}
        aria-labelledby="gp-dialog-title"
        onClick={(e) => e.target === dialog.current && close()}
      >
        <div className="gp-dialog-head">
          <h2 id="gp-dialog-title">{title}</h2>
          <button className="gp-close" type="button" onClick={close} aria-label={messages.pages.close}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="gp-dialog-body">
          <PopupBlocks blocks={text.about} />
          <table className="gp-info">
            <tbody>
              <tr>
                <th scope="row">{messages.pages.published}</th>
                <td>{info.published}</td>
              </tr>
              {info.updated && (
                <tr>
                  <th scope="row">{messages.pages.updated}</th>
                  <td>{info.updated}</td>
                </tr>
              )}
              <tr>
                <th scope="row">{messages.pages.developers}</th>
                <td>{info.developers}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </dialog>
    </section>
  );
}
