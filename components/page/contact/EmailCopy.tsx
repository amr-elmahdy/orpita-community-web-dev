"use client";

import { useState } from "react";

/** The one place the address is written out: a button that copies it. */
export default function EmailCopy({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="ct-mail"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
      type="button"
    >
      <span className="ct-mail-text">{email}</span>
      <span className="ct-mail-state" aria-live="polite">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}
