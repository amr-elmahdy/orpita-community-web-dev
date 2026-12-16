/** Grid of community roles with an optional "new" tag. */
import { roles } from "./roles";
import RoleIcon from "./RoleIcon";

export default function RolesGrid({ labels, newTag }: { labels: string[]; newTag: string }) {
  return (
    <div className="roles-grid">
      {roles.map((role, i) => (
        <div className="role" data-new={String(role.isNew)} key={labels[i]}>
          <RoleIcon role={role} newTag={newTag} />
          <span className="role-label">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
