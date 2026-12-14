import { PortalCard } from "../../../components/portal/PortalShell";
import OwnerBackLink, { formatInr, formatWhen } from "../../../components/portal/OwnerBackLink";
import { buildOwnerReport } from "../../../mock/ownerReport";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";

export default function OwnerProductsDashboard() {
  const state = useBoutiqueStore();
  const report = buildOwnerReport(state);

  return (
    <div className="space-y-6">
      <OwnerBackLink />
      <p className="text-sm text-neutral-600 font-medium">
        Every distinct watch / model sold in the boutique, with quantities and each transaction line.
      </p>

      <PortalCard title="Products sold">
        {report.productsSold.length === 0 ? (
          <p className="text-sm text-neutral-500">No products sold yet.</p>
        ) : (
          <ul className="space-y-6">
            {report.productsSold.map((p) => (
              <li key={p.productId || p.sku} className="rounded-xl border border-neutral-200 overflow-hidden">
                <div className="bg-neutral-50 px-4 py-3 border-b border-neutral-100 flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-neutral-900">{p.productTitle}</p>
                    <p className="text-[10px] font-mono text-neutral-500 mt-1">Model: {p.sku}</p>
                  </div>
                  <div className="text-xs font-black text-neutral-800 text-right">
                    <p>
                      {p.units} unit{p.units !== 1 ? "s" : ""} sold
                    </p>
                    <p className="text-gold mt-0.5">{formatInr(p.revenue)} revenue</p>
                    <p className="text-[10px] font-medium text-neutral-400 mt-0.5">{p.saleLines} transaction{p.saleLines !== 1 ? "s" : ""}</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-xs">
                    <thead>
                      <tr className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
                        <th className="text-left py-2 px-4">Date</th>
                        <th className="text-left py-2 px-4">Customer</th>
                        <th className="text-left py-2 px-4">Staff</th>
                        <th className="text-left py-2 px-4">Qty</th>
                        <th className="text-left py-2 px-4">Line total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-50">
                      {p.rows.map((r) => (
                        <tr key={r.saleId}>
                          <td className="py-2.5 px-4 whitespace-nowrap font-medium">{formatWhen(r.soldAt)}</td>
                          <td className="py-2.5 px-4">
                            <span className="font-bold">{r.customerName}</span>
                            <span className="block text-[10px] text-neutral-400">{r.customerReg}</span>
                          </td>
                          <td className="py-2.5 px-4">
                            {r.staffName} ({r.staffCode})
                          </td>
                          <td className="py-2.5 px-4">{r.quantity ?? 1}</td>
                          <td className="py-2.5 px-4 font-black">
                            {formatInr((r.soldPrice || 0) * (r.quantity || 1))}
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
    </div>
  );
}