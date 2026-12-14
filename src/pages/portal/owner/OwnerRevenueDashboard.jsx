import { PortalCard } from "../../../components/portal/PortalShell";
import OwnerBackLink, { formatInr, formatWhen } from "../../../components/portal/OwnerBackLink";
import { buildOwnerReport } from "../../../mock/ownerReport";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";

export default function OwnerRevenueDashboard() {
  const state = useBoutiqueStore();
  const report = buildOwnerReport(state);

  return (
    <div className="space-y-6">
      <OwnerBackLink />
      <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-5">
        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Boutique revenue</p>
        <p className="text-3xl font-black text-neutral-900 mt-1">{formatInr(report.totalRevenue)}</p>
        <p className="text-xs text-neutral-500 mt-2 font-medium">
          {report.totalUnits} units · {report.totalSales} sale lines
        </p>
      </div>

      <PortalCard title="Full revenue ledger">
        {report.salesRows.length === 0 ? (
          <p className="text-sm text-neutral-500">No sales yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
                  <th className="pb-2 pr-3">Date</th>
                  <th className="pb-2 pr-3">Staff</th>
                  <th className="pb-2 pr-3">Customer</th>
                  <th className="pb-2 pr-3">Product</th>
                  <th className="pb-2 pr-3">Model</th>
                  <th className="pb-2 pr-3">Qty</th>
                  <th className="pb-2">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {report.salesRows.map((r) => (
                  <tr key={r.saleId} className="text-neutral-700">
                    <td className="py-2.5 pr-3 whitespace-nowrap font-medium">{formatWhen(r.soldAt)}</td>
                    <td className="py-2.5 pr-3">
                      {r.staffName} ({r.staffCode})
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="font-bold">{r.customerName}</span>
                      <span className="block text-[10px] text-neutral-400">{r.customerReg}</span>
                    </td>
                    <td className="py-2.5 pr-3 max-w-[160px] font-medium">{r.productTitle}</td>
                    <td className="py-2.5 pr-3 font-mono text-[10px]">{r.sku}</td>
                    <td className="py-2.5 pr-3">{r.quantity ?? 1}</td>
                    <td className="py-2.5 font-black">{formatInr((r.soldPrice || 0) * (r.quantity || 1))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PortalCard>
    </div>
  );
}