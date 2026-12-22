/**
 * Seasons of Orpita Community, as the Seasons page shows them.
 *
 * A season is one run of the community: the committees train, then the team takes the work into
 * jams. The dates below come from public sources only:
 * - Season 1: founding in May 2025 (site and the "1 year in orbit" post), closed with the Training
 *   of Trainers certificates on 8 September 2025 (Orpita's public LinkedIn post).
 * - Season 2: the call for members opened on 1 February 2026 (Orpita's and Amr's public LinkedIn
 *   posts), closed with the best-members post on 4 November 2026.
 * - Season 3: starts 15 January 2027 (Amr, 28 Nov 2026; also on the Join page countdown).
 *
 * Months are shown, not exact days, because the public posts give the call and the closing, not a
 * "season begins" announcement. Counts are the ones already published on the site; nothing is estimated.
 *
 * People:
 * - Season 1's board is as Amr listed it (30 Nov 2026). Season 2 and 3 use the current team board
 *   from content/team.ts (resolved in SeasonsPage).
 * - Season 2's best members: the 4 Nov 2026 post names 9 members, but the names live in poster
 *   images we could not verify. PENDING AMR: he sends the 9 names, they go into `best` below and
 *   the section appears. Never photos, names only (his standing rule).
 */

import type { Locale } from "@/i18n/config";
import { roleAr, seasonTwoHeads } from './team';

type SeasonState = "closed" | "upcoming";

interface SeasonGame {
  /** Slug in content/index.ts, so the card links to the game page. */
  slug: string;
  /** One line on what the game was made for. */
  note: string;
}

interface SeasonJam {
  name: string;
  /** The entry Orpita put in, by title. */
  entry: string;
  result: string;
  /** Jam logo under /images/jams/, shown on the jam card. */
  image: { src: string; width: number; height: number };
}

interface SeasonPartner {
  name: string;
  note: string;
}

