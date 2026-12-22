import type { ReactNode } from "react";

type Props = {
  /** Names the band for screen readers when it has no visible heading ("Featured games"). */
  label?: string;
  /** id of the heading inside the band, when it has one. */
  labelledBy?: string;
  /** Extra class, e.g. "gm-sec-feat". The base class `gm-sec` is always there. */
  className?: string;
  children: ReactNode;
};

/**
 * One band of an overview page: the section element, its accessible name and the page-width wrap.
 * The heading, if any, is the caller's child, because the news band puts its seasons note above it.
 */
export default function OverviewSection({ label, labelledBy, className, children }: Props) {
  return (
    <section className={className ? `gm-sec ${className}` : "gm-sec"} aria-label={label} aria-labelledby={labelledBy}>
      <div className="wrap">
        {label ? <h2 className="sr-only">{label}</h2> : null}
        {children}
      </div>
    </section>
  );
}
