# tests/

Browser tests that run against the static export. Build first (`npm run build`), then `npm test`. They need Chrome (set `CHROME=/path/to/chrome` if it is not at `/usr/bin/google-chrome`).

- `run.mjs`: home page checks.
- `pages.mjs`: every page the site builds, at phone and desktop widths. Saves screenshots of one game and one article to `SHOTS_DIR` (default `/tmp/shots`).
- `gallery.mjs`: game gallery buttons, thumbnails, auto-advance, pause.
- `info.mjs`: the game info dialog (open, Escape, close button, focus).
- `seasons.mjs`, `about.mjs`: seasons and about pages.
- `privacy.mjs`: privacy page, footer and the prefilled editable comment name.
- `static-server.mjs`: tiny server for `out/`, used by the tests (`npm run serve` for port 4100).
- `visual-compare.mjs`: pixel comparison between two builds, given the two URLs to compare.
- `firestore-rules.mjs`: tests for `firestore.rules`. Run with the Firestore emulator (command in the file's first line).
- `comment-lifecycle-rules.mjs`, `firestore-audit.mjs`: rules-unit tests for the comment lifecycle and the audit paths (Firestore emulator).
- `comment-lifecycle-ui.mjs`: browser test of the real client's comment post/edit/delete flow (needs the emulators; see the file header).
- `app-check.mjs`, `comment-name.mjs`: node tests that exercise `lib/app-check.ts` and `lib/comment-name.ts` directly.
