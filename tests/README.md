# tests/

Browser tests that run against the static export. Build first (`npm run build`), then `npm test`. They need Chrome (set `CHROME=/path/to/chrome` if it is not at `/usr/bin/google-chrome`).

- `run.mjs`: home page checks.
- `ar.mjs`: the Arabic page and language switching.
- `pages.mjs`: game and article pages, English and Arabic, at phone and desktop widths. Saves screenshots to `SHOTS_DIR` (default `/tmp/shots`).
- `gallery.mjs`: game gallery buttons, thumbnails, auto-advance, pause.
- `info.mjs`: the game info dialog (open, Escape, close button, focus).
- `static-server.mjs`: tiny server for `out/`, used by the tests (`npm run serve` for port 4100).
- `visual-compare.mjs`, `compare-with-v43.mjs`: pixel comparison with the old v43 page (`npm run test:visual`).
- `firestore-rules.mjs`: tests for `firestore.rules`. Run with the Firestore emulator (command in the file's first line).
