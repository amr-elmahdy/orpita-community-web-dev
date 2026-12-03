import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

/**
 * Placeholder target for the IQ test step. Amr has not built that form yet, so the
 * button points at nothing on purpose: swap this for the real link when it exists.
 */
const IQ_TEST_URL = "#iq-test";

/** One stage of the application, with the icon Lucide draws for it. */
export interface ApplyStep {
  key: string;
  title: string;
  text: ReactNode;
  /** Button label and target. Stages without a link show no button at all. */
  cta?: string;
  href?: string;
  icon: ReactNode;
}

const stroke = {
  "aria-hidden": true,
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.6,
  viewBox: "0 0 24 24",
};

export const applySteps: ApplyStep[] = [
  {
    key: "committee",
    title: "Find your committee",
    text: (
      <>
        Look through the committees, read what each one needs, and pick the one that fits
        you. If you have a question before you apply, ask us on{" "}
        <a href={SITE.social.discord} target="_blank" rel="noopener noreferrer">
          Discord
        </a>{" "}
        or{" "}
        <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer">
          Instagram
        </a>{" "}
        and we will answer.
      </>
    ),
    cta: "See the committees",
    href: "#roles",
    icon: (
      <svg {...stroke}>
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </svg>
    ),
  },
  {
    key: "apply",
    title: "Apply",
    text: "Fill in the application form. It takes under five minutes, and you can apply at any time before Season 3 starts.",
    cta: "Open the form",
    href: "https://tally.so/r/Ekd5V2",
    icon: (
      <svg {...stroke}>
        <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
        <path d="M14 2v5a1 1 0 0 0 1 1h5" />
        <path d="M10 9H8" />
        <path d="M16 13H8" />
        <path d="M16 17H8" />
      </svg>
    ),
  },
  {
    key: "test",
    title: "IQ test",
    text: "A short set of questions you answer online, on your own, right after the form. It shows us how you work through a problem you have not seen before, and there is nothing to prepare.",
    cta: "Take the test",
    href: IQ_TEST_URL,
    icon: (
      <svg {...stroke}>
        <path d="M12 18V5" />
        <path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4" />
        <path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294" />
        <path d="M17.996 5.125a4 4 0 0 1 2.526 5.77" />
        <path d="M18 18a4 4 0 0 0 2-7.465" />
        <path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517" />
        <path d="M6 18a4 4 0 0 1-2-7.465" />
        <path d="M6.004 5.125a4 4 0 0 0-2.526 5.77" />
      </svg>
    ),
  },
  {
    key: "interview",
    title: "Quick interview",
    text: "A short online interview on Google Meet, about ten minutes. Not comfortable on camera? That is fine, tell us and we will do it as a voice meeting.",
    icon: (
      <svg {...stroke}>
        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
        <rect x="2" y="6" width="14" height="12" rx="2" />
      </svg>
    ),
  },
  {
    key: "welcome",
    title: "Welcome aboard",
    text: "If everything lines up, the Orpita team contacts you to confirm your place, and your journey with the team starts right away.",
    icon: (
      <svg {...stroke}>
        <path d="m11 17 2 2a1 1 0 1 0 3-3" />
        <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
        <path d="m21 3 1 11h-2" />
        <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
        <path d="M3 4h8" />
      </svg>
    ),
  },
];
