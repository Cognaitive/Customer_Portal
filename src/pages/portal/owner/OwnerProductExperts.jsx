import { Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { PortalCard } from "../../../components/portal/PortalShell";
import StaffNameWithRecommendation, {
  staffRecommendationText,
} from "../../../components/portal/StaffProductRecommendation";
import { getStaff, listProducts, setProductExpertStaff } from "../../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";

export default function OwnerProductExperts() {
  const state = useBoutiqueStore();
  const products = listProducts();
  const salesStaff = state.staff.filter((s) => s.role === "staff");

  return (
    <PortalCard title="Product specialists">
      <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-3">
        Staff view (name + product they show)
      </p>
      <ul className="space-y-3 mb-8">
        {salesStaff.map((s) => (
          <li
            key={s.id}
            className="rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3"
          >
            <StaffNameWithRecommendation staffId={s.id} name={s.name} staffCode={s.staffCode} inline={false} />
          </li>
        ))}
      </ul>
      <p className="text-sm text-neutral-500 font-medium mb-6">
        One recommended staff member per model — shown to floor staff when they transfer a customer. Update anytime;
        staff see the live mapping on customer profiles.
      </p>
      <div className="overflow-x-auto -mx-1">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
              <th className="pb-3 pr-4">Product</th>
              <th className="pb-3 pr-4">Model / SKU</th>
              <th className="pb-3">Recommended staff</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {products.map((p) => {
              const expert = getStaff(p.expertStaffId);
              return (
                <tr key={p.id}>
                  <td className="py-4 pr-4">
                    <span className="text-[10px] font-black text-gold uppercase tracking-wider block">{p.brand}</span>
                    <span className="font-bold text-neutral-900">{p.title}</span>
                  </td>
                  <td className="py-4 pr-4 font-mono text-xs text-neutral-600">{p.sku}</td>
                  <td className="py-4">
                    <label className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <Sparkles className="w-4 h-4 text-gold shrink-0 hidden sm:block" />
                      <select
                        className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-bold text-neutral-800 min-w-[200px]"
                        value={p.expertStaffId || ""}
                        onChange={(e) => {
                          setProductExpertStaff(p.id, e.target.value);
                          const next = getStaff(e.target.value);
                          toast.success(
                            next ? `${next.name} is now specialist for ${p.brand}` : "Specialist cleared"
                          );
                        }}
                      >
                        <option value="">Not set</option>
                        {salesStaff.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.staffCode})
                          </option>
                        ))}
                      </select>
                      {expert ? (
                        <span className="text-[10px] font-semibold text-neutral-500 max-w-xs">
                          Listed on {expert.name} as: {staffRecommendationText(expert.id) || "—"}
                        </span>
                      ) : null}
                    </label>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PortalCard>
  );
}