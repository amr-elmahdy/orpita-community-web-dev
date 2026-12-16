# docs/

Written reference for the site: what it is made of, how it is checked, and what was decided. Each
file states its own scope at the top; where a page quotes measured numbers, it says which commit they
belong to. Live numbers are the ones `docs/quality.md` carries, because that page is generated from the
CSS audit and `npm run docs-quality --check` fails when it drifts.

> **Commit names in this folder.** These notes were written before the repository's history was
> rewritten on 16 December 2026. A commit named here refers to that earlier history, so the SHA no
> longer resolves on `main`; the work it describes is in the 48-commit history that replaced it.

| File | What it covers |
| --- | --- |
| `code-analysis.md` | How the tree is put together: layers, file counts, the largest files, the rules the CSS follows. A snapshot at the commit it names. |
| `code-structure.md` | Where things live, folder by folder, and what each folder owns. |
| `quality.md` | The CSS shape, generated from `styles/css-budget.json` and the audit. The only live numbers in this folder. |
| `site-map.md` | The routes the site serves, with the page table `scripts/gen-site-map.mjs` checks. |
| `launch.md` | What has to be true before a deploy, and how the deploy is run. |
| `identity-layer.md` | The second TypeScript project and the SCSS layer that restyles the built pages: what they may touch, and how to check a change did not break them. |
| `reduced-motion.md` | What stops the site's motion when the reader asks for it, the guard that proves it, and the baseline the reduced-motion stream is measured against. |
| `theme-audit.md` | The colour and theme decisions, and what each token now means. |
| `comment-lifecycle-rollout.md` | The owner-approved, one-time rollout of the comment lifecycle rules. |
| `firestore-audit-2026-11-30.md` | The Firestore rules and index audit of 30 November 2026, as measured that day. |
| `refactor-plan.md` | The restructure plan and the order the work was taken in. |
| `restructure/` | The record of the restructure itself: `README.md` for the shape and the numbers, then `components.md`, `duplicates.md`, `ownership.md` and `what-changed.md`, plus `scan-items.md`, the decision log for the scan findings. History, kept because it explains why the tree looks the way it does. |
