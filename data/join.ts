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
    blurb: "You turn ideas into something playable: gameplay systems, UI, and the small fixes that make a build feel good in the hand.",
    minimum: "You can build a small feature on your own, or you are learning and can put in the time.",
  },
  {
    key: "game-artist",
    label: "Game Artist",
    blurb: "You make the look of our games: characters, environments, UI art and the polish that makes a game read at a glance.",
    minimum: "You draw in any tool you like, and you want to finish real work with a team.",
  },
  {
    key: "game-designer",
    label: "Game Designer",
    blurb: "You shape what the player does and why it is fun: rules, levels, pacing, and how a jam idea becomes a small finished game.",
    minimum: "You play a lot of games and can explain what makes them work.",
  },
  {
    key: "audio",
    label: "Audio Producer",
    blurb: "You make the sound: effects, music and the mix that players feel before they notice it.",
    minimum: "You work in any DAW, or you are learning sound and want real projects to practise on.",
  },
  {
    key: "hr",
    label: "HR",
    blurb: "You look after the team: onboarding, who is active, and the small things that keep every committee running.",
    minimum: "You are organised and comfortable talking to people you have not met yet.",
  },
  {
    key: "media",
    label: "Media & Marketing",
    blurb: "You run our channels: posts, videos, and coverage of the jams, launches and the season itself.",
    minimum: "You can write a clear post or cut a short video, and you like posting regularly.",
  },
  {
    key: "pr",
    label: "PR",
    blurb: "You build the relationships outside the community: partners, universities, clubs and press.",
    minimum: "You are comfortable reaching out to people and following up until they answer.",
  },
  {
    key: "pm",
    label: "Project Management",
    blurb: "You keep projects on schedule: scope, tasks, deadlines and the check-ins that keep a team moving.",
    minimum: "You are organised and can keep track of several people’s work at once.",
  },
];

export const faqs: Faq[] = [
  {
    q: "Do I need experience to join?",
    a: "No. A passion for games is enough, and you do not need a technical background. You learn inside your committee during the season.",
  },
  {
    q: "Is this paid?",
    a: "Not for now. The work is voluntary and unpaid while the community builds toward a stable income. If you need paid work right now, this may not be the right timing, and that is completely fine.",
  },
  {
    q: "Is it remote?",
    a: "Yes. There is no office and the work is fully remote. If you are in Alexandria, we sometimes meet in person.",
  },
  {
    q: "How much time does it take?",
    a: "It changes with the committee and the week. Your lead tells you what the season expects before you start, so you decide with real numbers in front of you.",
  },
  {
    q: "Can I apply for more than one committee?",
    a: "Apply for the committee you want most. If you are torn between two, say so in the application and we will look at both.",
  },
  {
    q: "What if I miss the season start?",
    a: "You can apply at any time. An application that arrives after the season starts is kept for the next one, so you are first in line.",
  },
  {
    q: "When does the next season start?",
    a: "Season 3 starts on 15 January 2027.",
  },
];
