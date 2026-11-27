import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../shared/Arrow";

/** Top bar for inner pages: logo, link home, and a switch to the same page in the other language. */
export default function SubNav({ locale, m, path, noLang }: { locale: Locale; m: Messages; path: string; noLang?: boolean }) {
  return (
    <nav>
      <a href={`/${locale}/`} aria-label={m.nav.logoAlt}>
        <img alt={m.nav.logoAlt} src="/images/orpita.webp" />
      </a>
      <div className="nr">
        {!noLang && (
        <div className="lang" role="group" aria-label={m.nav.language}>
          <Link className={locale === "en" ? "on" : undefined} aria-current={locale === "en" ? "true" : undefined} href={`/en/${path}`} hrefLang="en" lang="en" title={m.nav.enLabel}>
            {m.nav.en}
          </Link>
          <Link className={locale === "ar" ? "on" : undefined} aria-current={locale === "ar" ? "true" : undefined} href={`/ar/${path}`} hrefLang="ar" lang="ar" title={m.nav.arLabel}>
            {m.nav.ar}
          </Link>
        </div>
        )}
        <a className="btn sm" href={`/${locale}/`}>
          {m.pages.home}
          <Arrow />
        </a>
      </div>
    </nav>
  );
}
