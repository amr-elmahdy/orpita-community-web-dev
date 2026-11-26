import type { Block } from "@/content/types";

/** Renders the content blocks of a game or article page. */
export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "text":
            return (
              <section className="cp-block glass" key={i}>
                <h2 className="cp-h2">{b.heading}</h2>
                {b.quote && <blockquote className="cp-quote">{b.quote}</blockquote>}
                {b.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {b.list && (
                  <ul className="cp-list">
                    {b.list.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                )}
              </section>
            );
          case "cards":
            return (
              <section className="cp-block" key={i}>
                <h2 className="cp-h2">{b.heading}</h2>
                <ul className="cp-cards">
                  {b.items.map((c) => (
                    <li className="glass" key={c.title}>
                      <h3>{c.title}</h3>
                      <p>{c.text}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "gallery":
            return (
              <section className="cp-block" key={i}>
                <h2 className="cp-h2">{b.heading}</h2>
                <ul className="cp-gallery">
                  {b.images.map((img) => (
                    <li key={img.src}>
                      <img src={img.src} width={img.width} height={img.height} alt={img.alt} loading="lazy" />
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "figures":
            return (
              <div className="cp-figures" key={i}>
                {b.images.map((img) => (
                  <figure className="cp-figure" key={img.src}>
                    <img src={img.src} width={img.width} height={img.height} alt={img.alt} loading="lazy" />
                    {img.caption && <figcaption>{img.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            );
          case "keys":
            return (
              <section className="cp-block glass" key={i}>
                <h2 className="cp-h2">{b.heading}</h2>
                <ul className="cp-keys">
                  {b.items.map((k) => (
                    <li key={k.key}>
                      <kbd>{k.key}</kbd>
                      <span>{k.action}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "stats":
            return (
              <section className="cp-block glass" key={i}>
                <h2 className="cp-h2">{b.heading}</h2>
                <ul className="cp-stats">
                  {b.items.map((s) => (
                    <li key={s.label}>
                      <b>{s.value}</b>
                      <span>{s.label}</span>
                    </li>
                  ))}
                </ul>
                {b.note && <p className="cp-note">{b.note}</p>}
              </section>
            );
          case "quotes":
            return (
              <section className="cp-block glass" key={i}>
                <h2 className="cp-h2">{b.heading}</h2>
                {b.items.map((q) => (
                  <blockquote className="cp-quote" key={q.who}>
                    {q.text}
                    <small>{q.who}</small>
                  </blockquote>
                ))}
                {b.note && <p className="cp-note">{b.note}</p>}
              </section>
            );
          case "team":
            return (
              <section className="cp-block glass" key={i}>
                <h2 className="cp-h2">{b.heading}</h2>
                <div className="cp-team">
                  {b.groups.map((g) => (
                    <div key={g.title}>
                      <h3>{g.title}</h3>
                      <ul>
                        {g.people.map((p) => (
                          <li key={p.name}>
                            {p.name}
                            {p.role && <small>{p.role}</small>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {b.note && <p className="cp-note">{b.note}</p>}
              </section>
            );
        }
      })}
    </>
  );
}
