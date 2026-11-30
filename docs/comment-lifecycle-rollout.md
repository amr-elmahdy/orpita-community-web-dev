# Comment lifecycle: staged rollout, not released

## What changes

- One rating per anonymous UID per game, one comment per UID per game or article. Clearing storage still creates a different recognized visitor.
- One reaction document per UID per comment, with one value: like or dislike. Switching and undo use a transaction, read the actual saved reaction, and move both counters by the exact delta.
- A recognized visitor's visible comment is always loaded separately and placed first.
- Owner-only edits of display name/text/avatar. Each successful edit increments `version` and atomically creates `history/{newVersion}` with the complete previous document and a server time.
- Delete is a confirmation step followed by `hidden:true`, also with a prior-version history snapshot. No document is deleted. After a delete the same UID can post a new comment: the same UID-keyed document turns visible again with new text (it must differ from the hidden text, so the old comment cannot be restored), with a history snapshot of the hidden version. At most one visible comment per UID per page. The old text stays in history. Likes and dislikes on the document carry over so reaction documents stay consistent. Hidden original content is still stored, readable by its owner and privileged administration, not other visitors.
- History can be created only with the matching owner change and exact prior snapshot. No client, including owner, can read/update/delete history. Admin credentials can review it.
- Public comment reads require `hidden == false` in the query. Imported comments remain readable after backfill, but are not editable by anonymous users.
- Ratings now require atomic aggregate linkage in both directions; legacy aggregate fields are frozen, not removed. Permission errors no longer falsely mean 'already rated'.

## Approval required before release

The default preview leaves `NEXT_PUBLIC_COMMENT_LIFECYCLE` OFF. It does not claim that editing/article comments are active. Rules and indexes are staged in this dev repo only. The hosting workflow deploys hosting, not rules/indexes.

Approve all these steps together before execution:

1. Non-destructive admin backfill for existing game/article comments: add `hidden:false` only if missing, preserve any existing true value; add integer `version:0` if missing. Preserve every other field and every document. Inventory first. No previous versions from before the feature can be reconstructed.
2. Provision the staged `firestore.indexes.json` indexes and wait until ready. The hidden-filtered top-liked, top-disliked and random queries need these combinations.
3. Coordinated client/rules rollout: rebuild the preview with `NEXT_PUBLIC_COMMENT_LIFECYCLE=true` and release the reviewed rules during a controlled window. Old open tabs use unfiltered queries and will be rejected by the secure new rules, so they need a refresh. Do not roll back to public-read rules after hidden comments exist, since that would expose stored hidden text.
4. Validate public queries, fresh anonymous comment, prior recognized owner, imported comments, edit history, soft delete and reaction changes. Prefer local/test data; owner approval is needed before making test content on the real project. No App Check enforcement changes are included.

## Test evidence

`tests/comment-lifecycle-rules.mjs` uses a local demo Firestore emulator. 75 checks passed against staged rules, including valid/invalid ratings, immutable legacy values, atomic links, game/article parity, duplicate/extra/invalid fields, like/switch/undo, inflated counters, owner/history forgery, no-history updates, private immutable history, hidden-text direct-read denial for public and other authenticated users, hard-delete denial, tombstone re-creation and unhide denial.

`tests/comment-lifecycle-ui.mjs` uses Auth + Firestore emulators and the actual Next development client with the flag enabled. Verified article post, own-first, like/switch/undo, edit, soft-delete, and tombstone recognition on reload. No real Firebase writes. Start the development app on port 4320 with demo project config, `NEXT_PUBLIC_FIREBASE_EMULATOR=1`, and `NEXT_PUBLIC_COMMENT_LIFECYCLE=true` inside the emulator run.

## Rules access budget

Conservative call-site count without assuming cache savings: rating aggregate at most 5 (own vote before/after plus aggregate exists/get/getAfter), rating create 3, comment create 1 rating read, owner edit/delete 3 history accesses, history create 7 parent accesses, reaction check at most 6 (vote exists/get before and after, parent get/getAfter). Each normal two-write operation stays below 10 accesses per write and 20 per batch, including short-circuit branches. Repeated accesses can be cached, but the budget does not depend on that. The emulator accepted every normal transaction. Do not treat this as permission for arbitrarily large multi-comment batches.

Reference: https://firebase.google.com/docs/firestore/security/rules-conditions
