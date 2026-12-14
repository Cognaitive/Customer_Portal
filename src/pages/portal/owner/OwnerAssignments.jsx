import { Link } from "react-router-dom";
import { UserCog } from "lucide-react";
import toast from "react-hot-toast";
import { PortalCard } from "../../../components/portal/PortalShell";
import { staffSelectOptionLabel } from "../../../components/portal/StaffProductRecommendation";
import { assignStaff, getStaff } from "../../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";

export default function OwnerAssignments() {
  const { customers, staff } = useBoutiqueStore();
  const salesStaff = staff.filter((s) => s.role === "staff");

  const onAssign = (customerId, staffId) => {
    assignStaff(customerId, staffId || null);
    toast.success("Assignment updated (mock)");
  };

  return (
    <PortalCard title="Assign staff to customers">
      <p className="text-sm text-neutral-500 font-medium mb-2">
        Owner picks who assists each walk-in. Staff can still hand off during a visit (logged on visit history).
      </p>
      <p className="text-sm font-medium mb-6">
        <Link to="/owner/product-experts" className="text-gold font-bold hover:underline">
          Product specialists
        </Link>
        <span className="text-neutral-500">
          {" "}
          — set one expert per watch; staff see recommendations when transferring customers.
        </span>
      </p>
      <ul className="space-y-4">
        {customers.map((c) => (
          <li
            key={c.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-neutral-200 p-5 bg-white"
          >
            <div>
              <p className="text-[10px] font-black text-gold uppercase tracking-[0.2em]">{c.registrationNumber}</p>
              <p className="text-sm font-bold text-neutral-900 mt-1">{c.name}</p>
              <p className="text-xs text-neutral-500 font-medium">{c.phone}</p>
            </div>
            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-neutral-400 shrink-0">
              <UserCog className="w-4 h-4" />
              Assigned
              <select
                className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold text-neutral-800 min-w-[160px]"
                value={c.assignedStaffId || ""}
                onChange={(e) => onAssign(c.id, e.target.value)}
              >
                <option value="">Unassigned</option>
                {salesStaff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {staffSelectOptionLabel(s.id)}
                  </option>
                ))}
              </select>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-neutral-400 font-medium">
        Current mapping uses: {customers.map((c) => `${c.name} → ${getStaff(c.assignedStaffId)?.name || "—"}`).join(" · ")}
      </p>
    </PortalCard>
  );
}