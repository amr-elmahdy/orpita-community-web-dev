# The identity layer, folded in

Decision record, 20 December 2026. The identity layer no longer exists as a
separate project: its behaviour lives in the React components that own the
markup, and its styles live in component-owned partials. This page records
where everything went, so the next reader does not have to reconstruct it
from the diff.

## What it was

`identity-src/` was a second TypeScript project (8 files, 511 lines) joined by
`scripts/build-identity.mjs` into `public/identity/identity.js` (18,285 bytes)
and loaded on every page from the layout with `next/script`. It had no import
edges into or out of the React graph, so a DOM change in `components/` broke
its selectors silently. `styles/identity/` (11 partials, 291 lines) restyled
markup it did not own, from its own slot in `styles/globals.scss`.

## Where the behaviour went

| Was | Now | Notes |
| --- | --- | --- |
| `home/hero-foot-link.ts` | `components/home/Hero.tsx` | `tabIndex={-1}` and `aria-hidden` are in the markup; no script |
| `home/hero-height-var.ts` | `components/home/HeroMotion.tsx` | Publishes `--orp-hh` on the document element, same triggers (mount, rAF, load, fonts, ResizeObserver, resize) |
| `home/hero-offscreen-pause.ts` | `components/home/HeroMotion.tsx` | Toggles `orp-hero-off`, dispatches `resize` 60ms after the hero returns |
| `home/roles-edge-fade.ts` | `components/shared/RolesRail.tsx` | Toggles `orp-fade` on the rail; same scroll/resize/500ms polling |
| `home/timeline-snap.ts` | `lib/timeline.ts` (`bindTimeline`) | Same 300ms polling, 90px threshold, one snap |
| `shared/workflow-outline.ts` | `lib/work-cycle-motion.ts` (`bindWorkflowMotion`) | `--shape` outline, 260ms ease, phone panel expand/collapse, same MutationObserver contract |
| `home/work-tab-motion.ts` | `lib/work-cycle-motion.ts` | The `orp-ghost` panel copy, capture phase, 200ms, skipped on phones and reduced motion |
| `home/workflow-offscreen-pause.ts` | `lib/work-cycle-motion.ts` | Toggles `orp-wf-off` after the same 1500ms delay, 80px root margin |

Timings, easings, class names, custom properties and the reduced-motion
behaviour are unchanged. What the React versions add is cleanup: observers
disconnect, listeners come off, timers clear and the document-level classes
and properties are removed on unmount, which the script never needed because
it lived for the page's lifetime.

One behaviour was already dead when it moved: `orp-wf-off` had no stylesheet
or script reading it. The toggle is preserved so the class contract does not
change silently; deleting it is a separate, visible decision.

## Where the styles went

The 11 identity partials became 9 component-owned partials under
`styles/components/`, listed in `styles/globals.scss` in the exact slot and
order the identity layer held, so the built CSS is byte-identical to the
pre-fold build (verified by hashing every built stylesheet before and after):

| Was | Now |
| --- | --- |
| `identity/page-theme/_type.scss` | `components/_page-type.scss` |
| `identity/page-theme/_hero-chrome.scss` | `components/_hero-chrome.scss` |
| `identity/page-theme/_dossier-and-journey.scss` | `components/_journey-next-theme.scss` |
| `identity/page-theme/_surfaces.scss` | `components/_page-surfaces.scss` |
| `identity/_buttons.scss` | `components/_button-reduced-motion.scss` |
| `identity/_hero-overrides.scss` | `components/_hero-word.scss` |
| `identity/chips-spacing/_hero-offscreen.scss` | `components/_hero-offscreen.scss` |
| `identity/chips-spacing/_section-spacing.scss` | `components/_section-spacing.scss` |
| `identity/_phone-fixes.scss` | `components/_phone-fixes.scss` |

The two barrel indexes (`page-theme/_index.scss`, `chips-spacing/_index.scss`)
were deleted; `globals.scss` lists the partials directly. Moving any of these
rules into a later component partial is still a cascade change and needs the
same before/after comparison.

`body[data-ui="identity"]` stays. It is the theme hook half the stylesheet
keys off, and renaming it is a rename across the whole tree, not part of
dissolving the layer.

## What was deleted

- `identity-src/` (all 11 files) and `scripts/build-identity.mjs`
- The `next/script` load in `app/[locale]/layout.tsx`; no page references
  `identity.js` any more, and the built output has no `identity/` folder
- The `identity` npm script, and the identity steps in `dev`, `build` and
  `typecheck` (`typecheck` is now just `tsc --noEmit`, over the whole app
  including the moved behaviour)
- The generated-file entries in `.gitignore` and `eslint.config.mjs`, and the
  `identity-src` exclusion in `tsconfig.json`

## How to check it stayed folded

1. `npm run build` passes, including the dead-CSS guard at 0 dead and
   0 allowlisted, and no built HTML references `identity.js`.
2. The runtime classes still exist in the built JS: `orp-hero-off`,
   `orp-wf-off`, `orp-fade`, `orp-ghost`, and `--orp-hh` is still published.
3. The hero foot link carries `tabindex="-1"` and `aria-hidden="true"` in the
   built home page HTML.
