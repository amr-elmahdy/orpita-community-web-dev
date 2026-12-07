# data/

> **The five files this page describes have moved to `content/`, which is now the one home for site
> data. See `content/README.md`. This file and the folder are kept until Amr says they can go, so
> nothing here is deleted and nothing is left pointing at a path that no longer holds a file.**

Typed data the site renders at build time. Words live in `i18n/`; this folder holds numbers, links and structure, and no JSX.

- `story.ts`: story and news cards, and the timeline milestones.
- `seasons.ts`: the seasons, as the Seasons page lists them.
- `team.ts`: team cards on the About page.
- `join.ts`: committee and FAQ copy for the Join page.
- `apply-steps.ts`: the application stages on the Join page (words, links, order).

Anything that draws an icon or a diagram lives next to the component that shows it: `components/shared/work-phases.tsx` for the "How we work" phases, `components/shared/roles.tsx` for the community role icons, `components/page/join/StageIcons.tsx` for the application stage icons.

Public itch.io comments are Firestore seed data, not site data: `scripts/seed/itch-comments*.json`, written into Firestore by `scripts/import-itch-comments.mjs`.

Keep every number traceable to its source (jam page, itch.io page, or an Amr-confirmed figure).
