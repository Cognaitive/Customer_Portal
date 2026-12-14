import { Download, Package, ShoppingBag } from "lucide-react";
import { PortalCard } from "../../../components/portal/PortalShell";
import { getCustomer, getStaff, listVisitsForCustomer } from "../../../mock/boutiqueStore";
import { useBoutiqueAuth } from "../../../contexts/BoutiqueAuthContext";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";
import { useMemo } from "react";

function buildPurchaseHistory(customerId, state) {
  const productById = Object.fromEntries((state.products || []).map((p) => [p.id, p]));
  const visits = state.visits.filter((v) => v.customerId === customerId);
  const rows = [];

  for (const visit of visits) {
    for (const sale of visit.sales || []) {
      const catalog = productById[sale.productId];
      rows.push({
        id: sale.id,
        soldAt: sale.soldAt || visit.visitDate,
        productTitle: sale.productTitle || catalog?.title || "Timepiece",
        sku: sale.sku || catalog?.sku || "—",
        brand: catalog?.brand || "Samay Watch",
        quantity: sale.quantity ?? 1,
        soldPrice: sale.soldPrice,
        listPrice: catalog?.price,
        staffName: sale.staffName,
        staffCode: sale.staffCode,
        visitId: visit.id,
      });
    }
  }

  rows.sort((a, b) => new Date(b.soldAt) - new Date(a.soldAt));
  return rows;
}

export default function CustomerHome() {
  const { session } = useBoutiqueAuth();
  const state = useBoutiqueStore();

  const customer = useMemo(
    () => getCustomer(session.customerId),
    [session.customerId, state]
  );
  const visits = useMemo(
    () => listVisitsForCustomer(session.customerId),
    [session.customerId, state]
  );
  const purchases = useMemo(
    () => buildPurchaseHistory(session.customerId, state),
    [session.customerId, state]
  );

  if (!customer) {
    return (
      <PortalCard title="My profile">
        <p className="text-sm text-neutral-600">Profile not found.</p>
      </PortalCard>
    );
  }

  const assigned = getStaff(customer.assignedStaffId);
  const totalSpent = purchases.reduce(
    (sum, p) => sum + (p.soldPrice || 0) * (p.quantity || 1),
    0
  );
  const totalUnits = purchases.reduce((sum, p) => sum + (p.quantity || 1), 0);

  const formatInr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

  const enquiryVisits = visits.filter((v) => !v.sales?.length);

  return (
    <div className="space-y-6">
      <div className="bg-neutral-50 rounded-xl p-4 sm:p-6 border border-neutral-100 flex flex-wrap gap-6">
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Registration</p>
          <p className="text-lg font-black text-neutral-900">{customer.registrationNumber}</p>
        </div>
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Your consultant</p>
          <p className="text-sm font-semibold">{assigned ? assigned.name : "To be assigned"}</p>
        </div>
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Purchases</p>
          <p className="text-sm font-black text-neutral-900">
            {totalUnits} item{totalUnits !== 1 ? "s" : ""} · {formatInr(totalSpent)}
          </p>
        </div>
      </div>

      <PortalCard title="Purchase history">
        {purchases.length === 0 ? (
          <div className="text-center py-16 bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
            <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900">No purchases yet</h3>
            <p className="mt-1 text-sm text-neutral-500">When you buy from our boutique, your watches appear here.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {purchases.map((p) => (
              <li
                key={p.id}
                className="rounded-xl border border-neutral-200 bg-white overflow-hidden transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]"
              >
                <div className="border-b border-neutral-100 bg-neutral-50/70 px-4 sm:px-6 py-4 flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Purchased on</p>
                    <p className="text-sm font-bold text-neutral-900">
                      {new Date(p.soldAt).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                    <p className="text-[10px] text-neutral-500 font-medium mt-0.5">
                      {new Date(p.soldAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Amount paid</p>
                    <p className="text-lg font-black text-neutral-900">{formatInr(p.soldPrice)}</p>
                    {p.quantity > 1 ? (
                      <p className="text-[10px] text-neutral-500 font-bold">Qty {p.quantity}</p>
                    ) : null}
                  </div>
                </div>

                <div className="p-4 sm:p-6 flex flex-col sm:flex-row gap-5">
                  <div className="h-20 w-20 shrink-0 rounded-xl border border-neutral-100 bg-neutral-50 flex items-center justify-center">
                    <Package className="w-8 h-8 text-neutral-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-black text-gold uppercase tracking-[0.2em]">{p.brand}</span>
                    <h3 className="text-sm font-bold text-neutral-900 mt-1 leading-snug">{p.productTitle}</h3>
                    <dl className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-[11px]">
                      <motionDt label="Model / SKU" value={p.sku} />
                      <motionDt label="Quantity" value={String(p.quantity)} />
                      {p.listPrice ? (
                        <motionDt label="List price" value={formatInr(p.listPrice)} />
                      ) : null}
                      <motionDt
                        label="Assisted by"
                        value={p.staffName ? `${p.staffName}${p.staffCode ? ` (${p.staffCode})` : ""}` : "—"}
                      />
                    </dl>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-[10px] text-neutral-400 font-medium flex items-center gap-1.5">
          <Download className="w-3 h-3" />
          Invoice download will connect to IMS later (mock).
        </p>
      </PortalCard>

      <PortalCard title="Boutique visits (no purchase)">
        {enquiryVisits.length === 0 ? (
          <p className="text-sm text-neutral-500">No enquiry-only visits on file.</p>
        ) : (
          <ul className="space-y-4">
            {enquiryVisits.map((v) => (
              <li key={v.id} className="rounded-xl border border-neutral-200 overflow-hidden">
                <div className="bg-neutral-50 px-5 py-3 border-b border-neutral-100 flex justify-between">
                  <span className="text-xs font-bold">
                    {new Date(v.visitDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">
                    {v.outcome.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="p-5 text-sm space-y-2">
                  {v.productsViewed?.length ? (
                    <p className="text-xs text-neutral-600">
                      <span className="font-bold text-neutral-800">Viewed: </span>
                      {v.productsViewed.map((pr) => `${pr.brand || ""} ${pr.sku}`.trim()).join(", ")}
                    </p>
                  ) : null}
                  {v.interestedIn ? (
                    <p className="text-xs text-neutral-600">
                      <span className="font-bold">Interested in:</span> {v.interestedIn}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </PortalCard>
    </div>
  );
}

function motionDt({ label, value }) {
  return (
    <div>
      <dt className="font-black uppercase tracking-wider text-neutral-400">{label}</dt>
      <dd className="font-semibold text-neutral-800 mt-0.5">{value}</dd>
    </div>
  );
}