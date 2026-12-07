import { SITE, socialUrl } from "@/lib/origin";

/**
 * The application stages on the Join page: the words, the links and the order. The icon for each
 * stage lives with the component that draws it, `components/page/join/StageIcons.tsx`, keyed by `key`.
 */

/**
 * Placeholder target for the IQ test step. Amr has not built that form yet, so the
 * button points at nothing on purpose: swap this for the real link when it exists.
 */
const IQ_TEST_URL = "#iq-test";

/** A run of words, or a link inside them (opened in a new tab). */
export type StepText = string | { label: string; href: string };

export interface ApplyStep {
  key: "committee" | "apply" | "test" | "interview" | "welcome";
  title: string;
  /** One paragraph: plain text, or text with links in it. */
  text: string | StepText[];
  /** Button label and target. Stages without a link show no button at all. */
  cta?: string;
  href?: string;
}

export const applySteps: ApplyStep[] = [
  {
    key: "committee",
    title: "Find your committee",
    text: [
      "Look through the committees, read what each one needs, and pick the one that fits you. If you have a question before you apply, ask us on ",
      { label: "Discord", href: SITE.discord.invite },
      " or ",
      { label: "Instagram", href: socialUrl("Instagram") },
      " and we will answer.",
    ],
    cta: "See the committees",
    href: "#roles",
  },
  {
    key: "apply",
    title: "Apply",
    text: "Fill in the application form. It asks about your track, your work, and the part of the team you want to join.",
    cta: "Open the form",
    href: "https://tally.so/r/Ekd5V2",
  },
  {
    key: "test",
    title: "IQ test",
    text: "A set of questions you answer online, on your own, right after the form. It shows us how you work through a problem you have not seen before, and there is nothing to prepare.",
    cta: "Take the test",
    href: IQ_TEST_URL,
  },
  {
    key: "interview",
    title: "Interview",
    text: "An online interview on Google Meet. Not comfortable on camera? That is fine, tell us and we will do it as a voice meeting.",
  },
  {
    key: "welcome",
    title: "Welcome aboard",
    text: "If everything lines up, the Orpita team contacts you to confirm your place, and your journey with the team starts right away.",
  },
];
