/** The role list for the Join page: two groups, one short line on what each role is for. */
import { roles } from "../../shared/roles";
import RoleIcon from "../../shared/RoleIcon";
import type { Locale } from "@/i18n/config";

/** The two paths someone can join on. The labels are the site's own role order, 4 and 4. */
const GROUPS: Record<Locale, { head: string; from: number; to: number }[]> = {
  en: [
    { head: "Make the games", from: 0, to: 4 },
    { head: "Run the community", from: 4, to: 8 },
  ],
  ar: [
    { head: "بنعمل الألعاب", from: 0, to: 4 },
    { head: "بندير المجتمع", from: 4, to: 8 },
  ],
};

export default function RoleGroups({
  locale,
  labels,
  newTag,
  blurbs,
}: {
  locale: Locale;
  labels: string[];
  newTag: string;
  /** One sentence per role, in the same order as the labels. */
  blurbs: string[];
}) {
  return (
    <div className="wg">
      {GROUPS[locale].map((group) => (
        <div className="wg-group" key={group.head}>
          <h3 className="wg-head">{group.head}</h3>
          <ul className="wg-list roles-grid">
            {labels.slice(group.from, group.to).map((label, i) => {
              const index = group.from + i;
              const role = roles[index];
              if (!role) return null;
              return (
                <li className="wg-card" key={label}>
                  <RoleIcon role={role} newTag={newTag} />
                  <span className="wg-name">{label}</span>
                  <span className="wg-blurb">{blurbs[index]}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
