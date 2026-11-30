# Firestore rules audit, 30 November 2026

## Scope and source

Read the active Firebase release through a read-only GitHub Actions job. No rules, data, Auth users or enforcement settings were changed.

Active ruleset: `projects/orpita-community/rulesets/9bfac603-f5f2-49c3-80d7-ce05fac6ed11`.
SHA-256: `63b8af07f0213380fbf71c17e5eef829599b11a8acd209926f83c01bbc58afb6`, matching the hosted repository's `firestore.rules`.
Read audit: https://github.com/amr-elmahdy/orpita-community-web-dev/actions/runs/46437894296

The dev repository's rules file differs from this active ruleset. In particular, dev has counter-checked undo/switch logic for comment votes, but the active rules do not. Do not deploy one over the other without reviewing the whole diff.

## What is already enforced

- Rating documents are keyed by the authenticated UID under the game path. They are create-only, with no client update/delete. All five scores must be integers 1 to 5; extra fields and non-server timestamps are rejected.
- An aggregate change requires a new rating from that UID in the same atomic operation and exact count/sum changes.
- Game comments are keyed by UID and require an existing rating. Display name: 1 to 40 characters; text: 1 to 400; whitespace-only names/text are rejected. Avatar: integer 0 to 7. The source, total, initial counters, random ordering value and timestamp are validated. Content edits/deletes are denied.
- Comment votes are keyed by UID beneath the comment. Active rules permit one create, with value 1 or -1 and a server timestamp. Incrementing a comment counter requires the corresponding new vote.
- Own rating/vote lookups are allowed, but listing or reading another UID's guard is denied.
- No client fingerprint, visitor hash or device registry is used.

## Findings and proposed fixes, NOT deployed

1. **Article comments cannot work with active rules.** The UI writes `articles/{slug}/comments/...`, but active rules only cover games. Add a separately validated article-comment path if article comments should be live. Do not require a game rating for an article.
2. **Comment vote undo/switch UI conflicts with active rules.** Client code supports removing/changing a vote, while active rules deny update/delete. Choose the intended behavior: preserve one-shot votes and adjust UI, or approve the dev counter-matched undo/switch rules after tests. Rating and comment content should remain create-only either way.
3. **A guard can be created without its matching aggregate/counter update.** Both rating and comment-vote guard creates are accepted alone. This cannot inflate totals, but it can leave a stranded guard that prevents that account voting normally. Require the reverse atomic link too. Preserve the exact counter deltas in both directions.
4. **Legacy aggregate fields are writable during a valid rating.** The allowed-key list includes old `n`, `n_story`, and `s_*` fields without keeping them unchanged. A valid new rating can alter them. Freeze existing legacy fields with a changed-key whitelist for current aggregate fields; do not delete legacy data.
5. **Permission errors are not proof of an earlier rating.** `RateForm` currently labels any permission-denied failure as already rated. Future App Check failures or stricter rules could show a false message. Verify the current account's vote before showing that state, or show a neutral failure.
6. **Hidden comments are hidden only in presentation.** Public read rules still expose them through direct database reads. Do not promise confidentiality or deletion when only `hidden: true` is set. Tightening this needs matching queries and a decision about imported/legacy documents.

## Document-access budget

The active rules remain within the limit even without assuming caching: rating aggregate evaluation makes at most 7 document-access calls (one before-existence check, one after-existence check, five after-reads of the rating); its rating create makes 0. Comment create makes at most 2. Comment counter update makes at most 3; its vote create makes 0. A normal two-write operation is therefore also below the batch limit of 20. Re-test the proposed reverse-link checks and undo/switch flow before release.

## Tests

Run `tests/firestore-audit.mjs` with `RULES_PATH` pointing to the audited hosted rules, not the differing dev rules. Local Firestore emulator tests against the exact hosted rules whose hash matches the active release: 25 checks passed. Covered valid atomic rating/comment/like, duplicates, ranges, extra fields, ownership, name/text limits, blank values, forged total/source, content edits, and the admitted gaps above. No test wrote to the real database.

Reference for atomic validation and limits: https://firebase.google.com/docs/firestore/security/rules-conditions
