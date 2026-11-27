/** Grid of community roles with an optional "new" tag. */
import { roles } from "@/data/roles";

export default function RolesGrid({ labels, newTag }: { labels: string[]; newTag: string }) {
  return (
    <div className="roles-grid">
      {roles.map((role, i) => (
        <div className="role" data-new={String(role.isNew)} key={labels[i]}>
          <span className="role-icon">
            {role.icon}
            {role.isNew && <small className="role-new">{newTag}</small>}
          </span>
          <span className="role-label">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
