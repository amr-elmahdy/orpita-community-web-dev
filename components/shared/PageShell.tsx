import type { ReactNode } from "react";
import { dirOf, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Nav from "./Nav";
import Footer from "./Footer";
import SkipLink from "./SkipLink";
import { breadcrumbJsonLd } from "@/lib/schema";
import { PAGES } from "@/lib/routes";

type Props = {
  locale: Locale;
  messages: Messages;
  /** The page's path under the locale prefix ("games/", "games/the-last-lantern/"), so the nav marks its section. */
  path?: string;
  /** Classes for <main>, as the page wrote them. */
  mainClassName?: string;
  /** Extra classes on the quiet background, for the page that tints it. */
  bgClassName?: string;
  /** False on the placeholder page, which draws no background. */
  background?: boolean;
  /** A page-owned element that sits above the nav, such as the article reading bar. */
  beforeNav?: ReactNode;
  children: ReactNode;
};

/**
 * The shell every inner page shares: background, skip link, nav, the main
 * landmark and the footer. One place to change the wrapper, the landmark order
 * or the keyboard entry point, instead of eleven.
 */
export default function PageShell({ locale, messages, path, mainClassName, bgClassName, background = true, beforeNav, children }: Props) {
  const route = path ? PAGES.find((r) => r.path === path) : undefined;
  return (
    <>
      {route?.label && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(locale, { name: route.label, path: route.path }, route.label, route.path)) }} />
      )}
      {background && (
        <div className={bgClassName ? `quiet-bg ${bgClassName}` : "quiet-bg"} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      <SkipLink label={messages.skip} />
      {beforeNav}
      <Nav messages={messages} locale={locale} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} currentPath={path} />
      <main id="main-content" className={mainClassName} lang={locale === "ar" ? "ar-EG" : "en"} dir={dirOf(locale)}>
        {children}
      </main>
      <Footer messages={messages} locale={locale} />
    </>
  );
}
