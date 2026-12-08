import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import WorkCycle from "../../shared/WorkCycle";
import WorkMascot from "../../shared/WorkMascot";
import ApplySteps from "./ApplySteps";
import CommitteeBoard from "./CommitteeBoard";
import Countdown from "./Countdown";
import Faq from "./Faq";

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

/** Join page: how to apply, the season cycle, the committees and the FAQ. */
export default function JoinPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.how;
  return (
    <>
      <PageShell locale={locale} messages={messages} path="join/" mainClassName="cp jn">
        <header className="jn-hero">
          <span className="jn-hero-glow" aria-hidden="true" />
          <div className="jn-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {messages.pages.home}
            </a>
            <h1>{messages.copy.joinTitle}</h1>
            <p className="jn-lead">{messages.copy.joinLead}</p>
            <div className="jn-hero-actions">
              <a className="btn" href={APPLY_URL} target="_blank" rel="noopener noreferrer">{`${messages.copy.joinCta} `}<Arrow />
              </a>
              <a className="btn s" href="#roles">{messages.copy.joinCommittees}</a>
            </div>
          </div>
        </header>

        <section className="jn-sec jn-count" id="season" aria-labelledby="jn-count-title">
          <div className="wrap">
            <div className="jn-count-card">
              <h2 className="section-title jn-count-title" id="jn-count-title">{messages.copy.joinCountLead}</h2>
              <Countdown />
              <p className="jn-count-date">{messages.copy.joinCountDate}</p>
            </div>
            <div className="jn-alt">
              <p className="jn-alt-head">{messages.copy.joinJamAlt}</p>
              <ul className="jn-alt-grid">
                {ALTERNATIVES.map((a) => (
                  <li className="jn-alt-card" key={a.title}>
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                    <span className="jn-soon">{messages.copy.joinPortalSoon}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="season-cycle" id="how-season">
          <div className="wrap">
            <div className="work-heading how-heading">
              <WorkMascot />
              <h2 className="section-title">{messages.copy.joinHowSeason}</h2>
              <p>{t.text}</p>
            </div>
            <WorkCycle label={t.cycleLabel} phases={t.phases} />
          </div>
        </section>

        <section className="jn-sec jn-roles" id="roles" aria-labelledby="jn-roles-title">
          <div className="wrap">
            <h2 className="section-title" id="jn-roles-title">{messages.copy.joinCommitteesTitle}</h2>
            <p className="jn-sec-lead">{messages.copy.joinCommitteesLead}</p>
            <CommitteeBoard />
          </div>
        </section>

        <ApplySteps />

        <section className="jn-sec jn-faq" id="faq" aria-labelledby="jn-faq-title">
          <div className="wrap">
            <h2 className="section-title" id="jn-faq-title">{messages.copy.joinFaq}</h2>
            <p className="jn-sec-lead">{messages.copy.joinFaqLead}</p>
            <Faq />
          </div>
        </section>

        <section className="jn-sec jn-close" aria-labelledby="jn-close-title">
          <div className="wrap">
            <div className="jn-close-box">
              <h2 className="section-title" id="jn-close-title">{messages.copy.joinApplyTitle}</h2>
              <p className="jn-close-line">{messages.copy.joinApplyLead}</p>
              <a className="btn" href={APPLY_URL} target="_blank" rel="noopener noreferrer">{`${messages.copy.joinApplyCta} `}<Arrow />
              </a>
            </div>
          </div>
        </section>
      </PageShell>
    </>
  );
}
