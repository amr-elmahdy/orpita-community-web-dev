import { SITE } from "@/lib/origin";
import type { Locale } from "@/i18n/config";

/** Copy for the Join page: the role lines, the showcase, the socials and the FAQ. */

export interface Faq {
  q: string;
  a: string;
}

/** One sentence per role, in the order the i18n labels list them, for the Join page's role cards.
    Each runs onto a second line and stops there at every width, down to 320px.
    Purpose only: no activities, no tools, no numbers, nothing that changes from season to season. */
export const roleBlurbs: Record<Locale, string[]> = {
  en: [
  "Takes what the team makes and turns it into a game that runs and plays.",
    "Decides how a game looks, from the characters to the art on screen.",
    "Shapes what the player does and why, and sets the idea the team builds toward.",
    "Owns the sound of a game, from the effects to the music and the mix.",
    "Looks after the people, so the community stays a place worth joining.",
    "Tells people what the community made, and brings new players in.",
    "Connects Orpita outward, and builds ties beyond the community it already has.",
    "Keeps projects moving and unblocked, and holds the plan together.",
  ],
  ar: [
    "بياخد اللي الفريق عمله ويحوله للعبة شغالة وتتلعب.",
    "مسؤول عن شكل اللعبة، من الشخصيات لحد آخر بيكسل على الشاشة.",
    "بيقرر اللاعب هيعمل إيه وليه، وبيحط الفكرة اللي الفريق كله بيبني عليها.",
    "مسؤول عن صوت اللعبة، من المؤثرات للمزيكا والميكس.",
    "بيهتم بالناس، عشان المجتمع يفضل مكان يستاهل تنضم له.",
    "بيوري الناس إحنا عملنا إيه، وبيجيب لعيبة جداد يجربوا.",
    "بيفتح أبواب بره المجتمع، وبيبني علاقات مع جامعات ومجتمعات تانية.",
    "ماسك الخطة وبيخلي الشغل ماشي من غير ما يعطّل.",
  ],
};

/** The socials the Join page sends questions to, read from the site's own list in lib/origin,
    so a profile that changes there changes here too. */
export const JOIN_SOCIALS = {
  discord: SITE.discord.invite,
};

/** The games the Join page shows as proof of the work. Slugs only: the card, the numbers and
    the jam record all come from content/games, the same source the games pages read. */
export const showcaseGames: string[] = ["the-last-lantern", "catastrophe", "rewind"];

export const faqs: Record<Locale, Faq[]> = {
  en: [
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
    q: "How old do I need to be?",
    a: "You need to be 13 or older to comment or join the Discord server. If you are under 18, you take part in events with a guardian's consent.",
  },
  {
    q: "Not ready to apply yet?",
    a: "Come hang out on our Discord first. Meet the community, see the games, and apply when the timing feels right.",
  },
  {
    q: "When does the next season start?",
    a: "Season 3 starts on 15 January 2027.",
  },
  ],
  ar: [
    {
      q: "محتاج خبرة عشان أنضم؟",
      a: "لأ. شغفك بالألعاب كفاية، ومش محتاج خلفية تقنية. هتتعلم جوه لجنتك طول السيزون.",
    },
    {
      q: "ده شغل بفلوس؟",
      a: "مش دلوقتي. الشغل تطوعي دلوقتي، لحد ما نقدر ندفع للناس. لو محتاج شغل بفلوس حالياً، ممكن التوقيت ما يناسبكش، وده عادي جداً.",
    },
    {
      q: "الشغل عن بُعد؟",
      a: "أيوه. مفيش مكتب والشغل كله عن بُعد. لو إنت في إسكندرية، بنتقابل وش في وش أوقات.",
    },
    {
      q: "بياخد وقت قد إيه؟",
      a: "بيختلف حسب اللجنة والأسبوع. الليد بتاعك هيقولك السيزون محتاج إيه قبل ما تبدأ، عشان تقرر والصورة الحقيقية قدامك.",
    },
    {
      q: "الاختبار اللي بعد الفورم شكله إيه؟",
      a: "شوية أسئلة بتجاوب عليها أونلاين لوحدك، على طول بعد ما تبعت الفورم. بيورينا بتفكر إزاي في مشكلة ما شفتهاش قبل كده. مفيش حاجة تذاكرها، ما تقلقش.",
    },
    {
      q: "لازم يكون عندي كام سنة؟",
      a: "لازم يكون عندك 13 سنة أو أكتر عشان تعلق أو تنضم لسيرفر Discord. ولو عندك أقل من 18 سنة، مشاركتك في الفعاليات بتكون بموافقة ولي أمرك.",
    },
    {
      q: "لسه مش جاهز تقدم؟",
      a: "تعالى اقعد معانا على Discord الأول. اتعرف على المجتمع وشوف الألعاب، وقدم لما التوقيت يناسبك.",
    },
    {
      q: "السيزون الجاي بيبدأ إمتى؟",
      a: "سيزون 3 بيبدأ يوم 15 يناير 2027.",
    },
  ],
};
