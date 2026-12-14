import { useState } from "react";
import { PortalCard } from "../../../components/portal/PortalShell";
import OwnerBackLink, { formatInr, formatWhen } from "../../../components/portal/OwnerBackLink";
import { buildOwnerReport } from "../../../mock/ownerReport";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";
import { cn } from "../../../utils/cn";

const TABS = [
  { id: "purchased", label: "Purchased" },
  { id: "viewed", label: "Viewed only (no purchase)" },
];

export default function OwnerCustomersDashboard() {
  const [tab, setTab] = useState("purchased");
  const state = useBoutiqueStore();
  const report = buildOwnerReport(state);

  return (
    <div className="space-y-6">
      <OwnerBackLink />
      <p className="text-sm text-neutral-600 font-medium">
        Full customer picture — buyers with line-by-line sales, or walk-ins who looked but did not buy.
      </p>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-lg px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-colors",
              tab === t.id ? "bg-black text-white border-black" : "bg-white border-neutral-200 text-neutral-600"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "purchased" ? (
        <PortalCard title="Customers who purchased">
          {report.customersSorted.length === 0 ? (
            <p className="text-sm text-neutral-500">No purchases recorded yet.</p>
          ) : (
            <ul className="space-y-4">
              {report.customersSorted.map((c) => (
                <li key={c.customerId} className="rounded-xl border border-neutral-200 overflow-hidden">
                  <div className="bg-neutral-50 px-4 py-3 flex flex-wrap justify-between gap-2 border-b border-neutral-100">
                    <div>
                      <p className="text-[10px] font-black text-gold uppercase tracking-widest">{c.customerReg}</p>
                      <p className="text-sm font-bold text-neutral-900">{c.customerName}</p>
                      <p className="text-xs text-neutral-500">{c.customerPhone}</p>
                    </div>
                    <p className="text-xs font-black text-neutral-800 self-center">
                      {c.units} unit{c.units !== 1 ? "s" : ""} · {formatInr(c.revenue)}
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-xs">
                      <thead>
                        <tr className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
                          <th className="text-left py-2 px-4">When</th>
                          <th className="text-left py-2 px-4">Product</th>
                          <th className="text-left py-2 px-4">Model</th>
                          <th className="text-left py-2 px-4">Price</th>
                          <th className="text-left py-2 px-4">Sold by</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-50">
                        {c.items.map((item) => (
                          <tr key={item.saleId}>
                            <td className="py-2.5 px-4 whitespace-nowrap font-medium">{formatWhen(item.soldAt)}</td>
                            <td className="py-2.5 px-4 font-medium text-neutral-800">{item.productTitle}</td>
                            <td className="py-2.5 px-4 font-mono text-[10px]">{item.sku}</td>
                            <td className="py-2.5 px-4 font-black">{formatInr(item.soldPrice)}</td>
                            <td className="py-2.5 px-4">
                              {item.staffName}
                              <span className="text-neutral-400 ml-1">({item.staffCode})</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </PortalCard>
      ) : (
        <PortalCard title="Viewed only — no purchase">
          {report.customersViewedOnly.length === 0 ? (
            <p className="text-sm text-neutral-500">
              No customers with only browse visits. Everyone with visits has at least one sale, or has not visited yet.
            </p>
          ) : (
            <ul className="space-y-4">
              {report.customersViewedOnly.map((c) => (
                <li key={c.customerId} className="rounded-xl border border-neutral-200 overflow-hidden">
                  <div className="bg-neutral-50 px-4 py-3 border-b border-neutral-100">
                    <p className="text-[10px] font-black text-gold uppercase tracking-widest">{c.customerReg}</p>
                    <p className="text-sm font-bold text-neutral-900">{c.customerName}</p>
                    <p className="text-xs text-neutral-500">
                      {c.customerPhone} · {c.visitCount} visit{c.visitCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <ul className="divide-y divide-neutral-100">
                    {c.visits.map((v) => (
                      <li key={v.visitId} className="p-4 text-sm space-y-2">
                        <div className="flex flex-wrap justify-between gap-2 text-xs">
                          <span className="font-bold">{formatWhen(v.visitDate)}</span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                            {v.outcome.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p>
                          <span className="font-bold">Staff:</span> {v.staffName} ({v.staffCode})
                        </p>
                        <p>
                          <span className="font-bold">Thoughts:</span> {v.customerThoughts || "—"}
                        </p>
                        <p>
                          <span className="font-bold">Enquiry:</span> {v.enquiryNotes || "—"}
                        </p>
                        {v.productsViewed?.length ? (
                          <motionTags>
                            {v.productsViewed.map((p) => (
                              <span
                                key={p.id || p.sku}
                                className="text-[10px] font-black uppercase tracking-wider bg-neutral-50 border border-neutral-200 px-2 py-1 rounded-lg"
                              >
                                {p.brand} · {p.sku}
                              </span>
                            ))}
                          </motionTags>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </PortalCard>
      )}
    </div>
  );
}

function motionTags({ children }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}