import { Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { PortalCard } from "../../../components/portal/PortalShell";
import {
  getBrandExpertStaffId,
  getStaff,
  listBrandCatalog,
  setBrandExpertStaff,
} from "../../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";

export default function OwnerProductExperts() {
  const state = useBoutiqueStore();
  const catalog = listBrandCatalog();
  const salesStaff = state.staff.filter((s) => s.role === "staff");

  return (
    <PortalCard title="Product specialists">
      <p className="text-sm text-neutral-500 font-medium mb-6">
        One recommended staff member per <span className="font-bold text-neutral-700">brand</span> (every model in that
        catalog). Floor staff see this when transferring a customer — e.g. all Tissot → one specialist, all Citizen →
        another.
      </p>
      <div className="overflow-x-auto -mx-1">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
              <th className="pb-3 pr-4">Brand</th>
              <th className="pb-3 pr-4">Models in catalog</th>
              <th className="pb-3">Recommended staff</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {catalog.map(({ brand, modelCount }) => (
              <tr key={brand}>
                <td className="py-4 pr-4">
                  <span className="text-lg font-black text-gold uppercase tracking-wider">{brand}</span>
                </td>
                <td className="py-4 pr-4 text-neutral-600 font-semibold tabular-nums">
                  {modelCount} {modelCount === 1 ? "model" : "models"}
                </td>
                <td className="py-4">
                  <label className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-gold shrink-0" />
                    <select
                      className="rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-bold text-neutral-800 min-w-[200px]"
                      value={getBrandExpertStaffId(brand) || ""}
                      onChange={(e) => {
                        setBrandExpertStaff(brand, e.target.value);
                        const next = getStaff(e.target.value);
                        toast.success(
                          next ? `${next.name} is now specialist for ${brand}` : `${brand} specialist cleared`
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
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalCard>
  );
}