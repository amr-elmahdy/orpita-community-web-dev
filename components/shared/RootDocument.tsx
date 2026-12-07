/**
 * The one HTML root. Every document the export writes - the locale pages and the standalone 404 -
 * renders through this component, so the <html> attributes and the body hooks are written once.
 * Next.js requires global-not-found to render a full document itself, so the markup has two call
 * sites but a single definition.
 */
import type { ReactNode } from "react";

export default function RootDocument({
  lang,
  dir,
  children,
}: {
  lang: string;
  dir?: "ltr" | "rtl";
  children: ReactNode;
}) {
  return (
    <html lang={lang} dir={dir}>
      <body id="top" data-ui="identity">
        {children}
      </body>
    </html>
  );
}
