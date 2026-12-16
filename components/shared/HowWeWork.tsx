/** How we work section: the work-cycle intro and its phases. */
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "./Arrow";
import Button from "./Button";
import RolesGrid from "./RolesGrid";
import WorkCycle from "./WorkCycle";
import WorkMascot from "./WorkMascot";

export default function HowWeWork({
  locale,
  messages,
  cycle = true,
  grid,
  cta = true,
}: {
  locale: Locale;
  messages: Messages;
  /** Show the season cycle. The About page only shows the "Who can join?" block. */
  cycle?: boolean;
  /** Replaces the plain role grid with the page's own version of it. */
  grid?: ReactNode;
  /** The button under the roles that sends people to the Join page. Off on the Join page itself. */
  cta?: boolean;
}) {
  const t = messages.how;
  return (
    <>
      {cycle && (
        <section className="season-cycle" id="how">
          <div className="wrap">
            <div className="work-heading how-heading">
              <WorkMascot />
              <h2 className="section-title">{t.title}</h2>
              <p>{t.text}</p>
            </div>
            <WorkCycle label={t.cycleLabel} phases={t.phases} />
          </div>
        </section>
      )}
      <div className="join-roles" id="who-can-join">
        <div className="wrap">
          <div className="roles-heading">
            <h3 className="section-title">{t.whoTitle}</h3>
            <p>{t.whoText}</p>
          </div>
          {grid ?? <RolesGrid labels={t.roles} newTag={t.newTag} />}
          {cta && (
            <div className="section-action">
              <Button variant="sectionPrimary" href={`/${locale}/join/`}>
                {t.seeAll} <Arrow />
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
