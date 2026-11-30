/**
 * Globals shared between the identity scripts.
 *
 * The parts of a bundle are joined into one file in manifest order, so a later part can use
 * what an earlier part put on window. These declarations are the contract between them.
 */
interface Window {
  /** Footer markup, built by shared/footer-builder.ts. */
  __orpBuildFoot: (locale: string, copy?: string) => HTMLElement;
  /** The navigation, built by shared/nav-builder.ts through one of its thin wrappers. */
  __orpBuildNav: () => boolean;
  /** Builds the navigation. Options differ per bundle; see shared/nav-builder.ts. */
  __orpBuildNavCore: (options: { createLinks?: boolean; skipArabic?: boolean }) => boolean;
}

interface HTMLElement {
  /** Set while a phone panel is animating, so the mutation observer leaves it alone. */
  _orpBusy?: boolean;
}
