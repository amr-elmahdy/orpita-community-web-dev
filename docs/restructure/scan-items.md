# Scan items

The findings from the code scan, and what became of each. This is a decision log, not a
measurement: it carries no measured numbers on purpose, so `docs-quality --check` has nothing
to verify here and the numbers stay in the files that generate them.

Update the row in place when a status changes, and say why in the reason column. An item that
was withdrawn stays in the table: the reason is the point, so the same finding is not proposed
again.

| Id | Item | Status | Reason it changed | Owner |
| --- | --- | --- | --- | --- |
| 1 | `three` and `@types/three` looked unused | Withdrawn | Not dead: `lib/mascot` and `lib/wave` import it behind `HeroWave`, `HeroMascots` and `WorkMascot`, and the built bundle carries a WebGL chunk. The chunk size is a JS budget question, not a reason to delete a feature. | Main |
| 2 | Data has no single home | In progress | Being folded into one owner per kind of data. | AI 2 |
| 3 | The terms and code-of-conduct pages have no tests | Parked | Waits for the test phase, with the rest of the test work. | Test phase |
| 4 | ESLint ignores `tests/` and `scripts/` | Deprioritised | Amr's call this round: code first. | AI 3 |
| 5 | `noUncheckedIndexedAccess` is off | Starting | Flag goes on in `tsconfig`, lanes fix their own violations, no non-null assertions and no rule disabled. | AI 2, AI 1a |
| 6 | Components that take messages, and their pass-throughs | Cut by Amr this round | React context cannot cross a server component, so a provider would remove only the 19 pass-throughs; and the item's counts were wrong: 28 files take messages and 19 forward them, not 29 and 36. | Unassigned |
| 7 | `pages.mjs` and `info.mjs` are flaky | Parked | Waits for the test phase, so a flake is not mistaken for a regression while code is moving. | Test phase |
| 8 | Four files loose beside the page folders in `components/page` | Done | Templates and the two shared modules now live in their own folders, imports and docs follow. | AI 1a |
| 9 | Numbers in `docs/restructure` are hand-written | Deprioritised | Amr's call this round: code first. | AI 2 |
| 10 | No client JS budget and no accessibility check | Parked | Both are test-phase items; the JS budget will take the WebGL chunk as one of its inputs. | Test phase |
| 11 | The committed CSS computed baseline is stale | Parked | `tests/css-computed-baseline.json.gz` cannot gate anything: main itself differs from it. Last touched at f0d1386 on 2026-12-06. The fix is a refresh plus a way for the guard to notice it has gone stale. | Test phase |
| 12 | 43 CSS literals sit off the token scales | Parked | 38 off-scale px values and 5 z-index values, measured at 22bfb7b. Retokenising them changes what the sheet computes, so they wait for a round where the pixel guard runs. The stylelint ceiling is 43 and the build fails at 44. | AI 2 |
| 13 | Comments, CommentForm and SeasonTabs carry visible copy but take no messages prop | Parked | Threading messages into those three client components is a structural change, not a copy move. The 28 strings in the four server components that already take messages moved to `i18n/en.ts` in this round; these three wait for a round that can carry the prop threading and its hydration check. | AI 2 |
