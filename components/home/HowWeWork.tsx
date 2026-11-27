/** How we work section: the work-cycle intro and its phases. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";
import Arrow from "../shared/Arrow";
import RolesGrid from "./RolesGrid";
import WorkCycle from "./WorkCycle";
import WorkMascot from "./WorkMascot";
import WhenCanIJoin from "../shared/WhenCanIJoin";

export default function HowWeWork({ locale, m }: { locale: Locale; m: Messages }) {
  const t = m.how;
  return (
    <section className="season-cycle" id="how">
      <div className="wrap">
        <div className="work-heading how-heading">
          <WorkMascot />
          <h2 className="section-title">{t.title}</h2>
          <p>{t.text}</p>
        </div>
        <WorkCycle label={t.cycleLabel} phases={t.phases} />
      </div>
      <div className="join-roles" id="who-can-join">
        <div className="wrap">
          <div className="roles-heading">
            <h3 className="section-title">{t.whoTitle}</h3>
            <p>{t.whoText}</p>
          </div>
          <RolesGrid labels={t.roles} newTag={t.newTag} />
          <WhenCanIJoin m={m} />
          <div className="section-action">
            <a
              className="btn section-primary"
              href={`${SITE.origin}/${locale}/about/join-us/#open-position`}
            >
              {t.seeAll} <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
