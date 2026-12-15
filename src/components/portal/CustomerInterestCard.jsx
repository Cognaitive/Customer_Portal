import { Lightbulb } from "lucide-react";
import { PortalCard } from "./PortalShell";
import { buildCustomerInterestInsight } from "../../utils/customerInterest";
import { getState } from "../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../mock/useBoutiqueStore";

export default function CustomerInterestCard({ customerId }) {
  useBoutiqueStore();
  const insight = buildCustomerInterestInsight(customerId, getState());

  return (
    <PortalCard title="Interest suggestion">
      <div className="flex gap-3">
        <Lightbulb className="w-5 h-5 text-gold shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-neutral-900">{insight.message}</p>
          {insight.avgPaid ? (
            <p className="text-xs text-neutral-500 mt-1 font-medium">
              Typical spend (purchases): ₹{insight.avgPaid.toLocaleString("en-IN")}
            </p>
          ) : null}
          {insight.topBrands.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {insight.topBrands.map((r) => (
                <li
                  key={r.brand}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[10px] font-bold text-neutral-700"
                >
                  {r.brand}
                  <span className="text-neutral-400 font-medium ml-1.5">
                    {r.purchases > 0 ? `${r.purchases} bought` : `${r.views} viewed`}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </PortalCard>
  );
}