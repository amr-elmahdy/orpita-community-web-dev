/** One partnership a season ran: who it was with, and what it was. */
export default function PartnerCard({ name, note }: { name: string; note: string }) {
  return (
    <article className="sn-partner glass">
      <b>{name}</b>
      <span>{note}</span>
    </article>
  );
}
