# Reduced motion

What stops the site's motion when the reader asks for it, and how that is checked.

## The reset

`styles/motion.scss` holds every reduced-motion switch, inside one `@media (prefers-reduced-motion:
reduce)` block. It is imported directly after `styles/globals.scss` in `app/[locale]/layout.tsx` and
`app/global-not-found.tsx`, and it is not in a cascade layer, so a rule that names the same selector
as the rule it stops wins on source order. The site carries no `!important` anywhere; `docs/quality.md`
carries the live count and `npm run audit:css -- --check` fails if one appears.

Each switch names the selector that starts the animation. There is no universal `*` rule: the hero,
the 404, the marquee, the game page's reveal, the nav entrance and the join page's phase panel are
each named, glitch and hidden states included.

## The guard

`node tests/motion.mjs` (puppeteer, same harness as the other tests in `tests/`). For every built page
at 390 and 1360 with reduce forced on, it asserts:

- no element computes an `animation-duration` above 1ms;
- inside the 404, no element computes a `transition-duration` above 0s, which is where the reset
  claims transitions. Ordinary hover easing elsewhere is left alone on purpose: a reduce user is not
  asking to be spared a button's colour transition.

Two controls keep the assertion honest, because a filter that matches nothing would otherwise look
like a pass:

- `/en/` with motion allowed must show animating elements (10 when this was written), and the same
  page under reduce must show fewer (0);
- `/404/` with `.glitch` forced on must show animating elements inside `.nf` (7 when this was
  written), and none under reduce.

The pass prints how many elements it checked on each page.

### The page list has to be the whole site

The guard walks `out/` rather than a hand-kept list, and it must include every built page, the 404 and
the join page included. It did not at first: it reported "0 404 elements" for the 404 on every page,
which is the exact failure a guard exists to prevent. `/en/join/` was the same shape of hole, found
when the universal rule was deleted and `.work-panel:not([hidden])` surfaced at 0.45s.

Adding motion means naming it in `styles/motion.scss`. If you forget, the guard fails and names the
page, the element and its computed value.

## The comparison baseline

A computed-style comparison only means something when the baseline tree predates the change. The
baseline for the reduced-motion stream is `e08d135`, the last commit before `styles/motion.scss`
existed: 14 pages, both motion modes, 390 and 1360, rows for `LINK`, `SCRIPT`, `META`, `TITLE`,
`STYLE` and `NEXT-ROUTE-ANNOUNCER` filtered on both sides, because the reset adds one stylesheet link
per page and comparing row by row without filtering shifts everything after it.

Against that baseline the stream ends with **two accepted differences**, both under reduce, both
approved by the owner on 8 December 2026:

| Element | Before | Now | Why |
| --- | --- | --- | --- |
| `html` | `scroll-behavior: smooth` | `auto` | A reduce user should not glide between anchors. The old per-file flags never covered this. |
| `nav` | `animation: navin 1s` | `none` | A reduce user should not get a 1s entrance. Same: uncovered before. |

Every other row is identical in both modes at both widths. Restoring the old behaviour means dropping
the `scroll-behavior` rule and giving the nav its entrance back under reduce.
