import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import Arrow from "./Arrow";

type Props = {
  locale: Locale;
  /** The "back home" label the page already carries in its messages. */
  homeLabel: string;
  title: string;
  /** The intro paragraph and the stats row, which differ per page. */
  children?: ReactNode;
};

/** The heading block the six content pages share: glow, back link, title, then the page's own lead. */
export default function PageHero({ locale, homeLabel, title, children }: Props) {
  return (
    <header className="gm-hero">
      <span className="gm-hero-glow" aria-hidden="true" />
      <div className="gm-hero-body wrap">
        <a className="ar-back" href={`/${locale}/`}>
          <Arrow /> {homeLabel}
        </a>
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
