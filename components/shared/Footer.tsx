/**
 * Site footer: brand block, social icons, the three link columns, the live Discord block and the
 * bottom line. Rendered as markup on the server, so every link is in the page without scripts.
 * The addresses come from lib/site.ts; the social row is SocialLinks, shared with the Join page.
 */
import Link from "next/link";
import { footerColumns, SITE } from "@/lib/site";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import BackToTop from "./BackToTop";
import SocialLinks from "./SocialLinks";
import DiscordWidget from "./DiscordWidget";

export default function Footer({ messages, locale = "en" }: { messages: Messages; locale?: Locale }) {
  return (
    <footer className="orp-footed">
      <div className="orp-foot">
        <div className="of-top">
          <div className="of-brand">
            <img src="/images/orpita-logo-full.webp" alt="Orpita Game Community" width={1084} height={420} />
            <p>{locale === 'ar' ? 'مجتمع صناع ألعاب من مصر' : 'A community for game makers'}</p>
            <SocialLinks locale={locale} />
          </div>

          {footerColumns(locale).map((column) => (
            <div className="of-col" key={column.title}>
              <h2>{column.title}</h2>
              {column.links.map((link) =>
                link.external ? (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                ) : (
                  <Link key={link.label} href={link.href}>
                    {link.label}
                  </Link>
                ),
              )}
            </div>
          ))}

          <DiscordWidget invite={SITE.discord.invite} serverId={SITE.discord.serverId} locale={locale} />
        </div>

        <div className="of-bot">
          <span>{messages.footer.copyright}</span>
          <BackToTop locale={locale} />
        </div>
      </div>
    </footer>
  );
}
