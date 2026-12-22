import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import WorkCycle from "../../shared/WorkCycle";
import ApplySteps from "./ApplySteps";
import Countdown from "./Countdown";
import Faq from "./Faq";
import HowWeWork from "../../shared/HowWeWork";
import RoleGroups from "./RoleGroups";
import Showcase from "./Showcase";
import SocialLinks from "../../shared/SocialLinks";
import { JOIN_SOCIALS, roleBlurbs } from "@/content/join";
import HeroWave from "../../home/HeroWave";

/** The old Orpita application form on Tally, still the live intake. */
const APPLY_URL = "https://tally.so/r/Ekd5V2";

const ALTERNATIVES: Record<Locale, { title: string; text: string }[]> = {
  en: [
    {
      title: "Join Orpita's entry in a season game jam",
      text: "When a jam comes, our people enter as a team and you can join one.",
    },
    {
      title: "Take part in the Orpita Game Jam",
      text: "Our own online jam. Anyone can enter.",
    },
  ],
  ar: [
    {
      title: "انضم لمشاركة Orpita في جام ألعاب السيزون",
      text: "لما ييجي جام، ناسنا بيدخلوا كفريق وإنت تقدر تنضم لواحد منهم.",
    },
    {
      title: "شارك في Orpita Game Jam",
      text: "الجام الأونلاين بتاعنا. أي حد يقدر يدخل.",
    },
  ],
};

/** Join page: the countdown and the two ways in, the steps, the roles, the season,
    the jams, the work the team made, the FAQ and the closing apply. */
export default function JoinPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.how;
  const c = messages.copy;
  return (
    <>
      <PageShell locale={locale} messages={messages} path="join/" mainClassName="cp jn">
        <header className="jn-hero">
          <span className="jn-hero-glow" aria-hidden="true" />
          <span className="jn-hero-blooms" aria-hidden="true" />
          <div className="jn-wave-stage" aria-hidden="true">
            <HeroWave className="jn-wave" />
          </div>
          <div className="jn-hero-body wrap">
            <div className="jn-hero-center">
              <div className="jn-pitch">
                <h1>{c.joinTitle}</h1>
                <p className="jn-lead">{c.joinLead}</p>
              </div>
              <div className="jn-count-card">
                <h2 className="section-title jn-count-title">{c.joinCountLead}</h2>
                <Countdown locale={locale} />
                <p className="jn-count-date">{c.joinCountDate}</p>
              </div>
              <div className="jn-hero-actions">
                <Button variant="primary" href={APPLY_URL} external>
                  {`${c.joinApplyNow} `}
                  <Arrow />
                </Button>
              </div>
            </div>
          </div>
        </header>

        <ApplySteps locale={locale} />

        <HowWeWork
          locale={locale}
          messages={messages}
          cycle={false}
          cta={false}
          grid={<RoleGroups locale={locale} labels={messages.how.roles} newTag={messages.how.newTag} blurbs={roleBlurbs[locale]} />}
        />

        <section className="season-cycle" id="how-season">
          <div className="wrap">
            <div className="work-heading how-heading">
              <h2 className="section-title">{c.joinHowSeason}</h2>
              <p>{t.text}</p>
            </div>
            <WorkCycle label={t.cycleLabel} phases={t.phases} />
          </div>
        </section>

        <section className="jn-sec jn-jams" id="jams" aria-labelledby="jn-jams-title">
          <div className="wrap">
            <h2 className="section-title jn-jams-title" id="jn-jams-title">
              {c.joinJamAlt}
            </h2>
            <p className="jn-sec-lead">{c.joinJamLead}</p>
            <ul className="jn-alt-grid">
              {ALTERNATIVES[locale].map((a) => (
                <li className="jn-alt-card" key={a.title}>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                  <span className="jn-soon">{c.joinPortalSoon}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Showcase locale={locale} messages={messages} />

        <section className="jn-sec jn-faq" id="faq" aria-labelledby="jn-faq-title">
          <div className="wrap">
            <h2 className="section-title" id="jn-faq-title">
              {c.joinFaq}
            </h2>
            <p className="jn-sec-lead">{c.joinFaqLead}</p>
            <Faq locale={locale} />
            <div className="jn-ask glass">
              <div className="jn-ask-text">
                <h3>{c.joinFaqAskTitle}</h3>
                <p>{c.joinFaqAskLead}</p>
              </div>
              <div className="jn-ask-actions">
                <Button variant="secondarySmall" href={JOIN_SOCIALS.discord} external>
                  {c.joinDiscord} <Arrow />
                </Button>
                <SocialLinks locale={locale} exclude={["Email", "Discord", "YouTube", "GitHub", "itch.io"]} />
              </div>
            </div>
          </div>
        </section>

        <section className="jn-sec jn-close" aria-labelledby="jn-close-title">
          <div className="wrap">
            <div className="jn-close-box">
              <h2 className="section-title" id="jn-close-title">
                {c.joinApplyTitle}
              </h2>
              <p className="jn-close-line">{c.joinApplyLead}</p>
              <div className="jn-close-row">
                <Button variant="primary" href={APPLY_URL} external>
                  {`${c.joinApplyCta} `}
                  <Arrow />
                </Button>
                <p className="jn-close-meta">{c.joinCountDate}</p>
              </div>
            </div>
          </div>
        </section>
      </PageShell>
    </>
  );
}
