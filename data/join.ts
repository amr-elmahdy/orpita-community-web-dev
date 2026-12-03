/** Copy for the Join page: committees and FAQ. */

export interface Committee {
  key: string;
  label: string;
  blurb: string;
  minimum: string;
}

export interface Faq {
  q: string;
  a: string;
}

export const committees: Committee[] = [
  {
    key: "game-dev",
    label: "Game Dev",
    blurb: "You turn ideas into something playable: gameplay systems, UI and the fixes that make a build feel good.",
    minimum: "A small feature you can build on your own, or the time to learn.",
  },
  {
    key: "game-artist",
    label: "Game Artist",
    blurb: "You make the look of our games: characters, environments and UI art.",
    minimum: "You draw in any tool you like and want to finish real work.",
  },
  {
    key: "game-designer",
    label: "Game Designer",
    blurb: "You shape what the player does and why it is fun: rules, levels and pacing.",
    minimum: "You play a lot of games and can say what makes them work.",
  },
  {
    key: "audio",
    label: "Audio Producer",
    blurb: "You make the sound: effects, music and the mix players feel before they notice it.",
    minimum: "You work in any DAW, or you are learning sound.",
  },
  {
    key: "hr",
    label: "HR",
    blurb: "You look after the team: onboarding, who is active, and what keeps each committee running.",
    minimum: "You are organised and comfortable talking to new people.",
  },
  {
    key: "media",
    label: "Media & Marketing",
    blurb: "You run our channels: posts, videos and coverage of the jams and launches.",
    minimum: "You can write a clear post or cut a short video.",
  },
  {
    key: "pr",
    label: "PR",
    blurb: "You build the relationships outside the community: partners, universities, clubs and press.",
    minimum: "You are comfortable reaching out and following up.",
  },
  {
    key: "pm",
    label: "Project Management",
    blurb: "You keep projects on schedule: scope, tasks, deadlines and the check-ins in between.",
    minimum: "You are organised and can track several people at once.",
  },
];

export const faqs: Faq[] = [
  {
    q: "Do I need experience to join?",
    a: "No. A passion for games is enough, and you do not need a technical background. You learn inside your committee during the season.",
  },
  {
    q: "Is this paid?",
    a: "Not for now. The work is voluntary and unpaid until the community can support paid roles. If you need paid work right now, this may not be the right timing, and that is completely fine.",
  },
  {
    q: "Is it remote?",
    a: "Yes. There is no office and the work is fully remote. If you are in Alexandria, we sometimes meet in person.",
  },
  {
    q: "How much time does it take?",
    a: "It varies by committee and by week. Your lead tells you what the season expects before you start, so you decide with the real picture in front of you.",
  },
  {
    q: "What is the IQ test like?",
    a: "A short set of questions you answer online, on your own, right after you send the form. It shows us how you work through a problem you have not seen before. There is nothing to study for it.",
  },
  {
    q: "When does the next season start?",
    a: "Season 3 starts on 15 January 2027.",
  },
];
