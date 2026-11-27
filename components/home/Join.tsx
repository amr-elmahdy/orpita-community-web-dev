/** Closing section with the join call to action. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";
import Arrow from "../shared/Arrow";

export default function Join({ locale, m }: { locale: Locale; m: Messages }) {
  const t = m.join;
  return (
    <section className="cta closing-connect" id="join">
      <div className="closing-intro">
        <span className="mono">{t.eyebrow}</span>
        <h2 className="section-title">{t.title}</h2>
        <p>{t.text}</p>
      </div>
      <div className="closing-paths">
        <article className="closing-path">
          <span className="mono">{t.memberEyebrow}</span>
          <h3>{t.memberTitle}</h3>
          <p>{t.memberText}</p>
          <a className="btn" href={`${SITE.origin}/${locale}/about/join-us/`}>
            {t.memberCta}
            <Arrow />
          </a>
        </article>
        <article className="closing-path">
          <span className="mono">{t.businessEyebrow}</span>
          <h3>{t.businessTitle}</h3>
          <p>{t.businessText}</p>
          <a className="btn closing-business" href={`mailto:${SITE.email}`}>
            {t.businessCta}
            <Arrow />
          </a>
        </article>
      </div>
    </section>
  );
}
