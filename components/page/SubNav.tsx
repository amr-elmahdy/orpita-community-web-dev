import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../shared/Arrow";

/** Top bar for inner pages: logo, link home, and a switch to the same page in the other language. */
export default function SubNav({ locale, messages, path, noLang }: { locale: Locale; messages: Messages; path: string; noLang?: boolean }) {
  /* The Arabic site is paused: the bar offers no way into Arabic, only back to English. */
  const showLang = !noLang && locale === "ar";
  return (
    <nav>
      <a href={`/${locale}/`} aria-label={messages.nav.logoAlt}>
        <img alt={messages.nav.logoAlt} src="/images/orpita.webp" />
      </a>
      <div className="nr">
        {showLang && (
        <div className="lang" role="group" aria-label={messages.nav.language}>
          <Link className={locale !== "ar" ? "on" : undefined} aria-current={locale !== "ar" ? "true" : undefined} href={`/en/${path}`} hrefLang="en" lang="en" title={messages.nav.enLabel}>
            {messages.nav.en}
          </Link>
        </div>
        )}
        <a className="btn sm" href={`/${locale}/`}>
          {messages.pages.home}
          <Arrow />
        </a>
      </div>
    </nav>
  );
}
