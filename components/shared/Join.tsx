/** Closing section with the join call to action. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";
import { roles } from "./roles";
import Arrow from "./Arrow";

export default function Join({
  locale,
  messages,
  memberHref,
  memberCta,
  memberOnly,
}: {
  locale: Locale;
  messages: Messages;
  /** Where the member button goes. Defaults to the join page; the join page itself sends it to the form. */
  memberHref?: string;
  /** Label for the member button. */
  memberCta?: string;
  /** Leave out the business route, for pages whose only job is applications. */
  memberOnly?: boolean;
}) {
  const t = messages.join;
  /* The role icons and names, in one rail above the member button. */
  const roleLabels = messages.how.roles;
  return (
    <section className="cta closing-connect" id="join">
      <div className="closing-intro">
        <h2 className="section-title">{t.title}</h2>
        <p>{t.text}</p>
      </div>
      <div className="closing-paths">
        <article className="closing-path">
          <h3>{t.memberTitle}</h3>
          <p>{t.memberText}</p>
          <div className="orp-roles" aria-hidden="true">
            {roles.map((role, i) => {
              const label = roleLabels[i] ?? `role-${i + 1}`
              return (
                <span className="orp-role" key={label}>
                  {role.icon}
                  <b>{label.replace(/\s*\(.*\)\s*$/, "")}</b>
                </span>
              )
            })}
          </div>
          <a className="btn" href={memberHref ?? `/${locale}/join/`}>
            {memberCta ?? t.memberCta}
            <Arrow />
          </a>
        </article>
        {!memberOnly && (
        <article className="closing-path">
          <h3>{t.businessTitle}</h3>
          <p>{t.businessText}</p>
          <a className="btn s sm" href={`mailto:${SITE.email}`}>
            {t.businessCta}
            <Arrow />
          </a>
        </article>
        )}
        {!memberOnly && (
        <article className="closing-path">
          <h3>{t.contactTitle}</h3>
          <p>{t.contactText}</p>
          <a className="btn s sm" href={`/${locale}/contact/`}>
            {t.contactCta}
            <Arrow />
          </a>
        </article>
        )}
      </div>
    </section>
  );
}
