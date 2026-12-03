import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import ApplySteps from "../join/ApplySteps";
import CommitteeBoard from "../join/CommitteeBoard";
import Countdown from "../join/Countdown";
import Faq from "../join/Faq";
import WorkCycle from "../../home/WorkCycle";
import WorkMascot from "../../home/WorkMascot";
import { applySteps } from "@/data/apply-steps";
import { committees } from "@/data/join";
import { roles } from "@/data/roles";

/** One labelled block in the gallery: the component's name, then the live thing itself. */
function Spec({ name, note, children }: { name: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="cg-spec">
      <header className="cg-head">
        <code className="cg-name">{name}</code>
        {note && <p className="cg-note">{note}</p>}
      </header>
      <div className="cg-body">{children}</div>
    </section>
  );
}

const COLOURS = [
  ["--v1", "v1"],
  ["--v2", "v2"],
  ["--v3", "v3"],
  ["--v4", "v4"],
  ["--v5", "v5"],
  ["--bg", "bg"],
  ["--ink", "ink"],
  ["--mute", "mute"],
];

/** Component gallery: every building block the site uses so far, with its name and states. */
export default function ComponentsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.how;
  return (
    <>
      <SubNav locale={locale} messages={messages} path="components/" noLang />
      <main id="main-content" className="cp cg" lang="en" dir="ltr">
        <header className="cg-hero wrap">
          <h1>Component gallery</h1>
          <p className="jn-lead">
            Every building block on the site so far, with the name to use when asking for a
            change. Hidden page: not in the menu, the footer or the sitemap.
          </p>
        </header>

        <div className="wrap">
          <Spec name=".btn" note="The site button. Variants: .btn (primary), .btn.s (secondary), .btn.sm (small), with or without the arrow icon.">
            <div className="cg-row">
              <a className="btn" href="#top">
                Primary <Arrow />
              </a>
              <a className="btn s" href="#top">
                Secondary
              </a>
              <a className="btn sm" href="#top">
                Small <Arrow />
              </a>
              <span className="btn" aria-disabled="true" role="link">
                Disabled
              </span>
            </div>
          </Spec>

          <Spec name="h1 / h2.section-title / h3 / lead / body" note="The type scale the pages use. Sora for display, the body face for copy.">
            <h1 className="cg-t">Join the Orpita team</h1>
            <h2 className="section-title">How the season works</h2>
            <h3 className="cg-h3">Grow in your track</h3>
            <p className="jn-lead">Lead paragraph: the line under a page title.</p>
            <p className="cg-p">
              Body paragraph: what most copy on the site is set in, at the same size the cards
              and the FAQ answers use.
            </p>
            <p className="cg-mono">Small label · uppercase mono · 11px</p>
          </Spec>

          <Spec name="Colour tokens" note="The palette variables every page reads from.">
            <ul className="cg-swatches">
              {COLOURS.map(([token, label]) => (
                <li key={token}>
                  <span className="cg-swatch" style={{ background: `var(${token})` }} />
                  <code>{label}</code>
                </li>
              ))}
            </ul>
          </Spec>

          <Spec name=".jn-soon badge" note="Status chip under a card, e.g. the jam cards.">
            <div className="cg-row">
              <span className="jn-soon">Portal opens soon</span>
              <span className="jn-soon">Open now</span>
            </div>
          </Spec>

          <Spec name=".jn-alt-card" note="Small card with a title, a line and a status chip.">
            <ul className="jn-alt-grid">
              <li className="jn-alt-card">
                <h3>Take part in the Orpita Game Jam</h3>
                <p>Our own online jam. Anyone can enter.</p>
                <span className="jn-soon">Portal opens soon</span>
              </li>
            </ul>
          </Spec>

          <Spec name="Countdown (components/page/join/Countdown.tsx)" note="Live timer to the season start.">
            <div className="jn-count-card">
              <Countdown />
              <p className="jn-count-date">15 January 2027 · Cairo time</p>
            </div>
          </Spec>

          <Spec name="Committees (components/page/join/CommitteeBoard.tsx)" note="Icon tabs over one panel. States: tab selected, tab idle, panel content, requirement card.">
            <CommitteeBoard />
          </Spec>

          <Spec name="FAQ accordion (components/page/join/Faq.tsx)" note="States: open row and closed row, one open at a time.">
            <Faq />
          </Spec>

          <Spec name="Icons (Lucide, inline)" note="The stroke icons the apply cards and the committees use.">
            <ul className="cg-icons">
              {applySteps.map((s) => (
                <li key={s.key}>
                  <span className="as-ico" aria-hidden="true">
                    {s.icon}
                  </span>
                  <code>{s.title}</code>
                </li>
              ))}
              {roles.map((r, i) => (
                <li key={i}>
                  <span className="as-ico" aria-hidden="true">
                    {r.icon}
                  </span>
                  <code>{committees[i]?.label ?? "role"}</code>
                </li>
              ))}
            </ul>
          </Spec>
        </div>

        <Spec name="Apply cards (components/page/join/ApplySteps.tsx)" note="The whole How-to-apply section: five cards, sideways track, arrows on desktop, buttons pinned to the bottom.">
          <ApplySteps />
        </Spec>

        <Spec name="Season panel (components/home/WorkCycle.tsx)" note="Phase tabs over the outline panel, with the mascot.">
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
        </Spec>
      </main>
      <Footer messages={messages} />
    </>
  );
}
