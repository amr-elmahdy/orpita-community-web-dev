import OverviewSection from "../../shared/OverviewSection";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import SeasonsMascot from "../join/SeasonsMascot";

/** What the closing band says, and the two ways on from the record. */
export type SeasonCloseCopy = {
  title: string;
  lead: string;
  howTitle: string;
  howLead: string;
  join: { href: string; label: string };
  how: { href: string; label: string };
};

/** The end of the record: one band with the two ways on, in place of the two closing boxes. */
export default function SeasonClose({ copy }: { copy: SeasonCloseCopy }) {
  return (
    <OverviewSection className="sn-band sn-close" labelledBy="sn-close-title">
      <SeasonsMascot />
      <h2 id="sn-close-title">{copy.title}</h2>
      <p className="sn-close-lead">{copy.lead}</p>
      <div className="sn-close-actions">
        <Button variant="primary" href={copy.join.href}>
          {copy.join.label} <Arrow />
        </Button>
        <Button variant="secondary" href={copy.how.href}>
          {copy.how.label} <Arrow />
        </Button>
      </div>
      <h3 className="sn-close-how-title">{copy.howTitle}</h3>
      <p className="sn-close-how">{copy.howLead}</p>
    </OverviewSection>
  );
}
