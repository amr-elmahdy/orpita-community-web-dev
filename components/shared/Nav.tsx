/** Fixed top navigation with the language switch. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Link from "next/link";
import Arrow from "./Arrow";

export default function Nav({ locale, messages }: { locale: Locale; messages: Messages }) {
  /* The Arabic pages are not built yet, so the switch only appears there, to come back to English. */
  const showLang = locale === "ar";
  return (
    <nav>
      <img alt={messages.nav.logoAlt} src="/images/orpita.webp" />
      <div className="nl">
        <a href="#games">{messages.nav.games}</a>
        <a href="#story">{messages.nav.story}</a>
      </div>
      <div className="nr">
        {showLang && (
        <div className="lang" role="group" aria-label={messages.nav.language}>
          <Link
            className={locale !== "ar" ? "on" : undefined}
            aria-current={locale !== "ar" ? "true" : undefined}
            href="/en/"
            hrefLang="en"
            lang="en"
            title={messages.nav.enLabel}
          >
            {messages.nav.en}
          </Link>
          <Link
            className={locale === "ar" ? "on" : undefined}
            aria-current={locale === "ar" ? "true" : undefined}
            href="/ar/"
            hrefLang="ar"
            lang="ar"
            title={messages.nav.arLabel}
          >
            {messages.nav.ar}
          </Link>
        </div>
        )}
        <a className="btn sm" href="#join">
          {messages.nav.join}
          <Arrow />
        </a>
      </div>
    </nav>
  );
}
