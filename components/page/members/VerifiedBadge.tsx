/** Small purple check shown next to verified Orpita members. */
export function VerifiedBadge({ label = "Verified Orpita member" }: { label?: string }) {
  return (
    <span className="md-verified" title={label} aria-label={label} role="img">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1.5 14.5 4l3.4-.3.6 3.3 3 1.6-1.5 3.1 1.5 3.1-3 1.6-.6 3.3-3.4-.3L12 22.5 9.5 20l-3.4.3-.6-3.3-3-1.6L4 12.3 2.5 9.2l3-1.6.6-3.3 3.4.3L12 1.5Zm-1.2 13.6 5-5-1.4-1.4-3.6 3.6-1.6-1.6-1.4 1.4 3 3Z" />
      </svg>
    </span>
  );
}
