/** Closing section with the join call to action. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { roles } from "./roles";
import Arrow from "./Arrow";
import Button from "./Button";
import JoinMascot from "./JoinMascot";
import RolesRail from "./RolesRail";

export default function Join({
  locale,
  messages,
  memberHref,
  memberCta,
  memberOnly,
  hideIntroText = false,
}: {
  locale: Locale;
  messages: Messages;
  /** Where the member button goes. Defaults to the join page; the join page itself sends it to the form. */
  memberHref?: string;
  /** Label for the member button. */
  memberCta?: string;
  /** Leave out the business route, for pages whose only job is applications. */
  memberOnly?: boolean;
  /** Omit the short intro sentence on the Home CTA only. */
  hideIntroText?: boolean;
}) {
  const t = messages.join;
  /* The role icons and names, in one rail above the member button. */
  const roleLabels = messages.how.roles;
  return (
    <section className="cta closing-connect" id="join">
      <div className="closing-intro">
        <h2 className="section-title">{t.title}</h2>
        {!hideIntroText && <p>{t.text}</p>}
      </div>
      <div className="closing-paths">
        <article className="closing-path">
          <h3>{t.memberTitle}</h3>
          <p>{t.memberText}</p>
          <RolesRail>
            {roles.map((role, i) => {
              const label = roleLabels[i] ?? `role-${i + 1}`
              return (
                <span className="orp-role" key={label}>
                  {role.icon}
                  <b>{label.replace(/\s*\(.*\)\s*$/, "")}</b>
                </span>
              )
            })}
          </RolesRail>
          {/* Between the role rail and the button: one row, so moving it again is this line. */}
          <JoinMascot messages={t.mascot} locale={locale} />
          <Button variant="primary" href={memberHref ?? `/${locale}/join/`}>
            {memberCta ?? t.memberCta}
            <Arrow />
          </Button>
        </article>
        {!memberOnly && (
        <article className="closing-path">
          <h3>{t.contactTitle}</h3>
          <p>{t.contactText}</p>
          <Button variant="secondarySmall" href={`/${locale}/contact/`}>
            {t.contactCta}
            <Arrow />
          </Button>
        </article>
        )}
      </div>
    </section>
  );
}
