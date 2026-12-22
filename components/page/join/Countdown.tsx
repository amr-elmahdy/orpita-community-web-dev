"use client";

import { useEffect, useState } from "react";
import { SEASON_START } from "@/content/seasons";
import type { Locale } from "@/i18n/config";

function remaining() {
  const total = Math.floor(Math.max(0, SEASON_START - Date.now()) / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const two = (n: number) => String(n).padStart(2, "0");

/** Live countdown to the application deadline. Shows dashes until the first client tick. */
const COPY: Record<Locale, { units: [string, string, string, string]; plural?: [string, string, string, string]; aria: string }> = {
  en: {
    units: ["Days", "Hours", "Minutes", "Seconds"],
    aria: "Time left until applications for Season 3 close",
  },
  ar: { units: ["يوم", "ساعة", "دقيقة", "ثانية"], plural: ["أيام", "ساعات", "دقايق", "ثواني"], aria: "الوقت اللي فاضل على قفل التقديم لسيزون 3" },
};

export default function Countdown({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const [left, setLeft] = useState<ReturnType<typeof remaining> | null>(null);
  useEffect(() => {
    setLeft(remaining());
    const id = window.setInterval(() => setLeft(remaining()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const label = (i: number, n: number | undefined) => (copy.plural && n !== undefined && n !== 1 ? copy.plural[i] : copy.units[i]);
  const units = [
    { key: "days", value: left ? String(left.days) : "--", label: label(0, left?.days) },
    { key: "hours", value: left ? two(left.hours) : "--", label: label(1, left?.hours) },
    { key: "minutes", value: left ? two(left.minutes) : "--", label: label(2, left?.minutes) },
    { key: "seconds", value: left ? two(left.seconds) : "--", label: label(3, left?.seconds) },
  ];
  return (
    <div className="jn-clock" role="timer" aria-label={copy.aria}>
      {units.map((u) => (
        <div className={`jn-unit jn-${u.key}`} key={u.key}>
          <b dir="ltr">{u.value}</b>
          <span>{u.label}</span>
        </div>
      ))}
    </div>
  );
}
