# scripts/

Helpers that run outside the site. Each file starts with a comment describing its use.

- `import-itch-comments.mjs`: copies public itch.io comments for one game into Firestore. `--game=<slug>`; dry run by default, `--write` to write (needs admin credentials). Safe to re-run: comment ids are fixed. Kept on purpose as the only path back to re-seeding the live comment data; nothing in the repo runs it.
- `audit-deployed-rules.mjs`: read-only audit that compares the deployed Firestore rules and indexes with this source (uses the service account).
- `rollout-comments.mjs`: the owner-approved, one-time comment-lifecycle rollout for orpita-community. No deletions.
