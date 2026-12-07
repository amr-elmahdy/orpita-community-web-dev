import type { ReactNode } from "react";
import WorkArt from "@/components/shared/WorkArt";

/** Numbers, icons and the shared illustration for each phase. The words live in i18n/. */
export interface Phase {
  num: string;
  upcoming?: boolean;
  icon: ReactNode;
  extra: ReactNode;
}

export const glassDefs: ReactNode = (
  <defs>
    <linearGradient id="work-glass-fill" x1="0" x2="1" y1="0" y2="1">
      <stop stopColor="#dfcff5" stopOpacity=".11"></stop>
      <stop offset=".46" stopColor="#ac95c7" stopOpacity=".055"></stop>
      <stop offset="1" stopColor="#9a85b7" stopOpacity=".025"></stop>
    </linearGradient>
    <linearGradient id="work-glass-edge" x1="0" x2=".8" y1="0" y2="1">
      <stop stopColor="#e2cff6" stopOpacity=".4"></stop>
      <stop offset=".45" stopColor="#d7c3eb" stopOpacity=".16"></stop>
      <stop offset="1" stopColor="#c3acd9" stopOpacity=".1"></stop>
    </linearGradient>
  </defs>
);

export const phases: Phase[] = [
  {
    num: "01",
    icon: (
      <svg aria-hidden="true" className="tab-icon" viewBox="0 0 20 20">
        <path d="m7 5 5 5-5 5"></path>
      </svg>
    ),
    extra: <WorkArt />,
  },
  {
    num: "02",
    icon: (
      <svg aria-hidden="true" className="tab-icon" viewBox="0 0 20 20">
        <path d="m7 5 5 5-5 5"></path>
      </svg>
    ),
    extra: <WorkArt />,
  },
  {
    num: "03",
    upcoming: true,
    icon: (
      <svg aria-hidden="true" className="tab-icon" viewBox="0 0 20 20">
        <path d="m7 5 5 5-5 5"></path>
      </svg>
    ),
    extra: <WorkArt />,
  },
];
