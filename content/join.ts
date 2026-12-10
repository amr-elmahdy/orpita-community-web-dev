/** Copy for the Join page: committees and FAQ. */

export interface Committee {
  key: string;
  label: string;
  /** One line on what the committee does across a season. */
  line: string;
  /** Three things you actually do in it. */
  points: string[];
  minimum: string;
  /** What the committee works in, or the closest honest answer. */
  tools: string;
}

export interface Faq {
  q: string;
  a: string;
}

export const committees: Committee[] = [
  {
    key: "game-dev",
    label: "Game Dev",
    line: "The committee that turns the design into something you can play: the systems underneath, the screens on top, and a build that runs on everyone's machine.",
    points: [
      "Build the systems a jam game runs on: movement, combat, scoring, saving.",
      "Put the menus, the HUD and the end screens around the game.",
      "Take the list after a playtest and get the build working again.",
    ],
    minimum: "A small feature you can build on your own, or the time to learn.",
    tools: "Unity, and Git for the project files.",
  },
  {
    key: "game-artist",
    label: "Game Artist",
    line: "The committee that decides how the games look: characters, environments and the UI art that ends up on screen.",
    points: [
      "Turn a brief from the designers into characters and environments.",
      "Draw and export the UI art: buttons, icons, frames, cursors.",
      "Keep the art consistent from the first sketch to the final export.",
    ],
    minimum: "You draw in any tool you like and want to finish real work.",
    tools: "Aseprite for sprites, Blender when something has to be 3D, and whatever you already draw in.",
  },
  {
    key: "game-designer",
    label: "Game Designer",
    line: "The committee that decides what the player actually does: the idea, the rules, and the levels the rest of the team builds.",
    points: [
      "Turn a jam theme into a playable idea: the loop, the rules, and what the player is trying to do.",
      "Block out levels and tune the pacing until someone playing for the first time gets it.",
      "Write the notes the devs and artists build from, and cut what does not fit.",
    ],
    minimum: "You play a lot of games and can say what makes them work.",
    tools: "Paper, a shared doc, and whatever you already prototype in.",
  },
  {
    key: "audio",
    label: "Audio Producer",
    line: "The committee that gives the games their sound: the effects, the music and the mix that holds both together.",
    points: [
      "Make the effects: hits, pickups, UI clicks, ambience.",
      "Write or arrange the music for a jam game.",
      "Mix it so nothing drowns out the part the player needs to hear.",
    ],
    minimum: "You work in any DAW, or you are learning sound.",
    tools: "Any DAW works. Audacity if you want a free one to start.",
  },
  {
    key: "hr",
    label: "HR",
    line: "The committee that keeps the team running: who joins, who is still active, and how each committee gets what it needs.",
    points: [
      "Onboard new members: the intro, the committee they join, and who to ask for what.",
      "Keep track of who is active in each committee.",
      "Follow up with the people who go quiet, and pass what you hear to the leads.",
    ],
    minimum: "You are organised and comfortable talking to new people.",
    tools: "Docs and a spreadsheet. Nothing specialised.",
  },
  {
    key: "media",
    label: "Media & Marketing",
    line: "The committee that tells people what we made: the posts, the videos and the coverage around jams and releases.",
    points: [
      "Write the posts that announce a jam, a release or open applications.",
      "Cut short videos and trailers from gameplay and jam footage.",
      "Cover a jam or a launch as it happens: screenshots, clips and a write-up.",
    ],
    minimum: "You can write a clear post or cut a short video.",
    tools: "Figma for layouts, and whatever you already edit video in.",
  },
  {
    key: "pr",
    label: "PR",
    line: "The committee that builds the community's relationships outside it: partners, universities, clubs and press.",
    points: [
      "Reach out to universities, clubs and game communities to find partners for what we run.",
      "Keep a conversation going until something is agreed, then hand it to the committee that runs it.",
      "Look for press and event coverage when we ship something worth talking about.",
    ],
    minimum: "You are comfortable reaching out and following up.",
    tools: "Email and the usual social inboxes. No special software.",
  },
  {
    key: "pm",
    label: "Project Management",
    line: "The committee that keeps a project moving: what is being built, who is building it, and what is blocking it.",
    points: [
      "Turn a jam theme or a season goal into a task list with an owner for each task.",
      "Track what each committee owes the others and chase the pieces that block a build.",
      "Keep the plan current when something slips, and tell the team what changed.",
    ],
    minimum: "You are organised and can track several people at once.",
    tools: "A shared task board and one doc per project.",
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
    a: "A set of questions you answer online, on your own, right after you send the form. It shows us how you work through a problem you have not seen before. There is nothing to study for it.",
  },
  {
    q: "When does the next season start?",
    a: "Season 3 starts on 15 January 2027.",
  },
];
