"use client";

import type { Block, GameText } from "@/content/types";
import type { Messages } from "@/i18n";
import { DialogShell, useModalDialog } from "../../shared/ModalDialog";
import Button from "../../shared/Button";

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
  const { dialog, opener, open, close } = useModalDialog();
  const { info } = text;

  return (
    <section className="gp-summary wrap">
      <p>{text.summary}</p>
      <Button variant="secondarySmall" type="button" buttonRef={opener} onClick={open} ariaHaspopup="dialog">
        {messages.pages.gameInfo}
      </Button>
      <DialogShell dialog={dialog} labelledBy="gp-dialog-title" title={title} closeLabel={messages.pages.close} onClose={close}>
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
      </DialogShell>
    </section>
  );
}
