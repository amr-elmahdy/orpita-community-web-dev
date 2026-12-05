/**
 * Site navigation: logo and wordmark, the four site links, the phone menu button and its sheet.
 * All of it is markup on the server; NavBehaviour only opens and closes the sheet.
 */
import Link from "next/link";
import type { Messages } from "@/i18n";
import Arrow from "./Arrow";
import NavBehaviour from "./NavBehaviour";

const BASE = "/en/";
const LINKS: [key: string, label: string, href: string][] = [
  ["gm", "Games", BASE + "games/"],
  ["nw", "News", BASE + "news/"],
  ["cm", "Seasons", BASE + "seasons/"],
  ["ab", "About", BASE + "about/"],
];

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

export default function Nav({ messages, joinHref = "#join" }: { messages: Messages; joinHref?: string }) {
  return (
    <>
      <nav>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={messages.nav.logoAlt} src="/images/orpita.webp" />
        <span className="orp-word" aria-hidden="true">
          Orpita Community
        </span>

        <div className="nl">
          {LINKS.map(([key, label, href]) => (
            <a key={key} href={href}>
              {label}
            </a>
          ))}
        </div>

        <div className="orp-nm">
          {LINKS.map(([key, label, href]) => (
            <div className="orp-g" data-g={key} key={key}>
              <a className="orp-tr orp-ln" href={href}>
                {label}
              </a>
            </div>
          ))}
        </div>

        <button type="button" className="orp-mb" aria-label="Menu" aria-expanded="false" aria-controls="orp-sheet">
          {BARS}
        </button>

        <div className="nr">
          <a className="btn sm" href={joinHref}>
            {messages.nav.join}
            <Arrow />
          </a>
        </div>
      </nav>

      <div className="orp-sheet" id="orp-sheet" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="orp-sh-top">
          <span className="orp-sh-name">Orpita Community</span>
          <button type="button" className="orp-sh-x" aria-label="Close menu">
            {CROSS}
          </button>
        </div>
        <div className="orp-sh-body">
          {LINKS.map(([key, label, href]) => (
            <a className="orp-sat orp-sln" href={href} key={key}>
              {label}
            </a>
          ))}
        </div>
        <div className="orp-sh-foot">
          <Link className="orp-sh-join" href={BASE + "join/"}>
            Join Orpita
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
