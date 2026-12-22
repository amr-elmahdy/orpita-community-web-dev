/**
 * The site's social profiles as icon links: one outline mark per channel in SITE.socials, in the
 * site's order. The footer draws this row, and the Join page draws the same row for the question
 * panel, so there is one icon set and one list for both.
 */
import { SITE } from "@/lib/site";
import type { Locale } from "@/i18n/config";

/*
 * One outline mark per channel in SITE.socials. These are local constants, never page data: each
 * path is drawn for exactly one channel, so they are written as markup and inserted as SVG.
 */
export const ICONS: Record<string, string> = {
  Email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  Facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  Instagram:
    '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
  LinkedIn:
    '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  YouTube:
    '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
  "itch.io":
    '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z"/>',
  GitHub:
    '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  Discord:
    '<path d="M8 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M14 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M15.5 17c0 1 1.5 3 2 3c1.5 0 2.833 -1.667 3.5 -3c.667 -1.667 .5 -5.833 -1.5 -11.5c-1.457 -1.015 -3 -1.34 -4.5 -1.5l-.972 1.923a11.913 11.913 0 0 0 -4.053 0l-.975 -1.923c-1.5 .16 -3.043 .485 -4.5 1.5c-2 5.667 -2.167 9.833 -1.5 11.5c.667 1.333 2 3 3.5 3c.5 0 2 -2 2 -3"/><path d="M7 16.5c3.5 1 6.5 1 10 0"/>',
  /* Two marks the footer has no profile for, drawn to the same frame as the ones above so a share
     action can sit beside them: the link mark is Lucide's "link" (the same set the site's own arrows
     come from), and the WhatsApp mark is an outline handset in a speech bubble. */
  Link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  WhatsApp:
    '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.7 7.4L3.5 20.5l1.5-4.3a8.5 8.5 0 1 1 15.5-4.6Z"/><path d="M9 8.8h1.4l.9 2.1-1.2 1a5.4 5.4 0 0 0 2.9 2.9l1-1.2 2.1.9v1.4a1.6 1.6 0 0 1-1.7 1.6 8.2 8.2 0 0 1-7.4-7.4A1.6 1.6 0 0 1 9 8.8Z"/>',
};


/** One mark from the set above, in the frame every icon on the site uses: 24 viewBox, currentColor,
    1.6 stroke, round joins. The footer row and the article panel's share actions both draw from it. */
export function SocialMark({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? "" }}
    />
  );
}
/** Props: an optional class on the row, and channel names to leave out of it. */
export default function SocialLinks({ className = "of-icons", exclude = [], locale = "en" }: { className?: string; exclude?: string[]; locale?: Locale }) {
  const label = (name: string) => (locale === "ar" && name === "Email" ? "إيميل" : name);
  const channels = SITE.socials.filter((channel) => !exclude.includes(channel.name));
  return (
    <div className={className}>
      {channels.map((channel) => (
        <a
          className="of-ic"
          key={channel.name}
          href={channel.url}
          aria-label={label(channel.name)}
          title={label(channel.name)}
          {...(channel.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            dangerouslySetInnerHTML={{ __html: ICONS[channel.name] ?? "" }}
          />
        </a>
      ))}
    </div>
  );
}
