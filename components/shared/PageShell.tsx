import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Nav from "./Nav";
import Footer from "./Footer";

type Props = {
  locale: Locale;
  messages: Messages;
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
export default function PageShell({ locale, messages, mainClassName, bgClassName, background = true, beforeNav, children }: Props) {
  return (
    <>
      {background && (
        <div className={bgClassName ? `quiet-bg ${bgClassName}` : "quiet-bg"} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      <a className="skip-link" href="#main-content">
        {messages.skip}
      </a>
      {beforeNav}
      <Nav messages={messages} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} />
      <main id="main-content" className={mainClassName} lang="en" dir="ltr">
        {children}
      </main>
      <Footer messages={messages} />
    </>
  );
}
