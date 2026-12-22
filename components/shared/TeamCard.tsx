import type { BoardMember } from "@/content/team";
import type { Locale } from "@/i18n/config";

/** أدوار الفريق بالعربي؛ أسماء الناس بتفضل إنجليزي زي ما هي. */
const AR_ROLES: Record<string, string> = {
  Audio: "الصوت",
  "Founder, Head of Game Design": "المؤسس وهيد تصميم الألعاب",
  "Game Art": "فن الألعاب",
  "Game Design": "تصميم الألعاب",
  "Game Development": "تطوير الألعاب",
  "Head of Game Art": "هيد فن الألعاب",
  "Head of Game Dev": "هيد تطوير الألعاب",
  "Head of HR": "هيد الموارد البشرية",
};

/** Initials for a monogram card: first letters of the first two words. */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

/**
 * One person card on a team board: portrait when an approved photo exists, a monogram in the
 * same portrait frame when it does not. About and Seasons both render this, so the board keeps
 * one style across the site. Name and role are text, never part of the image.
 */
export default function TeamCard({ member, locale = "en" }: { member: BoardMember; locale?: Locale }) {
  const role = locale === "ar" ? (AR_ROLES[member.role] ?? member.role) : member.role;
  return (
    <div className="ab-card">
      {member.photo ? (
        <img
          className="ab-portrait"
          src={member.photo}
          alt={member.alt ?? `${member.name}, ${role}`}
          width={720}
          height={766}
          loading="lazy"
        />
      ) : (
        <span className="ab-portrait sn-frame" role="img" aria-label={`${member.name}, ${role}`}>
          <span className="sn-mono" aria-hidden="true">
            {initials(member.name)}
          </span>
        </span>
      )}
      <div className="ab-head">
        <h3 className="ab-name">{member.name}</h3>
      {member.linkedin && (
        <a
          className="ab-li"
          href={member.linkedin}
          target="_blank"
          rel="noopener"
          aria-label={locale === "ar" ? `${member.name} على LinkedIn` : `${member.name} on LinkedIn`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05a4.2 4.2 0 0 1 3.75-2.06c4 0 4.75 2.63 4.75 6.05V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9z" />
          </svg>
        </a>
      )}
      </div>
      <p className="ab-role">{role}</p>
    </div>
  );
}
