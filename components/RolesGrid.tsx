import { roles } from "@/data/roles";

export default function RolesGrid() {
  return (
    <div className="roles-grid">
      {roles.map((role) => (
        <div className="role" data-new={String(role.isNew)} key={role.label}>
          <span className="role-icon">
            {role.icon}
            {role.isNew && <small className="role-new">New</small>}
          </span>
          <span className="role-label">{role.label}</span>
        </div>
      ))}
    </div>
  );
}
