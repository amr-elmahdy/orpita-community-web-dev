// Imports the public itch.io comments for one game (--game=<slug>, default the-last-lantern) into Firestore.
//   node scripts/import-itch-comments.mjs           dry run: prints what would be written, writes nothing
//   node scripts/import-itch-comments.mjs --write   writes (needs admin credentials, e.g. GOOGLE_APPLICATION_CREDENTIALS)
// Safe to re-run: each comment has a fixed id (itch-<post id>) and is created only if it does not exist yet.
import fs from "node:fs";
const write = process.argv.includes("--write");
const arg = process.argv.find((a) => a.startsWith("--game="));
const SLUG = arg ? arg.slice(7) : "the-last-lantern";
const file = SLUG === "the-last-lantern" ? "itch-comments.json" : `itch-comments-${SLUG}.json`;
const rows = JSON.parse(fs.readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8"));
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const docs = rows.map((c) => ({
  id: "itch-" + c.id.replace(/^post-/, ""),
  data: { name: c.name, text: c.text, avatar: c.avatar, source: c.source, likes: c.likes, dislikes: 0, r: hash(c.id), createdAt: new Date(c.date.replace(" ", "T") + "Z"), ...(c.thread ? { thread: c.thread, threaded: true } : {}) },
}));
if (!write) {
  for (const d of docs) console.log(`${d.id}\t${d.data.source}\t+${d.data.likes}\t${d.data.name}\t${d.data.avatar}\t${d.data.text.length} chars${d.data.thread ? `\t thread of ${d.data.thread.length}` : ""}`);
  const likes = docs.reduce((a, d) => a + d.data.likes, 0);
  console.log(`DRY RUN: ${docs.length} comments, ${likes} likes total, nothing written.`);
  process.exit(0);
}
const admin = (await import("firebase-admin")).default;
admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || "orpita-community" });
const db = admin.firestore();
let made = 0, skipped = 0, patched = 0;
for (const d of docs) {
  try {
    await db.doc(`games/${SLUG}/comments/${d.id}`).create({ ...d.data, createdAt: admin.firestore.Timestamp.fromDate(d.data.createdAt) });
    made++;
  } catch (e) {
    if (e.code === 6) skipped++; else throw e;
  }
}
// Keep the team conversation fields in sync with the data file (only `text`, `thread` and `threaded` are touched; likes and votes are never changed).
// Comments without replies get both fields removed, which also corrects any earlier wrong attachment.
for (const d of docs) {
  await db.doc(`games/${SLUG}/comments/${d.id}`).update(
    d.data.thread
      ? { text: d.data.text, thread: d.data.thread, threaded: true }
      : { text: d.data.text, thread: admin.firestore.FieldValue.delete(), threaded: admin.firestore.FieldValue.delete() },
  );
  patched++;
}
console.log(`WRITE DONE: created ${made}, already existed ${skipped}, synced threads on ${patched}.`);
// Read back what is stored and print the reply counts per comment.
const snap = await db.collection(`games/${SLUG}/comments`).where("source", "in", ["itch_page", "itch_jam"]).get();
let withThread = 0, msgs = 0, team = 0;
const lines = [];
snap.forEach((s) => {
  const t = s.data().thread;
  if (t?.length) { withThread++; msgs += t.length; team += t.filter((x) => x.team).length; lines.push(`${s.data().name}: ${t.length} (${t.filter((x) => x.team).length} team)`); }
});
console.log(`STORED: ${snap.size} imported comments, ${withThread} with replies, ${msgs} reply messages, ${team} from Orpita Community`);
console.log(lines.sort().join("\n"));
