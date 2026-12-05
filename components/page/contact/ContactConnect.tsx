import type { Locale } from "@/i18n/config";
import { SITE } from "@/lib/site";
import Arrow from "../../shared/Arrow";
import EmailCopy from "./EmailCopy";
import { SOCIAL_LINKS } from "./socials";

/**
 * The contact page's closing block: the address and the social links in one panel,
 * built in the home page's closing language (inset glass, one intro, one action)
 * but shaped for this page. `data-variant` switches the two layouts we are choosing
 * between; "one-door" is the one the page ships with.
 */
export default function ContactConnect({ locale }: { locale: Locale }) {
  return (
    <section className="ct-connect" data-variant="one-door" aria-labelledby="ct-connect-title">
      <div className="ct-connect-grid">
        <div className="ct-connect-intro">
          <span className="ct-mono">Say hello</span>
          <h2 id="ct-connect-title">One address, one team</h2>
          <p>
            Joining, partnerships, sponsorships or press: write once and the right person
            answers. Everything else we post lives on the links here.
          </p>
        </div>
        <div className="ct-connect-mail">
          <span className="ct-mono">Email</span>
          <EmailCopy email={SITE.email} />
        </div>
        <div className="ct-connect-links">
          <span className="ct-mono">Elsewhere</span>
          <ul className="ct-connect-list">
            {SOCIAL_LINKS.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  <span className="ct-connect-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d={s.icon} />
                    </svg>
                  </span>
                  {s.name}
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="ct-connect-foot">
        <a href={`/${locale}/join/`}>Joining the team has its own page</a>
      </p>
    </section>
  );
}
