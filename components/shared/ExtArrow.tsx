/** Arrow in a square, for links that leave the site. Paths from the Lucide icon "square-arrow-up-right" (ISC licence). */
export default function ExtArrow() {
  return (
    <svg
      aria-hidden="true"
      className="link-arrow link-ext"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      <path d="M15 15V9H9" />
      <path d="m9 15 6-6" />
      <rect x="3" y="3" width="18" height="18" rx="2" />
    </svg>
  );
}

