import type { BoardMember } from "@/content/team";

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
export default function TeamCard({ member }: { member: BoardMember }) {
  return (
    <div className="ab-card">
      {member.photo ? (
        <img
          className="ab-portrait"
          src={member.photo}
          alt={member.alt ?? `${member.name}, ${member.role}`}
          width={720}
          height={766}
          loading="lazy"
        />
      ) : (
        <span className="ab-portrait sn-frame" role="img" aria-label={`${member.name}, ${member.role}`}>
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
          aria-label={`${member.name} on LinkedIn`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05a4.2 4.2 0 0 1 3.75-2.06c4 0 4.75 2.63 4.75 6.05V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9z" />
          </svg>
        </a>
      )}
      </div>
      <p className="ab-role">{member.role}</p>
    </div>
  );
}
