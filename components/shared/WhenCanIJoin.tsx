/**
 * When can I join Orpita: three ways in. One shared block, rendered on the Home page and on the
 * About page inside the same "Who can join?" section, directly above the join button.
 *
 * The three images under public/images/when/ are temporary placeholders drawn in the site's own
 * palette; they are decorative, so the alt text stays empty and the card text carries the meaning.
 */
import type { Messages } from "@/i18n";

const SHOTS = [
  "/images/when/season-3.webp",
  "/images/when/team-finder.webp",
  "/images/when/game-jam.webp",
];

export default function WhenCanIJoin({ messages }: { messages: Messages }) {
  const t = messages.how;
  return (
    <section className="when-join" aria-labelledby="when-join-title">
      <div className="when-join-head">
        <h3 className="section-title" id="when-join-title">
          {t.whenTitle}
        </h3>
        <p>{t.whenText}</p>
      </div>
      <ul className="when-join-grid">
        {t.whenCards.map((card, i) => (
          <li className="when-card" key={card.title}>
            <div className="when-card-media">
              <img src={SHOTS[i]} alt="" width={1200} height={675} loading="lazy" />
            </div>
            <div className="when-card-body">
              <h4>
                {card.title}
                {card.note ? <span>{card.note}</span> : null}
              </h4>
              <p>{card.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
