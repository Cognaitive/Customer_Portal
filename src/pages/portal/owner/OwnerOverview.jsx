import { Link } from "react-router-dom";
import { CalendarDays, ChevronRight, Package, TrendingUp, UserRound, Users } from "lucide-react";
import { PortalCard } from "../../../components/portal/PortalShell";
import { buildOwnerReport } from "../../../mock/ownerReport";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";
import { cn } from "../../../utils/cn";

function StatCard({ label, value, icon: Icon, to }) {
  return (
    <Link
      to={to}
      className={cn(
        "group block rounded-xl border border-neutral-100 bg-neutral-50 p-5 transition-all",
        "hover:border-neutral-300 hover:bg-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">{label}</p>
          <p className="text-2xl font-black text-neutral-900 mt-1">{value}</p>
          <p className="text-[10px] font-bold text-gold uppercase tracking-widest mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            Open dashboard
            <ChevronRight className="w-3 h-3" />
          </p>
        </div>
        <Icon className="w-5 h-5 text-gold shrink-0" />
      </div>
    </Link>
  );
}

export default function OwnerOverview() {
  const state = useBoutiqueStore();
  const report = buildOwnerReport(state);

  const formatInr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

  return (
    <div className="space-y-6">
      <p className="text-xs text-neutral-500 font-medium -mt-2">
        Updates automatically when staff register customers or record sales (mock live sync).
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total staff" value={report.totalStaff} icon={Users} to="/owner/overview/staff" />
        <StatCard label="Total customers" value={report.totalCustomers} icon={UserRound} to="/owner/overview/customers" />
        <StatCard label="Products sold" value={report.totalUnits} icon={Package} to="/owner/overview/products" />
        <StatCard
          label="Boutique revenue"
          value={formatInr(report.totalRevenue)}
          icon={TrendingUp}
          to="/owner/overview/revenue"
        />
      </div>

      <Link
        to="/owner/overview/daily"
        className={cn(
          "block rounded-xl border border-neutral-200 bg-white p-5 transition-all",
          "hover:border-neutral-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gold flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              Daily boutique log
            </p>
            <p className="text-sm text-neutral-600 font-medium mt-2 max-w-xl">
              Per day: how many customers visited, purchased vs view-only, revenue, and full visit + customer details.
            </p>
            {report.dailyDays[0] ? (
              <p className="text-xs text-neutral-500 mt-3 font-medium">
                Latest: {report.dailyDays[0].label} — {report.dailyDays[0].uniqueCustomersVisited} visited ·{" "}
                {report.dailyDays[0].customersPurchased} bought · {report.dailyDays[0].customersViewedOnly} view only
              </p>
            ) : (
              <p className="text-xs text-neutral-500 mt-3">No visits logged yet.</p>
            )}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 flex items-center gap-1 shrink-0">
            Open
            <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </Link>

      <PortalCard title="Staff performance">
        {report.staffSales.every((s) => s.saleCount === 0) ? (
          <p className="text-sm text-neutral-500">No sales recorded yet.</p>
        ) : (
          <motionTable>
            <thead>
              <tr className="text-left text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
                <th className="pb-3 pr-4">Staff</th>
                <th className="pb-3 pr-4">Code</th>
                <th className="pb-3 pr-4">Sales</th>
                <th className="pb-3 pr-4">Units</th>
                <th className="pb-3">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {report.staffSales.map((s) => (
                <tr key={s.staffId} className="text-sm">
                  <td className="py-3 pr-4 font-bold text-neutral-900">{s.name}</td>
                  <td className="py-3 pr-4 font-mono text-xs font-black">{s.staffCode}</td>
                  <td className="py-3 pr-4">{s.saleCount}</td>
                  <td className="py-3 pr-4">{s.units}</td>
                  <td className="py-3 font-semibold">{formatInr(s.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </motionTable>
        )}

        {report.salesRows.length > 0 ? (
          <motionBlock>
            <p className="text-[10px] font-black uppercase tracking-widest text-gold mt-8 mb-3">
              Sold by staff · customer · product
            </p>
            <div className="overflow-x-auto -mx-2">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100">
                    <th className="pb-2 pr-3">Date</th>
                    <th className="pb-2 pr-3">Staff</th>
                    <th className="pb-2 pr-3">Customer</th>
                    <th className="pb-2 pr-3">Product</th>
                    <th className="pb-2">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-50">
                  {report.salesRows.map((r) => (
                    <tr key={r.saleId} className="text-neutral-700">
                      <td className="py-2.5 pr-3 whitespace-nowrap font-medium">
                        {new Date(r.soldAt).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="font-bold text-neutral-900">{r.staffName}</span>
                        <span className="text-neutral-400 ml-1">({r.staffCode})</span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="font-bold text-neutral-900">{r.customerName}</span>
                        <span className="block text-[10px] text-neutral-400">{r.customerReg}</span>
                      </td>
                      <td className="py-2.5 pr-3 max-w-[200px]">
                        <span className="line-clamp-2 font-medium">{r.productTitle}</span>
                        <span className="text-[10px] text-neutral-400">{r.sku}</span>
                      </td>
                      <td className="py-2.5 font-black text-neutral-900">{formatInr(r.soldPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motionBlock>
        ) : null}
      </PortalCard>

      <PortalCard title="Customers & purchases">
        {report.customersSorted.length === 0 ? (
          <p className="text-sm text-neutral-500">No customer purchases yet.</p>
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
                <ul className="divide-y divide-neutral-100 px-4">
                  {c.items.map((item) => (
                    <li key={item.saleId} className="py-2.5 text-xs flex flex-wrap justify-between gap-2">
                      <span className="font-medium text-neutral-800 max-w-[55%]">{item.productTitle}</span>
                      <span className="text-neutral-500">
                        {formatInr(item.soldPrice)} · via {item.staffName}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </PortalCard>

      <PortalCard title="New customers">
        <ul className="space-y-2">
          {report.customersRecent.slice(0, 8).map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap justify-between gap-2 rounded-lg border border-neutral-100 bg-neutral-50 px-4 py-2.5 text-xs"
            >
              <span>
                <span className="font-bold text-neutral-900">{c.name}</span>
                <span className="text-neutral-400 ml-2">{c.registrationNumber}</span>
              </span>
              <span className="text-neutral-500 font-medium">
                {new Date(c.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </span>
            </li>
          ))}
        </ul>
      </PortalCard>
    </div>
  );
}

function motionTable({ children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px]">{children}</table>
    </div>
  );
}

function motionBlock({ children }) {
  return <motionDiv>{children}</motionDiv>;
}

function motionDiv({ children }) {
  return <div>{children}</div>;
}