/** The five joining steps, divided by the site's own hairline rules. */
import { applySteps, type StepText } from "@/content/apply-steps";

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

export default function ApplySteps() {
  return (
    <section className="jn-sec jn-apply" id="apply" aria-labelledby="jn-apply-title">
      <div className="wrap">
        <h2 className="section-title" id="jn-apply-title">
          How to apply
        </h2>
        <p className="jn-apply-lead">
          Five steps from picking a committee to your first day on a game.
        </p>
        <ol className="as-track">
          {applySteps.map((step, i) => (
            <li className="as-step" key={step.key}>
              <span className="as-index">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <div className="as-body">
                <p>
                  <StepWords text={step.text} />
                </p>
                {step.href && (
                  <a
                    className="btn sm s as-cta"
                    href={step.href}
                    {...(step.href.startsWith("#")
                      ? {}
                      : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {step.cta}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
