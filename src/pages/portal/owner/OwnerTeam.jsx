import toast from "react-hot-toast";
import { PortalCard } from "../../../components/portal/PortalShell";
import { updateStaffCode } from "../../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";

export default function OwnerTeam() {
  const { staff } = useBoutiqueStore();

  return (
    <PortalCard title="Staff codes">
      <p className="text-sm text-neutral-500 font-medium mb-6">
        Each sale records the staff code of whoever closed the watch (mock until IMS sync).
      </p>
      <ul className="space-y-3">
        {staff.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-neutral-100 bg-neutral-50 p-4">
            <div className="flex-1 min-w-[140px]">
              <p className="text-sm font-bold text-neutral-900">{s.name}</p>
              <p className="text-xs text-neutral-500">{s.email} · {s.role}</p>
            </div>
            <input
              className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-black tracking-widest uppercase w-28"
              defaultValue={s.staffCode}
              onBlur={(e) => {
                updateStaffCode(s.id, e.target.value);
                toast.success("Code saved");
              }}
            />
          </li>
        ))}
      </ul>
    </PortalCard>
  );
}