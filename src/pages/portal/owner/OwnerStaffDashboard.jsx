import { PortalCard } from "../../../components/portal/PortalShell";
import OwnerBackLink, { formatInr, formatWhen } from "../../../components/portal/OwnerBackLink";
import { buildOwnerReport, revenueByProductForStaff } from "../../../mock/ownerReport";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";

export default function OwnerStaffDashboard() {
  const state = useBoutiqueStore();
  const report = buildOwnerReport(state);

  return (
    <div className="space-y-6">
      <OwnerBackLink />
      <p className="text-sm text-neutral-600 font-medium">
        Sales credited to each consultant (sold-by on each line). Click overview cards anytime for totals.
      </p>

      {report.staffSales.length === 0 ? (
        <PortalCard title="Staff">
          <p className="text-sm text-neutral-500">No staff on file.</p>
        </PortalCard>
      ) : (
        report.staffSales.map((s) => {
          const byWatch = revenueByProductForStaff(s.rows);
          return (
            <PortalCard key={s.staffId} title={`${s.name} · ${s.staffCode}`}>
              <motionSummary>
                <span className="text-xs font-bold text-neutral-700">
                  {s.saleCount} sale line{s.saleCount !== 1 ? "s" : ""} · {s.units} unit{s.units !== 1 ? "s" : ""} ·{" "}
                  <span className="text-neutral-900">{formatInr(s.revenue)}</span> total revenue
                </span>
              </motionSummary>

              {s.rows.length === 0 ? (
                <p className="text-sm text-neutral-500 mt-4">No products sold yet.</p>
              ) : (
                <>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gold mt-6 mb-3">
                    Every sale (date · customer · product)
                  </p>
                  <div className="overflow-x-auto -mx-1">
                    <table className="w-full min-w-[720px] text-left text-xs">
                      <thead>
                        <tr className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
                          <th className="pb-2 pr-3">Date</th>
                          <th className="pb-2 pr-3">Customer</th>
                          <th className="pb-2 pr-3">Product</th>
                          <th className="pb-2 pr-3">Model</th>
                          <th className="pb-2 pr-3">Qty</th>
                          <th className="pb-2">Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-50">
                        {s.rows.map((r) => (
                          <tr key={r.saleId} className="text-neutral-700">
                            <td className="py-2.5 pr-3 whitespace-nowrap font-medium">{formatWhen(r.soldAt)}</td>
                            <td className="py-2.5 pr-3">
                              <span className="font-bold text-neutral-900">{r.customerName}</span>
                              <span className="block text-[10px] text-neutral-400">{r.customerReg}</span>
                            </td>
                            <td className="py-2.5 pr-3 max-w-[180px] font-medium">{r.productTitle}</td>
                            <td className="py-2.5 pr-3 font-mono text-[10px]">{r.sku}</td>
                            <td className="py-2.5 pr-3">{r.quantity ?? 1}</td>
                            <td className="py-2.5 font-black">{formatInr((r.soldPrice || 0) * (r.quantity || 1))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="text-[10px] font-black uppercase tracking-widest text-gold mt-8 mb-3">
                    Revenue by watch / model
                  </p>
                  <ul className="space-y-2">
                    {byWatch.map((w) => (
                      <li
                        key={w.sku}
                        className="flex flex-wrap justify-between gap-2 rounded-lg border border-neutral-100 bg-neutral-50 px-4 py-2.5 text-xs"
                      >
                        <span className="font-bold text-neutral-900 max-w-[70%]">{w.productTitle}</span>
                        <span className="text-neutral-500 font-mono text-[10px]">{w.sku}</span>
                        <span className="w-full sm:w-auto text-neutral-600 font-semibold">
                          {w.units} unit{w.units !== 1 ? "s" : ""} · {formatInr(w.revenue)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </PortalCard>
          );
        })
      )}
    </div>
  );
}

function motionSummary({ children }) {
  return <div className="rounded-lg bg-neutral-50 border border-neutral-100 px-4 py-3">{children}</div>;
}