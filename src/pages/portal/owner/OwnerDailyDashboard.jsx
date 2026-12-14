import { useState } from "react";
import { Package } from "lucide-react";
import { PortalCard } from "../../../components/portal/PortalShell";
import OwnerBackLink, { formatInr, formatWhen } from "../../../components/portal/OwnerBackLink";
import { buildOwnerReport } from "../../../mock/ownerReport";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";
import { cn } from "../../../utils/cn";

export default function OwnerDailyDashboard() {
  const state = useBoutiqueStore();
  const report = buildOwnerReport(state);
  const [openDay, setOpenDay] = useState(report.dailyDays[0]?.dayKey || null);

  return (
    <div className="space-y-6">
      <OwnerBackLink />
      <p className="text-sm text-neutral-600 font-medium">
        Day-by-day boutique record — unique customers who visited, who purchased that day, who only viewed, and full visit details.
      </p>

      {report.dailyDays.length === 0 ? (
        <PortalCard title="Daily log">
          <p className="text-sm text-neutral-500">No visits logged yet.</p>
        </PortalCard>
      ) : (
        <ul className="space-y-4">
          {report.dailyDays.map((day) => {
            const expanded = openDay === day.dayKey;
            return (
              <li key={day.dayKey} className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenDay(expanded ? null : day.dayKey)}
                  className="w-full text-left px-4 sm:px-5 py-4 bg-neutral-50 hover:bg-neutral-100/80 border-b border-neutral-100 transition-colors"
                >
                  <div className="flex flex-wrap justify-between gap-3 items-start">
                    <motionDayTitle label={day.label} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                      {expanded ? "Hide" : "Show all"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
                    <DayStat label="Customers visited" value={day.uniqueCustomersVisited} />
                    <DayStat label="Purchased" value={day.customersPurchased} accent />
                    <DayStat label="View only" value={day.customersViewedOnly} />
                    <DayStat label="Visit entries" value={day.totalVisits} />
                    <DayStat label="Revenue" value={formatInr(day.dayRevenue)} />
                  </div>
                </button>

                {expanded ? (
                  <div className="p-4 sm:p-5 space-y-4">
                    {day.visits.map((v) => (
                      <article
                        key={v.visitId}
                        className={cn(
                          "rounded-xl border p-4 text-sm",
                          v.hasSales ? "border-gold/40 bg-gold/5" : "border-neutral-200 bg-white"
                        )}
                      >
                        <div className="flex flex-wrap justify-between gap-2 mb-3">
                          <span className="text-xs font-bold">{formatWhen(v.visitDate)}</span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">
                            {v.hasSales ? "Purchased" : v.outcome.replace(/_/g, " ")}
                          </span>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 mb-3 text-xs">
                          <div>
                            <p className="text-[10px] font-black uppercase text-gold tracking-widest">
                              {v.customer.registrationNumber}
                            </p>
                            <p className="font-bold text-neutral-900 mt-0.5">{v.customer.name}</p>
                            <p className="text-neutral-500 mt-1">{v.customer.phone}</p>
                            {v.customer.email ? (
                              <p className="text-neutral-500">{v.customer.email}</p>
                            ) : null}
                            <p className="text-neutral-600 mt-1">
                              <span className="font-bold">Address:</span>{" "}
                              {v.customer.address || "—"}
                            </p>
                          </div>
                          <div>
                            <p>
                              <span className="font-bold">Staff:</span> {v.staffName} ({v.staffCode})
                            </p>
                            {v.transferredFromName ? (
                              <p className="text-neutral-500 text-[11px] mt-1">
                                Transferred from {v.transferredFromName}
                              </p>
                            ) : null}
                            <p className="mt-2">
                              <span className="font-bold">Thoughts:</span> {v.customerThoughts || "—"}
                            </p>
                            <p>
                              <span className="font-bold">Enquiry:</span> {v.enquiryNotes || "—"}
                            </p>
                            <p>
                              <span className="font-bold">Interested in:</span> {v.interestedIn || "—"}
                            </p>
                          </div>
                        </div>

                        {v.productsViewed?.length ? (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {v.productsViewed.map((p) => (
                              <span
                                key={p.id || p.sku}
                                className="text-[10px] font-black uppercase tracking-wider bg-white border border-neutral-200 px-2 py-1 rounded-lg"
                              >
                                {p.brand} · {p.sku}
                              </span>
                            ))}
                          </div>
                        ) : null}

                        {v.sales?.length ? (
                          <ul className="space-y-2">
                            {v.sales.map((s) => (
                              <li
                                key={s.id}
                                className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-white border border-neutral-100 text-xs"
                              >
                                <Package className="w-4 h-4 text-gold shrink-0" />
                                <span className="font-bold">{s.productTitle}</span>
                                <span className="font-mono text-[10px] text-neutral-500">{s.sku}</span>
                                <span className="text-neutral-500">{formatWhen(s.soldAt || v.visitDate)}</span>
                                <span className="font-black">{formatInr(s.soldPrice)}</span>
                                <span className="text-neutral-400">· {s.staffCode}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </article>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function DayStat({ label, value, accent }) {
  return (
    <div className="rounded-lg bg-white border border-neutral-100 px-3 py-2">
      <p className="text-[9px] font-black uppercase tracking-wider text-neutral-400">{label}</p>
      <p className={cn("text-lg font-black mt-0.5", accent ? "text-gold" : "text-neutral-900")}>{value}</p>
    </div>
  );
}

function motionDayTitle({ label }) {
  return <p className="text-base font-black text-neutral-900">{label}</p>;
}