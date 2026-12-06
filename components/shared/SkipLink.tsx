/**
 * The first thing in the tab order: one link that jumps past the nav to the main
 * landmark. PageShell draws it for every page it wraps, and the 404, which builds
 * its own document in app/global-not-found.tsx, draws the same one.
 */
export default function SkipLink({ label }: { label: string }) {
  return (
    <a className="skip-link" href="#main-content">
      {label}
    </a>
  );
}
