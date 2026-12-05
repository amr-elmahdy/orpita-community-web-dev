import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import WorkCycle from "../../home/WorkCycle";
import WorkMascot from "../../home/WorkMascot";
import Nav from "@/components/shared/Nav";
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
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <Nav messages={messages} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} />
      <main id="main-content" className="cp jn" lang="en" dir="ltr">
        <header className="jn-hero">
          <span className="jn-hero-glow" aria-hidden="true" />
          <div className="jn-hero-body wrap">
            <h1>Join the Orpita team</h1>
            <p className="jn-lead">
              A community of game makers who build and ship together. Applications for Season
              3 are open now.
            </p>
            <div className="jn-hero-actions">
              <a className="btn" href={APPLY_URL} target="_blank" rel="noopener noreferrer">
                Join the team <Arrow />
              </a>
              <a className="btn s" href="#roles">
                See the committees
              </a>
            </div>
          </div>
        </header>

        <section className="jn-sec jn-count" id="season" aria-labelledby="jn-count-title">
          <div className="wrap">
            <div className="jn-count-card">
              <h2 className="section-title jn-count-title" id="jn-count-title">
                Season 3 starts in
              </h2>
              <Countdown />
              <p className="jn-count-date">15 January 2027 · Cairo time</p>
            </div>
            <div className="jn-alt">
              <p className="jn-alt-head">Want to join a jam instead?</p>
              <ul className="jn-alt-grid">
                {ALTERNATIVES.map((a) => (
                  <li className="jn-alt-card" key={a.title}>
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                    <span className="jn-soon">Portal opens soon</span>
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
              <h2 className="section-title">How the season works</h2>
              <p>{t.text}</p>
            </div>
            <WorkCycle label={t.cycleLabel} phases={t.phases} />
          </div>
        </section>

        <section className="jn-sec jn-roles" id="roles" aria-labelledby="jn-roles-title">
          <div className="wrap">
            <h2 className="section-title" id="jn-roles-title">
              Find your committee
            </h2>
            <p className="jn-sec-lead">
              Eight committees, each with its own work. Pick the one that fits what you
              already do.
            </p>
            <CommitteeBoard />
          </div>
        </section>

        <ApplySteps />

        <section className="jn-sec jn-faq" id="faq" aria-labelledby="jn-faq-title">
          <div className="wrap">
            <h2 className="section-title" id="jn-faq-title">
              FAQ
            </h2>
            <p className="jn-sec-lead">
              The questions people ask us most before they apply.
            </p>
            <Faq />
          </div>
        </section>

        <section className="jn-sec jn-close" aria-labelledby="jn-close-title">
          <div className="wrap">
            <div className="jn-close-box">
              <h2 className="section-title" id="jn-close-title">
                Ready to apply?
              </h2>
              <p className="jn-close-line">
                The form asks about your track, your work, and the part of the team you want
                to join.
              </p>
              <a className="btn" href={APPLY_URL} target="_blank" rel="noopener noreferrer">
                Open the form <Arrow />
              </a>
            </div>
          </div>
        </section>

      </main>
      <Footer messages={messages} />
    </>
  );
}
