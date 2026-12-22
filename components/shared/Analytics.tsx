"use client";
/**
 * Anonymous first-party analytics: a random visitor id in localStorage (no personal data,
 * no fingerprint), pageviews, clicks on [data-track] elements, and time on page.
 * Events go to the Firestore `analytics` collection; only the owner can read them (rules).
 * Firebase is imported lazily after idle so it never blocks first paint.
 */
import { useEffect } from "react";

type Event = { type: string; path: string; lang: string; vid: string; track?: string; dur?: number };

export default function Analytics({ locale }: { locale: string }) {
  useEffect(() => {
    if (location.pathname.includes("/admin")) return;
    let vid = localStorage.getItem("orpita-vid");
    if (!vid) {
      vid = crypto.randomUUID();
      localStorage.setItem("orpita-vid", vid);
    }
    const path = location.pathname;
    const queue: Event[] = [{ type: "pageview", path, lang: locale, vid }];
    let sent = false;
    const flush = async () => {
      if (!queue.length) return;
      const batch = queue.splice(0);
      try {
        const [{ app }, fs] = await Promise.all([import("@/lib/firebase-app"), import("firebase/firestore")]);
        const db = fs.getFirestore(app());
        await Promise.all(batch.map((e) => fs.addDoc(fs.collection(db, "analytics"), { ...e, createdAt: fs.serverTimestamp() })));
      } catch {
        /* analytics must never break the page */
      }
    };
    const idle = window.setTimeout(() => void flush(), 2500);
    const onClick = (ev: MouseEvent) => {
      const el = (ev.target as Element).closest?.("[data-track]");
      if (!el) return;
      queue.push({ type: "click", path, lang: locale, vid: vid!, track: el.getAttribute("data-track") || "unknown" });
      void flush();
    };
    const start = Date.now();
    const onHide = () => {
      if (sent || document.visibilityState !== "hidden") return;
      sent = true;
      queue.push({ type: "session", path, lang: locale, vid: vid!, dur: Math.min(3600, Math.round((Date.now() - start) / 1000)) });
      void flush();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearTimeout(idle);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [locale]);
  return null;
}