interface SeasonPoster {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

interface SeasonBoardMember {
  name: string;
  role: string;
  /** When empty, the card is a monogram, never a photo. */
  photo?: string;
  alt?: string;
  linkedin?: string;
}

export interface SeasonEntry {
  number: 1 | 2 | 3;
  state: SeasonState;
  /** When the season ran, or when it starts. */
  range: string;
  /** Small chip beside the season number. */
  badge: string;
  tagline: string;
  summary: string;
  /** Extra lines for a season that has no games or jams yet. */
  notes: string[];
  /** Members that season, as Amr stated it ("22", "48+"). Undefined when not known. */
  members?: string;
  poster?: SeasonPoster;
  /** Historical board. Undefined means the current team board (content/team.ts). */
  board?: SeasonBoardMember[];
  /** Extra board members on top of the current team board (e.g. heads who left before S3). */
  boardExtra?: SeasonBoardMember[];
  /** Best members of the season. Poster cards come from the posters Amr sent; empty keeps the section hidden. */
  best: { name: string; note?: string; track?: string; poster?: string }[];
  games: SeasonGame[];
  jams: SeasonJam[];
  partners: SeasonPartner[];
  /** Slugs of the articles tagged with this season in content/index.ts. */
  articles: string[];
}

/** Season 3 start: 15 January 2027, 00:00 Cairo time (22:00 UTC the day before). Shared with the Join countdown. */
export const SEASON_START = Date.UTC(2027, 0, 14, 22, 0, 0);

/** Newest first: the page opens on the season people are asking about. */
const seasonsEn: SeasonEntry[] = [
  {
    number: 3,
    state: "upcoming",
    range: "Starts 15 January 2027",
    badge: "Next",
    tagline: "Train, jam, and now build our own games",
    summary:
      "Season 3 keeps the pattern and adds a third step. Committees train, the team takes the work into jams, and for the first time the season also builds original Orpita games with no jam clock running.",
    notes: [
      "Build beyond the jam: original Orpita games, new in Season 3.",
      "Two committees join the eight: PR and Project Management.",
      "Joining opens at the season start. The Join page says so the moment it does.",
    ],
    best: [],
    board: [],
    games: [],
    jams: [],
    partners: [],
    articles: [],
  },
  {
    number: 2,
    state: "closed",
    range: "Feb 2026 - Nov 2026",
    badge: "Closed",
    tagline: "The year Orpita went public",
    summary:
      "Season 2 is where Orpita stopped being a small circle. 48+ members trained in committees, ran our own jam as practice, then entered three jams in one year and shipped four games. Partnerships with FCAI-CU and two other partners ran alongside.",
    notes: [],
    members: "48+",
    poster: {
      src: "/images/story/orpita-recruitment-announcement.webp",
      width: 700,
      height: 900,
      alt: "The Season 2 call for members poster",
      caption: "The post that opened Season 2, February 2026",
    },
    boardExtra: seasonTwoHeads.en,
    best: [
      { name: "Mayar Mohammed", track: "Game Artist", poster: "/images/seasons/best/s2-mayar-mohammed.webp" },
      { name: "Esraa Anas", track: "Game Artist", poster: "/images/seasons/best/s2-esraa-anas.webp" },
      { name: "Bassam Tello", track: "Game Artist", poster: "/images/seasons/best/s2-bassam-tello.webp" },
      { name: "Kerolos Nabil", track: "Game Developer", poster: "/images/seasons/best/s2-kerolos-nabil.webp" },
      { name: "Lama Ahmad", track: "Game Designer + Game Artist", poster: "/images/seasons/best/s2-lama-ahmad.webp" },
      { name: "Omar Tantawy", track: "Game Developer", poster: "/images/seasons/best/s2-omar-tantawy.webp" },
      { name: "Maya Ahmad", track: "Game Designer + Audio Producer", poster: "/images/seasons/best/s2-maya-ahmad.webp" },
      { name: "Rewan Abdallah", track: "Human Resources", poster: "/images/seasons/best/s2-rewan-abdallah.webp" },
      { name: "Jana Hamdy", track: "Game Designer + Audio Producer", poster: "/images/seasons/best/s2-jana-hamdy.webp" },
    ],
    games: [
      { slug: "rewind", note: "Made in the community's own mini game jam" },
      { slug: "the-last-lantern", note: "Made for GMTK Game Jam 2026" },
      { slug: "catastrophe", note: "Made for Brackeys Game Jam 2026.2" },
      { slug: "final-notice", note: "Made for the Spooktober visual novel jam" },
    ],
    jams: [
      {
        name: "Orpita Mini Game Jam 2026",
        entry: "Rewind",
        result: "The team's own jam, run as training before GMTK",
        image: { src: "/images/jams/orpita.webp", width: 135, height: 132 },
      },
      {
        name: "GMTK Game Jam 2026",
        entry: "The Last Lantern",
        result: "#569 of 10,000+ entries, around the top 5.5%",
        image: { src: "/images/jams/gmtk-2026.webp", width: 166, height: 132 },
      },
      {
        name: "Brackeys Game Jam 2026.2",
        entry: "Catastrophe",
        result: "Top 11% of more than 2,300 games, #46 in Visuals",
        image: { src: "/images/jams/brackeys-2026-2.webp", width: 168, height: 132 },
      },
      {
        name: "Spooktober VN Jam 2026",
        entry: "Final Notice",
        result: "Story top 40%, Cinematography top 42.9%, Music top 43.1%",
        image: { src: "/images/jams/spooktober-2026.webp", width: 235, height: 132 },
      },
    ],
    partners: [
      { name: "Paradox Team", note: "A joint game design project about space science and games" },
      { name: "FCAI-CU Game Development Club", note: "Community Partner of their Game Jam 3" },
      { name: "Reflections of Her", note: "A joint live stream on Discord" },
    ],
    articles: ["orpita-mini-game-jam-2026", "gmtk-game-jam-2026", "brackeys-game-jam-2026-2", "fcai-gd-club-jam-3"],
  },
  {
    number: 1,
    state: "closed",
    range: "May 2025 - Sep 2025",
    badge: "Closed",
    tagline: "22 people, one jam, a shape that stuck",
    summary:
      "Orpita started in May 2025 with 22 volunteers learning in the open. Season 1 set the pattern every season since has followed: train inside a track, then prove it in a jam. It closed with Training of Trainers certificates in September 2025.",
    notes: [],
    members: "22",
    poster: {
      src: "/images/story/season-1-training-certificates-poster.webp",
      width: 800,
      height: 746,
      alt: "The Training of Trainers certificates poster that closed Season 1",
      caption: "The certificates that closed Season 1, September 2025",
    },
    board: [
      {
        name: "Amr Elmahdy",
        role: "Founder, Head of Game Design",
        photo: "/images/team/amr-elmahdy.webp",
        alt: "Amr Elmahdy, Founder, Head of Game Design",
        linkedin: "https://www.linkedin.com/in/amrelmahdy001",
      },
      {
        name: "Maryam Ayman",
        role: "Head of HR",
        photo: "/images/team/maryam-ayman.webp",
        alt: "Maryam Ayman, Head of HR",
      },
      {
        name: "Esraa Adel",
        role: "Head of Game Art",
        photo: "/images/team/esraa-adel.webp",
        alt: "Esraa Adel, Head of Game Art",
      },
      { name: "Youssef Amr", role: "Head of Game Dev", photo: "/images/team/youssef-amr.webp", alt: "Youssef Amr's profile icon, a hunter's hat" },
    ],
    best: [],
    games: [{ slug: "one-more-day", note: "Made in under 96 hours for GMTK Game Jam 2025" }],
    jams: [
      {
        name: "GMTK Game Jam 2025",
        entry: "One More Day",
        result: "The community's first jam entry",
        image: { src: "/images/jams/gmtk-2025.webp", width: 166, height: 132 },
      },
    ],
    partners: [],
    articles: ["gmtk-game-jam-2025"],
  },
];

/** Arabic copy per season number; names, game/jam titles and images stay as they are. */
const seasonAr: Record<number, Pick<SeasonEntry, "range" | "badge" | "tagline" | "summary" | "notes">> = {
  3: {
    range: "بيبدأ 15 يناير 2027",
    badge: "الجاي",
    tagline: "اتدرب، ادخل جامز، ودلوقتي ابني ألعابنا إحنا",
    summary:
      "سيزون 3 بيكمل على نفس النمط وبيزود خطوة تالتة. اللجان بتتدرب، والفريق بياخد الشغل لجامز، ولأول مرة السيزون هيبني كمان ألعاب Orpita أصلية من غير ساعة جام شغالة.",
    notes: [
      "ابني بره الجام: ألعاب Orpita أصلية، جديدة في سيزون 3.",
      "لجنتين جداد بيكملوا التمانية: علاقات عامة وإدارة مشاريع.",
      "التقديم مفتوح دلوقتي وبيقفل مع بداية السيزون يوم 15 يناير 2027.",
    ],
  },
  2: {
    range: "من فبراير لنوفمبر 2026",
    badge: "خلص",
    tagline: "السنة اللي Orpita طلعت فيها للناس",
    summary:
      "سيزون 2 هو اللي Orpita بطلت فيه تبقى دايرة صغيرة. أكتر من 48 عضو اتدربوا في لجان، عملنا الجام بتاعنا كتدريب، وبعدين دخلنا تلات جامز في سنة واحدة وطلعنا أربع ألعاب. وشراكات مع FCAI-CU وشريكين تانيين كانت ماشية على جنب.",
    notes: [],
  },
  1: {
    range: "من مايو لسبتمبر 2025",
    badge: "خلص",
    tagline: "22 واحد، جام واحد، وشكل ثبت",
    summary:
      "Orpita بدأت في مايو 2025 بعدد 22 متطوع بيتعلموا على المكشوف. سيزون 1 حط النمط اللي كل سيزون بعده مشي عليه: اتدرب جوه تراك، وبعدين اثبت نفسك في جام. وخلص بشهادات تدريب المدربين (Training of Trainers) في سبتمبر 2025.",
    notes: [],
  },
};

const posterAr: Record<number, { alt: string; caption: string }> = {
  2: { alt: "بوستر دعوة الانضمام لسيزون 2", caption: "البوست اللي فتح سيزون 2، فبراير 2026" },
  1: {
    alt: "بوستر شهادات تدريب المدربين اللي قفل سيزون 1",
    caption: "الشهادات اللي قفلت سيزون 1، سبتمبر 2025",
  },
};

const gameNoteAr: Record<string, string> = {
  rewind: "اتعملت في الجام الصغير بتاع المجتمع نفسه",
  "the-last-lantern": "اتعملت عشان GMTK Game Jam 2026",
  catastrophe: "اتعملت عشان Brackeys Game Jam 2026.2",
  "final-notice": "اتعملت لجام Spooktober للفيجوال نوفل",
  "one-more-day": "اتعملت في أقل من 96 ساعة عشان GMTK Game Jam 2025",
};

const jamResultAr: Record<string, string> = {
  "Orpita Mini Game Jam 2026": "الجام بتاع الفريق نفسه، اتعمل كتدريب قبل GMTK",
  "GMTK Game Jam 2026": "المركز 569 من أكتر من 10 آلاف لعبة، يعني من أعلى 5.5٪",
  "Brackeys Game Jam 2026.2": "من أعلى 11٪ من أكتر من 2300 لعبة، والمركز 46 في الشكل والفن",
  "Spooktober VN Jam 2026": "من أعلى 40٪ في القصة، و42.9٪ في التصوير، و43.1٪ في المزيكا",
  "GMTK Game Jam 2025": "أول مشاركة للمجتمع في جام",
};

const partnerNoteAr: Record<string, string> = {
  "Paradox Team": "مشروع تصميم ألعاب مشترك عن علوم الفضاء والألعاب",
  "FCAI-CU Game Development Club": "شريك مجتمع في Game Jam 3 بتاعهم",
  "Reflections of Her": "لايف سوا على Discord",
};

const trackAr: Record<string, string> = {
  "Game Artist": "فنان ألعاب",
  "Game Developer": "مطور ألعاب",
  "Game Designer + Game Artist": "مصمم ألعاب + فنان ألعاب",
  "Game Designer + Audio Producer": "مصمم ألعاب + منتج صوت",
  "Human Resources": "موارد بشرية",
};

/** Board alts that are not just "name, role" in English. */
const boardAltAr: Record<string, string> = {
  "Youssef Amr": "أيقونة Youssef Amr الشخصية، قبعة صياد",
};

const localizeSeason = (s: SeasonEntry): SeasonEntry => ({
  ...s,
  ...seasonAr[s.number],
  poster: s.poster ? { ...s.poster, ...posterAr[s.number] } : s.poster,
  board: s.board?.map((m) => {
    const role = roleAr[m.role] ?? m.role;
    return { ...m, role, alt: m.alt ? (boardAltAr[m.name] ?? `${m.name}، ${role}`) : m.alt };
  }),
  boardExtra: s.boardExtra ? seasonTwoHeads.ar : s.boardExtra,
  best: s.best.map((b) => ({ ...b, track: b.track ? (trackAr[b.track] ?? b.track) : b.track })),
  games: s.games.map((g) => ({ ...g, note: gameNoteAr[g.slug] ?? g.note })),
  jams: s.jams.map((j) => ({ ...j, result: jamResultAr[j.name] ?? j.result })),
  partners: s.partners.map((partner) => ({ ...partner, note: partnerNoteAr[partner.name] ?? partner.note })),
});

export const seasons: Record<Locale, SeasonEntry[]> = {
  en: seasonsEn,
  ar: seasonsEn.map(localizeSeason),
};
