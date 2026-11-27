/** Fixed top navigation with the language switch. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Link from "next/link";
import Arrow from "./Arrow";

export default function Nav({ locale, m }: { locale: Locale; m: Messages }) {
  return (
    <nav>
      <img alt={m.nav.logoAlt} src="/images/orpita.webp" />
      <div className="nl">
        <a href="#games">{m.nav.games}</a>
        <a href="#story">{m.nav.story}</a>
      </div>
      <div className="nr">
        <div className="lang" role="group" aria-label={m.nav.language}>
          <Link
            className={locale === "en" ? "on" : undefined}
            aria-current={locale === "en" ? "true" : undefined}
            href="/en/"
            hrefLang="en"
            lang="en"
            title={m.nav.enLabel}
          >
            {m.nav.en}
          </Link>
          <Link
            className={locale === "ar" ? "on" : undefined}
            aria-current={locale === "ar" ? "true" : undefined}
            href="/ar/"
            hrefLang="ar"
            lang="ar"
            title={m.nav.arLabel}
          >
            {m.nav.ar}
          </Link>
        </div>
        <a className="btn sm" href="#join">
          {m.nav.join}
          <Arrow />
        </a>
      </div>
    </nav>
  );
}
