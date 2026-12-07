# scripts/

Helpers that run outside the site. Each file starts with a comment describing its use.

- `import-itch-comments.mjs`: copies public itch.io comments for one game into Firestore. `--game=<slug>`; dry run by default, `--write` to write (needs admin credentials). Safe to re-run: comment ids are fixed. Kept on purpose as the only path back to re-seeding the live comment data; nothing in the repo runs it.
- `build-identity.mjs`: joins the readable sources in `identity-src/` into the scripts served from `public/identity/`. Run `npm run identity` after editing `identity-src/`; never edit `public/identity/*.js` by hand. `npm run typecheck` checks they are in sync.
- `audit-deployed-rules.mjs`: read-only audit that compares the deployed Firestore rules and indexes with this source (uses the service account).
- `rollout-comments.mjs`: the owner-approved, one-time comment-lifecycle rollout for orpita-community. No deletions.
