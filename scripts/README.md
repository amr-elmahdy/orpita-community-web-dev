# scripts/

Helpers that run outside the site. Each file starts with a comment describing its use.

- `import-itch-comments.mjs`: copies public itch.io comments for one game into Firestore. `--game=<slug>`; dry run by default, `--write` to write (needs admin credentials). Safe to re-run: comment ids are fixed.
- `import-page.mjs`: one-off helper that moved game and article pages from the old site into `content/*.json`. Needs `OLD_SITE=/path/to/old/repo`.
- `make-relay.sh <dir>`: stages the preview deploy folder (built `out/`, `firebase.json`, GitHub workflow) for the Firebase preview.
- `build-identity.mjs`: joins the readable sources in `identity-src/` into the scripts served from `public/identity/`. Run `npm run identity` after editing `identity-src/`; never edit `public/identity/*.js` by hand. `npm run typecheck` checks they are in sync.
- `audit-deployed-rules.mjs`: read-only audit that compares the deployed Firestore rules and indexes with this source (uses the service account).
- `rollout-comments.mjs`: the owner-approved, one-time comment-lifecycle rollout for orpita-community. No deletions.
