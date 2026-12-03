"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

/**
 * Shared modal pattern (game info, rate & comment): a native <dialog> with scroll lock,
 * backdrop click to close, and focus returned to the opener. Escape, focus trapping and
 * the backdrop come from the browser. On phones it rises from the bottom as a sheet.
 */
export function useModalDialog() {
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
  return { dialog, opener, open, close };
}

/** The dialog chrome shared by every modal: header with title and close button, then the body. */
export function DialogShell({ dialog, labelledBy, title, closeLabel, className = "", onClose, children }: { dialog: RefObject<HTMLDialogElement | null>; labelledBy: string; title: string; closeLabel: string; className?: string; onClose: () => void; children: ReactNode }) {
  return (
    <dialog className={`gp-dialog${className ? ` ${className}` : ""} glass`} ref={dialog} aria-labelledby={labelledBy} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="gp-dialog-head">
        <h2 id={labelledBy}>{title}</h2>
        <button className="gp-close" type="button" onClick={onClose} aria-label={closeLabel}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="gp-dialog-body">{children}</div>
    </dialog>
  );
}
