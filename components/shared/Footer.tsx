/**
 * Site footer: brand block, social icons, three link columns, the live Discord block and the
 * bottom line. Rendered as markup on the server, so every link is in the page without scripts.
 */
import Link from "next/link";
import { SITE } from "@/lib/site";
import type { Messages } from "@/i18n";
import BackToTop from "./BackToTop";
import DiscordWidget from "./DiscordWidget";

const DISCORD = "https://discord.gg/9afUNNWVM6";
/* The press kit is a Drive folder, not a page: absolute, opened in its own tab. */
const PRESSKIT = "https://drive.google.com/drive/folders/1AbD3GUGil3eUmGOLwBDCExIrHnAJOb4M";
/* Both routes are English: these two entries lead to the page that is not built yet. */
const UNDER_CONSTRUCTION = "/en/under-construction/";

const ICONS: Record<string, string> = {
  fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  ig: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  itch: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z"/>',
  gh: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  yt: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
  li: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  dc: '<path d="M8 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M14 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M15.5 17c0 1 1.5 3 2 3c1.5 0 2.833 -1.667 3.5 -3c.667 -1.667 .5 -5.833 -1.5 -11.5c-1.457 -1.015 -3 -1.34 -4.5 -1.5l-.972 1.923a11.913 11.913 0 0 0 -4.053 0l-.975 -1.923c-1.5 .16 -3.043 .485 -4.5 1.5c-2 5.667 -2.167 9.833 -1.5 11.5c.667 1.333 2 3 3.5 3c.5 0 2 -2 2 -3"/><path d="M7 16.5c3.5 1 6.5 1 10 0"/>',
};

const SOCIALS: [key: string, href: string, label: string][] = [
  ["mail", `mailto:${SITE.email}`, "Email"],
  ["fb", "https://www.facebook.com/OrpitaCommunity", "Facebook"],
  ["ig", "https://www.instagram.com/orpita_community/", "Instagram"],
  ["li", "https://www.linkedin.com/company/orpita-community/", "LinkedIn"],
  ["yt", "https://www.youtube.com/@orpita-community", "YouTube"],
  ["itch", "https://orpita-community.itch.io/", "itch.io"],
  ["gh", "https://github.com/Orpita-Community", "GitHub"],
  ["dc", DISCORD, "Discord"],
];

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="of-col">
      <h4>{title}</h4>
      {children}
    </div>
  );
}

export default function Footer({ messages }: { messages: Messages }) {
  return (
    <footer className="orp-footed">
      <div className="orp-foot">
        <div className="of-top">
          <div className="of-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/orpita.webp" alt="Orpita" />
            <b>Orpita Community</b>
            <p>A community for game makers</p>
            <div className="of-icons">
              {SOCIALS.map(([key, href, label]) => (
                <a
                  className="of-ic"
                  key={key}
                  href={href}
                  aria-label={label}
                  title={label}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    dangerouslySetInnerHTML={{ __html: ICONS[key] }}
                  />
                </a>
              ))}
            </div>
          </div>

          <Column title="Explore">
            <Link href="/en/games/">Games</Link>
            <Link href="/en/news/">News</Link>
            <Link href="/en/#story">Our Story</Link>
            <Link href="/en/about/">About</Link>
          </Column>

          <Column title="Community">
            <Link href="/en/join/">Join Orpita</Link>
            <Link href="/en/seasons/">Seasons</Link>
            <Link href={UNDER_CONSTRUCTION}>Collaboration</Link>
            <Link href={UNDER_CONSTRUCTION}>Orpita Game Jam</Link>
          </Column>

          <Column title="Resources">
            <Link href="/en/game-research/">Game industry research</Link>
            <a href={PRESSKIT} target="_blank" rel="noopener noreferrer">
              Presskit
            </a>
            <Link href="/en/contact/">Contact</Link>
            <Link href="/en/privacy/">Privacy</Link>
          </Column>

          <DiscordWidget />
        </div>

        <div className="of-bot">
          <span>{messages.footer.copyright}</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
