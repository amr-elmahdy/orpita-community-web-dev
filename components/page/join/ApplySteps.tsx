/** The five joining steps, divided by the site's own hairline rules. */
import { applySteps, type StepText } from "@/content/apply-steps";
import type { Locale } from "@/i18n/config";
import { stageIcons } from "./StageIcons";

/** Words with links in them, or plain words. */
function StepWords({ text }: { text: string | StepText[] }) {
  if (typeof text === "string") return <>{text}</>;
  return (
    <>
      {text.map((part, i) =>
        typeof part === "string" ? (
          part
        ) : (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer">
            {part.label}
          </a>
        ),
      )}
    </>
  );
}

const COPY: Record<Locale, { title: string; lead: string }> = {
  en: { title: "How to apply", lead: "Five steps from picking a committee to your first day on a game." },
  ar: { title: "تقدّم إزاي", lead: "خمس خطوات من اختيار اللجنة لحد أول يوم ليك في لعبة." },
};

export default function ApplySteps({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  return (
    <section className="jn-sec jn-apply" id="apply" aria-labelledby="jn-apply-title">
      <div className="wrap">
        <h2 className="section-title" id="jn-apply-title">
          {copy.title}
        </h2>
        <p className="jn-apply-lead">
          {copy.lead}
        </p>
        <ol className="as-track">
          {applySteps[locale].map((step) => (
            <li className="gm-card glass as-step" data-card="news" key={step.key}>
              <div className="as-title">
                <span className="as-icon role-icon">{stageIcons[step.key]}</span>
                <h3>{step.title}</h3>
              </div>
              <p className="gm-card-sum as-description">
                <StepWords text={step.text} />
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
