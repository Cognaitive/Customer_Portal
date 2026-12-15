import { Link } from "react-router-dom";
import { getStaff } from "../../mock/boutiqueStore";

/** Short name link to staff profile — use inside customer cards (stop propagation). */
export default function StaffProfileLink({ staffId, className = "" }) {
  const s = getStaff(staffId);
  if (!s) return <span className="text-neutral-500">—</span>;
  if (s.role === "owner") {
    return (
      <span className={`font-semibold text-neutral-800 ${className}`}>
        {s.name} <span className="text-neutral-400 font-medium">({s.staffCode})</span>
      </span>
    );
  }
  return (
    <Link
      to={`/staff/team/${staffId}`}
      onClick={(e) => e.stopPropagation()}
      className={`font-semibold text-neutral-900 hover:text-gold underline-offset-2 hover:underline ${className}`}
    >
      {s.name}
      <span className="text-neutral-400 font-medium no-underline"> ({s.staffCode})</span>
    </Link>
  );
}