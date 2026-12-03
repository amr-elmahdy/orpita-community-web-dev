/**
 * How to apply: one tall card per stage, side by side in a transparent track that scrolls
 * sideways on any screen. Each card carries the stage icon, its title, a short line about
 * what happens and the button for that stage.
 */
import { applySteps } from "@/data/apply-steps";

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
        <ul className="as-track">
          {applySteps.map((step, i) => (
            <li className="as-card" key={step.key}>
              <div className="as-head">
                <span className="as-ico" aria-hidden="true">
                  {step.icon}
                  <span className="as-step">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <h3>{step.title}</h3>
              </div>
              <div className="as-body">
                <p>{step.text}</p>
                {step.href && (
                  <a
                    className="as-btn"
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
        </ul>
      </div>
    </section>
  );
}
