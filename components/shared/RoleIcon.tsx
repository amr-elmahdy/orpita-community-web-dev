import type { Role } from "./roles";

/**
 * One role's icon, with its "new" tag when the role has one. The roles grid and the Join page's
 * grouped list draw it the same way, so it is written once here.
 *
 * The closing CTA's role rail is not this: it draws a different wrapper (orp-role), no tag and a
 * label inside, so it keeps its own markup.
 */
export default function RoleIcon({ role, newTag }: { role: Role; newTag: string }) {
  return (
    <span className="role-icon">
      {role.icon}
      {role.isNew && <small className="role-new">{newTag}</small>}
    </span>
  );
}
