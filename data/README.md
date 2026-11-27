# data/

Typed data that the home page renders at build time. Words live in `i18n/`; this folder holds the numbers, icons, links and structure.

- `games.ts`: facts for each game (platforms, plays, ratings counts, sizes) and helpers such as `getGameFacts`.
- `story.ts`: story and news cards and the timeline milestones.
- `phases.tsx`: numbers, icons and diagrams for each "How we work" phase.
- `roles.tsx`: community roles and their icons.
- `itch-comments*.json`: public itch.io comments imported for The Last Lantern and Catastrophe (loaded into Firestore by `scripts/import-itch-comments.mjs`).

Keep every number traceable to its source (jam page, itch.io page, or an Amr-confirmed figure).
