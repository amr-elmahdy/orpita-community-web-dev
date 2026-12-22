/**
 * Site navigation: logo and wordmark, the four site links, the phone menu button and its sheet.
 * All of it is markup on the server; NavBehaviour only opens and closes the sheet.
 */
import Link from "next/link";
import { navLinks, navSectionFor } from "@/lib/site";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "./Arrow";
import Button from "./Button";
import NavBehaviour from "./NavBehaviour";

const BARS = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
    <path d="M4 8h16M4 16h16" />
  </svg>
);

const CROSS = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export default function Nav({
  messages,
  locale = "en",
  joinHref = "#join",
  homeHref,
  currentPath,
}: {
  messages: Messages;
  locale?: Locale;
  /** Where the Join button goes: the home page's join section, or the join page elsewhere. */
  joinHref?: string;
  /** Where the logo goes. Omitted on the home page, where the logo is not a link. */
  homeHref?: string;
  /** The page's path under the locale prefix, as lib/routes.ts writes it, so the bar marks the section it sits in. */
  currentPath?: string;
}) {
  /* The site base: the home link when the page has one, the English root otherwise. */
  const base = homeHref ?? `/${locale}/`;
  const links = navLinks(locale);
  /* The nav link that owns this page, marked aria-current="page" in the bar and in the sheet. */
  const current = currentPath ? navSectionFor(currentPath, locale) : undefined;
  /* Join is the CTA, not a nav link, so it marks itself from the path. */
  const onJoin = !!currentPath && currentPath.replace(/^\/+/, "").startsWith("join");
  const otherLocale = locale === "ar" ? "en" : "ar";
  const otherHref = `/${otherLocale}/${currentPath ? currentPath.replace(/^\/+/, "") : ""}`;
  return (
    <>
      <nav>
        {homeHref ? (
          <a href={homeHref} aria-label={messages.nav.logoAlt}>
            <img alt={messages.nav.logoAlt} src="/images/orpita.webp" width={686} height={669} />
          </a>
        ) : (
          <img alt={messages.nav.logoAlt} src="/images/orpita.webp" width={686} height={669} />
        )}
        <span className="orp-word" aria-hidden="true">
          Orpita Community
        </span>

        <div className="orp-nm">
          {links.map((link) => (
            <div className="orp-g" key={link.label}>
              <a className="orp-tr orp-ln" href={link.href} aria-current={link.href === current ? "page" : undefined}>
                {link.label}
              </a>
            </div>
          ))}
        </div>

        <button type="button" className="orp-mb" aria-label={locale === "ar" ? "القايمة" : "Menu"} aria-expanded="false" aria-controls="orp-sheet">
          {BARS}
        </button>

        <div className="nr">
          <a
            className="orp-lang" data-locale-choice={otherLocale}
            href={otherHref}
            hrefLang={otherLocale}
            lang={otherLocale}
            aria-label={locale === "ar" ? "English" : "العربية"}
          >
            {locale === "ar" ? "EN" : "عربي"}
          </a>
          <Button variant="small" href={joinHref} ariaCurrent={onJoin ? "page" : undefined}>
            {messages.nav.join}
            <Arrow />
          </Button>
        </div>
        <span className="orp-beta">{locale === "ar" ? "بث تجريبي" : "Beta preview"}</span>
      </nav>

      <div className="orp-sheet" id="orp-sheet" role="dialog" aria-modal="true" aria-label={locale === "ar" ? "القايمة" : "Menu"}>
        <div className="orp-sh-top">
          <span className="orp-sh-name">Orpita Community</span>
          <button type="button" className="orp-sh-x" aria-label={locale === "ar" ? "اقفل القايمة" : "Close menu"}>
            {CROSS}
          </button>
        </div>
        <div className="orp-sh-body">
          {links.map((link) => (
            <a className="orp-sat orp-sln" href={link.href} key={link.label} aria-current={link.href === current ? "page" : undefined}>
              {link.label}
            </a>
          ))}
        </div>
        <div className="orp-sh-foot">
          <Link className="orp-sh-join" href={`${base}join/`} aria-current={onJoin ? "page" : undefined}>
            {locale === 'ar' ? 'انضم لـ Orpita' : 'Join Orpita'}
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12h16m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>

      <NavBehaviour />
    </>
  );
}
