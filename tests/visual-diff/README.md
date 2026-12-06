# Pixel diff between two builds

Compares every route of the site in two builds at 390, 820 and 1360 wide and reports how far
apart they are, as a percentage of differing pixels. The middle width is there because a
regression can live in the band between the phone and desktop layouts.

    node tests/visual-diff/compare.mjs --a <url|dir> --b <url|dir>

`--a` and `--b` each take a preview URL or a built `out/` directory (a directory is served on a
free port). Routes are discovered from the app tree and the sitemap, so new pages are picked up.
A shot over 0.2% gets a diff image next to its two screenshots; the run ends with a table of route,
width and diff percentage. A full run is 20 routes at three widths, about ten to twelve minutes
on a small machine and less on a fast one; `--only` or `--routes` cut it down.

Options: `--threshold`, `--widths`, `--height` (capture cap, 3000 by default, `--full` for the
whole page), `--only /en/join/` (one route; drop the trailing slash, `--only /en/games`, to take
that page and everything under it), `--routes <file>`, `--out`, `--report <file.json>`,
`--fail-on-diff`, `--click <selector>`. Needs Chrome at `/usr/bin/google-chrome`, or `CHROME=`.
Screenshots and diff images go to `tests/output/visual-diff`.

**What it does not see.** Only what is on screen when the page loads. Content behind a closed
dialog, tab or accordion is never in the shot, so a 0.000% on a rule that only touches that content
means nothing. `--click '.gp-summary .btn'` (comma separated for more than one) presses a known
trigger on every page before the shot, so that state is compared too.

**`--jobs` above 1 is unreliable.** Parallel shots race each other and the page's own load state,
and two identical builds can then report differences of 10% or more. The default is 1; leave it.

Off-site requests are blocked and canvases, the grain layer, animations and the clock are pinned,
so two runs of the same build compare at 0.000%.
