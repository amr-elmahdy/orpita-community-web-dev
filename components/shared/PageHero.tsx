import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";

type Props = {
  locale: Locale;
  title: string;
  /** The intro paragraph and the stats row, which differ per page. */
  children?: ReactNode;
};

/** The heading block the six content pages share: glow, title, then the page's own lead. */
export default function PageHero({ title, children }: Props) {
  return (
    <header className="gm-hero">
      <span className="gm-hero-glow" aria-hidden="true" />
      <div className="gm-hero-body wrap">
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
