import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import WorkCycle from "../../home/WorkCycle";
import WorkMascot from "../../home/WorkMascot";
import SubNav from "../SubNav";
import Committees from "./Committees";
import Countdown from "./Countdown";
import Faq from "./Faq";

const STEPS = [
  {
    title: "Apply",
    body: "A short application: who you are, the committee you want, and what you have made or tried so far. A few minutes, on a phone.",
    why: "It is how we know which committee should look at you, and what to ask you about.",
  },
  {
    title: "We read it",
    body: "A lead from your committee reads every application. You hear back from us either way.",
    why: "Nobody gets filtered out by a form alone.",
  },
  {
    title: "A short conversation",
    body: "Around 15-20 minutes with the committee lead: what you want to do, what you have tried, and what the season asks of you.",
    why: "It is a two-way check, not an exam.",
  },
  {
    title: "Start the season",
    body: "You join your committee, get the season plan, and start with the first training sessions.",
    why: "You begin with your track from day one instead of finding your way alone.",
  },
];

const ALTERNATIVES = [
  {
    tag: "Season game jam",
    title: "Join Orpita\u2019s entry in a season game jam",
    text: "Orpita enters game jams as a team. When a jam comes, our people plan their entries together, and you can join a team that is entering.",
  },
  {
    tag: "Orpita game jam",
    title: "Take part in the Orpita Game Jam",
    text: "An online game jam organised by Orpita. Anyone can enter and take part.",
  },
];

/** Join page: season countdown, how the season works, committees, the four steps and the FAQ. */
export default function JoinPage({ locale, m }: { locale: Locale; m: Messages }) {
  const t = m.how;
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="join/" />
      <main id="main-content" className="cp gm jn" lang="en" dir="ltr">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {m.pages.home}
            </a>
            <span className="mono">Season 3 · Applications open</span>
            <h1>Join Orpita Team</h1>
            <p className="jn-lead">
              Thinking about joining the Orpita team? Don’t worry, everything you need to know is
              right here.
            </p>
          </div>
        </header>

        <section className="jn-sec jn-count" id="season" aria-labelledby="jn-count-title">
          <div className="wrap">
            <div className="jn-count-card">
              <h2 className="jn-count-title" id="jn-count-title">
                Season 3 starts in
              </h2>
              <Countdown />
              <p className="jn-count-date">Season start: 15 January 2027 · Cairo time</p>
              <p className="jn-note">
                Even if you miss the season start, you can apply at any time. That keeps your place
                in line to be one of the first people we bring in for the next season.
              </p>
            </div>
            <div className="jn-alt">
              <p className="jn-alt-head">Not joining this season? You can still take part:</p>
              <ul className="jn-alt-grid">
                {ALTERNATIVES.map((a) => (
                  <li className="jn-alt-card" key={a.tag}>
                    <span className="mono">{a.tag}</span>
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                    <span className="jn-soon">Portal opens soon</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="season-cycle" id="how">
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
            <div className="jn-head">
              <span className="mono">The team</span>
              <h2 className="section-title" id="jn-roles-title">
                Find your committee
              </h2>
              <p>
                Eight committees run the seasons. Pick the one that fits what you like doing, not
                what you have a certificate for.
              </p>
            </div>
            <Committees />
          </div>
        </section>

        <section className="jn-sec jn-steps" id="steps" aria-labelledby="jn-steps-title">
          <div className="wrap">
            <div className="jn-head">
              <span className="mono">How to join</span>
              <h2 className="section-title" id="jn-steps-title">
                From application to your first session
              </h2>
              <p>Four steps. The whole thing is built to be short and human.</p>
            </div>
          </div>
          <ol className="jn-steps-track">
            {STEPS.map((s, i) => (
              <li className="jn-step" key={s.title}>
                <div className="jn-step-top">
                  <span className="num">Step {String(i + 1).padStart(2, "0")}</span>
                  <h3>{s.title}</h3>
                </div>
                <div className="jn-step-body">
                  <p>{s.body}</p>
                  <p className="jn-why">
                    <b>Why it matters:</b> {s.why}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="wrap">
            <div className="jn-apply">
              <a className="btn" href="#apply-form">
                Join us now <Arrow />
              </a>
              <small>Applications stay open all year, before and after the season starts.</small>
            </div>
            <div className="jn-apply-card" id="apply-form">
              <span className="mono">Application form</span>
              <p>
                The form is not live yet. It opens here before Season 3 starts, and nothing is
                collected on this preview.
              </p>
            </div>
          </div>
        </section>

        <section className="jn-sec jn-faq" id="faq" aria-labelledby="jn-faq-title">
          <div className="wrap">
            <div className="jn-head">
              <span className="mono">Questions</span>
              <h2 className="section-title" id="jn-faq-title">
                FAQ
              </h2>
              <p>The things people ask us before they apply.</p>
            </div>
            <Faq />
          </div>
        </section>
      </main>
      <Footer m={m} />
    </>
  );
}
