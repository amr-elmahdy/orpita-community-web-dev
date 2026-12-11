/**
 * The application stages on the Join page: the words, the links and the order. The icon for each
 * stage lives with the component that draws it, `components/page/join/StageIcons.tsx`, keyed by `key`.
 */

/** A run of words, or a link inside them (opened in a new tab). */
export type StepText = string | { label: string; href: string };

export interface ApplyStep {
  key: "committee" | "apply" | "test" | "interview" | "welcome";
  title: string;
  /** One paragraph: plain text, or text with links in it. */
  text: string | StepText[];
}

export const applySteps: ApplyStep[] = [
  {
    key: "committee",
    title: "Find your committee",
    text: "Pick the role that fits you. Half of them need no technical background, so there is a place for you either way.",
  },
  {
    key: "apply",
    title: "Apply",
    text: "One form. It asks about your track, your work, and which part of the team you want to join.",
  },
  {
    key: "test",
    title: "IQ test",
    text: "A few questions you answer on your own right after the form. Nothing to prepare and nothing to study.",
  },
  {
    key: "interview",
    title: "Interview",
    text: "A short online call on Google Meet. Not comfortable on camera? We can do it as a voice meeting.",
  },
  {
    key: "welcome",
    title: "Welcome aboard",
    text: "If it all lines up, we confirm your place and you start your season with your team.",
  },
];
