import { getExpertProductsForStaff, getStaff } from "../../mock/boutiqueStore";
import { cn } from "../../utils/cn";

/** Short label for product recommendation chips. */
export function productRecommendationLabel(product) {
  if (!product) return "";
  return `${product.brand} — ${product.title}`;
}

export function staffRecommendationText(staffId) {
  const products = getExpertProductsForStaff(staffId);
  if (products.length === 0) return null;
  return products.map((p) => productRecommendationLabel(p)).join(" · ");
}

/** Staff name + code with product recommendation beside / below. */
export default function StaffNameWithRecommendation({
  staffId,
  name,
  staffCode,
  className,
  inline = true,
}) {
  const rec = staffRecommendationText(staffId);
  const displayName = name || getStaff(staffId)?.name || "—";
  const code = staffCode || getStaff(staffId)?.staffCode;

  return (
    <span className={cn("text-sm", className)}>
      <span className="font-bold text-neutral-900">{displayName}</span>
      {code ? <span className="text-neutral-500 font-medium"> ({code})</span> : null}
      {rec ? (
        <span
          className={cn(
            "text-[10px] font-semibold text-gold",
            inline ? "ml-2" : "block mt-1"
          )}
        >
          <span className="font-black uppercase tracking-wider text-neutral-400 mr-1">Shows:</span>
          {rec}
        </span>
      ) : (
        <span className={cn("text-[10px] text-neutral-400 italic", inline ? "ml-2" : "block mt-0.5")}>
          No product assigned
        </span>
      )}
    </span>
  );
}

export function staffSelectOptionLabel(staffId) {
  const s = getStaff(staffId);
  if (!s) return "";
  const rec = staffRecommendationText(staffId);
  if (!rec) return `${s.name} (${s.staffCode})`;
  const short =
    rec.length > 48 ? `${rec.slice(0, 46)}…` : rec;
  return `${s.name} (${s.staffCode}) — ${short}`;
}