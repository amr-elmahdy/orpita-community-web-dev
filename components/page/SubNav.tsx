import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../shared/Arrow";

/** Top bar for inner pages: logo, link home and the way back to the home page. */
export default function SubNav({ locale, messages }: { locale: Locale; messages: Messages; path: string }) {
  return (
    <nav>
      <a href={`/${locale}/`} aria-label={messages.nav.logoAlt}>
        <img alt={messages.nav.logoAlt} src="/images/orpita.webp" />
      </a>
      <div className="nr">
        <a className="btn sm" href={`/${locale}/`}>
          {messages.pages.home}
          <Arrow />
        </a>
      </div>
    </nav>
  );
}
