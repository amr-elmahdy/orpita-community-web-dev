import type { ReactNode } from "react";
import OverviewSection from "../../shared/OverviewSection";
import type { SeasonView } from "./SeasonTabs";

/**
 * One band of a season page: its heading with the count, then whatever the band lists.
 *
 * All six bands are the same shape (empty check, id, section, h2 with the count), so the shape is
 * written once here and each band supplies its name, title, count and children. The name is what
 * builds the id (`sn-<name>-<season>`) that the heading and the section point at.
 */
export default function SeasonBand({
  season,
  name,
  title,
  count,
  className,
  children,
}: {
  season: SeasonView;
  name: string;
  title: string;
  count: number;
  className?: string;
  children: ReactNode;
}) {
  if (count === 0) return null;
  const id = `sn-${name}-${season.number}`;
  return (
    <OverviewSection className={className ? `sn-band ${className}` : "sn-band"} labelledBy={id}>
      <h2 id={id}>
        {title}{" "}
        <span className="sn-count">{count}</span>
      </h2>
      {children}
    </OverviewSection>
  );
}
