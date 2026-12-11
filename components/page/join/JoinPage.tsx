import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import WorkCycle from "../../shared/WorkCycle";
import ApplySteps from "./ApplySteps";
import Countdown from "./Countdown";
import Faq from "./Faq";
import HowWeWork from "../../shared/HowWeWork";
import RoleGroups from "./RoleGroups";
import Showcase from "./Showcase";
import SocialLinks from "../../shared/SocialLinks";
import { JOIN_SOCIALS, roleBlurbs } from "@/content/join";
import HeroWash from "../../shared/HeroWash";
import HeroWave from "../../home/HeroWave";

/** The old Orpita application form on Tally, still the live intake. */
const APPLY_URL = "https://tally.so/r/Ekd5V2";

const ALTERNATIVES = [
  {
    title: "Join Orpita's entry in a season game jam",
    text: "When a jam comes, our people enter as a team and you can join one.",
  },
  {
    title: "Take part in the Orpita Game Jam",
    text: "Our own online jam. Anyone can enter.",
  },
];

/** Join page: the countdown and the two ways in, the steps, the roles, the season,
    the jams, the work the team made, the FAQ and the closing apply. */
export default function JoinPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.how;
  const c = messages.copy;
  return (
    <>
      <PageShell locale={locale} messages={messages} path="join/" mainClassName="cp jn">
        <header className="jn-hero">
          <HeroWash />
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
                <Countdown />
                <p className="jn-count-date">{c.joinCountDate}</p>
              </div>
              <div className="jn-hero-actions">
                <a className="btn" href={APPLY_URL} target="_blank" rel="noopener noreferrer">
                  {`${c.joinApplyNow} `}
                  <Arrow />
                </a>
              </div>
            </div>
          </div>
        </header>

        <ApplySteps />

        <HowWeWork
          locale={locale}
          messages={messages}
          cycle={false}
          cta={false}
          grid={<RoleGroups labels={messages.how.roles} newTag={messages.how.newTag} blurbs={roleBlurbs} />}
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
              {ALTERNATIVES.map((a) => (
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
            <Faq />
            <div className="jn-ask glass">
              <div className="jn-ask-text">
                <h3>{c.joinFaqAskTitle}</h3>
                <p>{c.joinFaqAskLead}</p>
              </div>
              <div className="jn-ask-actions">
                <a className="btn s sm" href={JOIN_SOCIALS.discord} target="_blank" rel="noopener noreferrer">
                  {c.joinDiscord} <Arrow />
                </a>
                <SocialLinks exclude={["Email", "Discord", "YouTube", "GitHub", "itch.io"]} />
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
                <a className="btn" href={APPLY_URL} target="_blank" rel="noopener noreferrer">
                  {`${c.joinApplyCta} `}
                  <Arrow />
                </a>
                <p className="jn-close-meta">{c.joinCountDate}</p>
              </div>
            </div>
          </div>
        </section>
      </PageShell>
    </>
  );
}
