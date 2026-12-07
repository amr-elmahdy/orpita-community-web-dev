import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import PageHero from "./PageHero";

/** One number in the header row. */
export type HeroStat = {
  /** What the number counts, e.g. "Games". */
  label: string;
  /** The number itself, already formatted. */
  value: ReactNode;
  /** Extra class for the value, when a page styles it differently (the news date). */
  valueClassName?: string;
};

type Props = {
  locale: Locale;
  /** The "back home" label the page already carries in its messages. */
  homeLabel: string;
  title: string;
  /** One line under the title saying what the page holds. */
  intro: ReactNode;
  stats: HeroStat[];
};

/** Header of the two overview pages (Games and News): the shared page hero, one intro line and the numbers row. */
export default function OverviewHero({ locale, homeLabel, title, intro, stats }: Props) {
  return (
    <PageHero locale={locale} homeLabel={homeLabel} title={title}>
      <p className="gm-intro">{intro}</p>
      <ul className="gm-hero-stats">
        {stats.map((stat) => (
          <li key={stat.label}>
            <span>{stat.label}</span>
            <b className={stat.valueClassName} dir="ltr">
              {stat.value}
            </b>
          </li>
        ))}
      </ul>
    </PageHero>
  );
}
