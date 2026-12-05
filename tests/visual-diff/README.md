# Pixel diff between two builds

Compares every route of the site in two builds at 390 and 1360 wide and reports how far apart
they are, as a percentage of differing pixels.

    node tests/visual-diff/compare.mjs --a <url|dir> --b <url|dir>

`--a` and `--b` each take a preview URL or a built `out/` directory (a directory is served on a
free port). Routes are discovered from the app tree and the sitemap, so new pages are picked up.
A shot over 0.2% gets a diff image next to its two screenshots; the run ends with a table of route,
width and diff percentage. Options: `--threshold`, `--widths`, `--height` (capture cap, 3000 by
default, `--full` for the whole page), `--only <route>`, `--routes <file>`, `--jobs`, `--out`,
`--report <file.json>`, `--fail-on-diff`. Needs Chrome at `/usr/bin/google-chrome`, or `CHROME=`.
Screenshots and diff images go to `tests/output/visual-diff`. Off-site requests are blocked and
canvases, the grain layer and animations are masked, so two runs of the same build compare clean.
