# scripts/

Helpers that run outside the site. Each file starts with a comment describing its use.

- `import-itch-comments.mjs`: copies public itch.io comments for one game into Firestore. `--game=<slug>`; dry run by default, `--write` to write (needs admin credentials). Safe to re-run: comment ids are fixed.
- `import-page.mjs`: one-off helper that moved game and article pages from the old site into `content/*.json`. Needs `OLD_SITE=/path/to/old/repo`.
- `make-relay.sh <dir>`: stages the preview deploy folder (built `out/`, `firebase.json`, GitHub workflow) for the Firebase preview.
