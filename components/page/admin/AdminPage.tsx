"use client";
/** Owner-only analytics dashboard. Reads are restricted in firestore.rules to the owner
 * Google account; this page is noindex and linked from nowhere. */
import { useState } from "react";

type Row = { type: string; path: string; lang: string; vid: string; track?: string; dur?: number };

export default function AdminPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const load = async () => {
    try {
      const [{ app }, auth, fs] = await Promise.all([
        import("@/lib/firebase-app"),
        import("firebase/auth"),
        import("firebase/firestore"),
      ]);
      const a = auth.getAuth(app());
      await a.authStateReady();
      if (!a.currentUser || a.currentUser.isAnonymous) {
        await auth.signInWithPopup(a, new auth.GoogleAuthProvider());
      }
      const db = fs.getFirestore(app());
      const snap = await fs.getDocs(fs.query(fs.collection(db, "analytics"), fs.orderBy("createdAt", "desc"), fs.limit(5000)));
      setRows(snap.docs.map((d) => d.data() as Row));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const count = (fn: (r: Row) => boolean) => rows?.filter(fn).length ?? 0;
  const tally = (fn: (r: Row) => string | undefined) => {
    const m = new Map<string, number>();
    rows?.forEach((r) => { const k = fn(r); if (k) m.set(k, (m.get(k) ?? 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
  };
  const sessions = rows?.filter((r) => r.type === "session" && r.dur) ?? [];
  const avg = sessions.length ? Math.round(sessions.reduce((s, r) => s + (r.dur ?? 0), 0) / sessions.length) : 0;
  return (
    <main style={{ padding: "120px 24px 80px", maxWidth: 900, margin: "0 auto" }}>
      <h1>Orpita analytics</h1>
      {!rows && <button className="btn" onClick={load}>Sign in with Google and load</button>}
      {error && <p role="alert">{error}</p>}
      {rows && (
        <>
          <p>Pageviews: {count((r) => r.type === "pageview")} · Unique visitors: {new Set(rows.map((r) => r.vid)).size} · Avg time on page: {avg}s · Arabic: {count((r) => r.lang === "ar")} · English: {count((r) => r.lang === "en")}</p>
          <h2>Button clicks</h2>
          <ul>{tally((r) => (r.type === "click" ? r.track : undefined)).map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul>
          <h2>Top pages</h2>
          <ul>{tally((r) => (r.type === "pageview" ? r.path : undefined)).map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul>
        </>
      )}
    </main>
  );
}
