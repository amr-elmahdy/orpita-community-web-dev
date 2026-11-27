/** Decorative archive illustration (SVG). Each use needs its own gradient id. */
export default function ArchiveArt({
  label,
  id,
}: {
  label: string;
  id: string;
}) {
  return (
    <div aria-label={label} className="archive-art" role="img">
      <svg aria-hidden="true" viewBox="0 0 600 280">
        <defs>
          <linearGradient id={id} x2="1" y2="1">
            <stop stopColor="#302044"></stop>
            <stop offset="1" stopColor="#0b081c"></stop>
          </linearGradient>
        </defs>
        <rect fill={`url(#${id})`} height="280" width="600"></rect>
        <g fill="none" opacity=".22" stroke="#b899d0">
          <path d="M0 70h600M0 140h600M0 210h600M100 0v280M200 0v280M300 0v280M400 0v280M500 0v280"></path>
          <ellipse
            cx="470"
            cy="140"
            rx="115"
            ry="60"
            transform="rotate(-32 470 140)"
          ></ellipse>
          <ellipse
            cx="470"
            cy="140"
            rx="80"
            ry="105"
            transform="rotate(28 470 140)"
          ></ellipse>
          <path d="M350 140h240M470 20v240"></path>
        </g>
        <g
          fill="none"
          stroke="#bda0dc"
          strokeWidth="2"
          transform="translate(390 85)"
        >
          <rect height="85" rx="12" width="104" x="0" y="16"></rect>
          <path d="M18 16V0h55l15 16M20 42h64M20 60h49M20 78h34"></path>
        </g>
        <g fill="#c9b0e4">
          <circle cx="470" cy="35" r="4"></circle>
          <circle cx="558" cy="161" r="3"></circle>
          <circle cx="382" cy="184" r="3"></circle>
        </g>
      </svg>
      <div className="archive-caption">
        <span>ORPITA / COMMUNITY ARCHIVE</span>
        <strong>Season 2</strong>
        <small>Recognition & contributions</small>
      </div>
    </div>
  );
}
