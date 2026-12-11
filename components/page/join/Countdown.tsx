"use client";

import { useEffect, useState } from "react";
import { SEASON_START } from "@/content/seasons";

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
export default function Countdown() {
  const [left, setLeft] = useState<ReturnType<typeof remaining> | null>(null);
  useEffect(() => {
    setLeft(remaining());
    const id = window.setInterval(() => setLeft(remaining()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const units = [
    { key: "days", value: left ? String(left.days) : "--", label: "Days" },
    { key: "hours", value: left ? two(left.hours) : "--", label: "Hours" },
    { key: "minutes", value: left ? two(left.minutes) : "--", label: "Minutes" },
    { key: "seconds", value: left ? two(left.seconds) : "--", label: "Seconds" },
  ];
  return (
    <div className="jn-clock" role="timer" aria-label="Time left until applications for Season 3 close">
      {units.map((u) => (
        <div className={`jn-unit jn-${u.key}`} key={u.key}>
          <b dir="ltr">{u.value}</b>
          <span>{u.label}</span>
        </div>
      ))}
    </div>
  );
}
