import type { GameCredits } from "@/content/types";
import type { Locale } from "@/i18n/config";

const copy = {
  en: { title: "Credits", teamByRole: "Team by role" },
  ar: { title: "مين عمل اللعبة", teamByRole: "الفريق حسب الدور" },
};

/** أدوار الكريديتس بالعربي؛ أسماء الناس بتفضل إنجليزي زي ما هي. */
const AR_WORDS: Record<string, string> = {
  CEO: "CEO",
  "Community Founder": "مؤسس المجتمع",
  Head: "هيد",
  "Vice Head": "نائب الهيد",
  Lead: "ليد",
  "Game Design": "تصميم اللعبة",
  "Game design": "تصميم اللعبة",
  "Game Art": "فن اللعبة",
  "Game art": "فن اللعبة",
  "Game Development": "تطوير اللعبة",
  "Game development": "تطوير اللعبة",
  Audio: "الصوت",
  "Game audio": "صوت اللعبة",
  Development: "التطوير",
  Art: "الفن",
  "Design, story and audio": "التصميم والحكاية والصوت",
  "Music and sound effects": "المزيكا والمؤثرات الصوتية",
};

/**
 * Team credits: CEO on top, then one column per role. Columns sit side by side (never stacked):
 * they scroll sideways on phones and tablets and fill the width on large screens.
 */
export default function Credits({ credits, locale = "en" }: { credits: GameCredits; locale?: Locale }) {
  const t = copy[locale];
  const word = (value: string) => (locale === "ar" ? (AR_WORDS[value] ?? value) : value);
  return (
    <section className="gp-credits" aria-labelledby="gp-credits-title">
      <div className="wrap">
        <h2 id="gp-credits-title">{t.title}</h2>
        {credits.ceo && (
          <div className="gp-credits-ceo">
            <small>{word(credits.ceo.title)}</small>
            <b>{credits.ceo.name}</b>
            {credits.ceo.note && <span>{word(credits.ceo.note)}</span>}
          </div>
        )}
        <ul className="gp-credits-cols" tabIndex={0} aria-label={t.teamByRole}>
          {credits.groups.map((g) => (
            <li key={g.role}>
              <h3>{word(g.role)}</h3>
              <ul>
                {g.people.map((p) => (
                  <li key={p.name}>
                    <span>{p.name}</span>
                    {p.rank && <em className="gp-rank">{word(p.rank)}</em>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
