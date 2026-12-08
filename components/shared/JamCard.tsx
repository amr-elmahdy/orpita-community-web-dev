/** One jam a season entered: the jam's own badge, its name, what was entered and how it placed. */
export interface JamRow {
  name: string;
  entry: string;
  result: string;
  image: { src: string; width: number; height: number };
}

export default function JamCard({ jam }: { jam: JamRow }) {
  return (
    <article className="sn-jam glass">
      <img src={jam.image.src} width={jam.image.width} height={jam.image.height} alt="" loading="lazy" decoding="async" />
      <div className="sn-jam-body">
        <b>{jam.name}</b>
        <span className="sn-jam-entry">{jam.entry}</span>
        <span className="sn-jam-result">{jam.result}</span>
      </div>
    </article>
  );
}
