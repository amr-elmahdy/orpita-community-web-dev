"use client";

import { useRef, type ReactNode } from "react";
import { DialogShell, useModalDialog } from "./ModalDialog";
import { useNearViewport } from "@/lib/near-viewport";
import Button from "./Button";
import type { Locale } from "@/i18n/config";

/**
 * The "rate it" / "comment on it" card that closes a game page and an article: the same glass card,
 * the same opener button and the same dialog shell, with the words and the form passed in. The form
 * gets the dialog's close function, because one of the two pages needs it for its cancel button.
 *
 * Both pages had written this out in full, and the only differences were the copy, the button label
 * and which form sits inside the dialog, so those are the props.
 */
export default function RateCtaCard({
  ariaLabel,
  title,
  line,
  cta,
  dialogTitle,
  dialogLabelledBy,
  locale = "en",
  children,
}: {
  ariaLabel: string;
  title: string;
  line: string;
  cta: ReactNode;
  dialogTitle: string;
  dialogLabelledBy: string;
  locale?: Locale;
  /** The form in the dialog. It gets the close function and whether the card is near the viewport. */
  children: (close: () => void, near: boolean) => ReactNode;
}) {
  const { dialog, opener, open, close } = useModalDialog();
  // The card is what the reader scrolls to, so it decides when the form inside may touch Firebase.
  const root = useRef<HTMLElement>(null);
  const near = useNearViewport(root);
  return (
    <section ref={root} className="wrap gp-ratecta" aria-label={ariaLabel}>
      <div className="gp-ratecta-card glass">
        <div>
          <h2>{title}</h2>
          <p>{line}</p>
        </div>
        <Button variant="primary" type="button" buttonRef={opener} onClick={open} ariaHaspopup="dialog">
          {cta}
        </Button>
      </div>
      <DialogShell dialog={dialog} labelledBy={dialogLabelledBy} title={dialogTitle} closeLabel={locale === "ar" ? "اقفل" : "Close"} className="gp-ratedialog" onClose={close}>
        {children(close, near)}
      </DialogShell>
    </section>
  );
}
