import { Sparkles } from "lucide-react";
import { getStaff } from "../../mock/boutiqueStore";
import { staffRecommendationText } from "./StaffProductRecommendation";

export function ExpertStaffLabel({ staffId }) {
  const s = getStaff(staffId);
  if (!s) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-gold">
      <Sparkles className="w-3 h-3" />
      {s.name}
    </span>
  );
}

/** Shown when staff picks a product to transfer / show. */
export default function ProductExpertHint({
  product,
  currentStaffId,
  onTransferToExpert,
}) {
  if (!product?.expertStaffId) {
    return (
      <p className="text-xs text-neutral-500 font-medium">
        No specialist set for <span className="font-semibold">{product.brand}</span> — owner can assign one per brand.
      </p>
    );
  }
  const expert = getStaff(product.expertStaffId);
  if (!expert) return null;

  if (product.expertStaffId === currentStaffId) {
    return (
      <p className="text-xs text-neutral-600 font-medium">
        You are the recommended specialist for the entire{" "}
        <span className="font-bold">{product.brand}</span> catalog.
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <p className="text-xs font-medium text-neutral-800">
        <span className="font-black uppercase text-[10px] text-gold tracking-wider block mb-1">Recommended to show</span>
        Transfer to <span className="font-bold">{expert.name}</span> ({expert.staffCode})
        {staffRecommendationText(expert.id) ? (
          <span className="text-neutral-600"> · Shows {staffRecommendationText(expert.id)}</span>
        ) : null}{" "}
        for <span className="font-semibold">{product.brand}</span> (all models)
      </p>
      {onTransferToExpert ? (
        <button
          type="button"
          onClick={() => onTransferToExpert(product.expertStaffId, expert)}
          className="shrink-0 rounded-lg bg-black px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white hover:bg-neutral-800"
        >
          Transfer to {expert.staffCode}
        </button>
      ) : null}
    </div>
  );
}