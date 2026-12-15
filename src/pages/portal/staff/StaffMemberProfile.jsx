import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Sparkles } from "lucide-react";
import { PortalCard } from "../../../components/portal/PortalShell";
import {
  getExpertBrandsForStaff,
  getStaff,
  getState,
  listBrandCatalog,
} from "../../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";
import { buildOwnerReport } from "../../../mock/ownerReport";
import { formatInr, formatWhen } from "../../../components/portal/OwnerBackLink";

export default function StaffMemberProfile() {
  const { staffId } = useParams();
  const state = useBoutiqueStore();
  const person = getStaff(staffId);
  const expertBrands = getExpertBrandsForStaff(staffId);
  const modelCountByBrand = Object.fromEntries(listBrandCatalog().map((b) => [b.brand, b.modelCount]));
  const report = buildOwnerReport(getState());
  const perf = report.staffSales.find((s) => s.staffId === staffId);

  const assignedCount = state.customers.filter((c) => c.assignedStaffId === staffId).length;
  const visitCount = state.visits.filter((v) => v.assistingStaffId === staffId).length;

  if (!person || person.role === "owner") {
    return (
      <PortalCard title="Staff profile">
        <p className="text-sm text-neutral-600">Not found.</p>
        <Link to="/staff/customers" className="text-gold text-sm font-bold mt-4 inline-block">
          ← Back to customers
        </Link>
      </PortalCard>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/staff/customers"
        className="inline-flex items-center gap-2 text-sm font-bold text-neutral-600 hover:text-black"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to customers
      </Link>

      <motionProfileHeader>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold">{person.staffCode}</p>
          <h2 className="text-2xl font-black text-neutral-900 mt-1">{person.name}</h2>
          <p className="text-sm text-neutral-500 font-medium mt-1 flex items-center gap-2">
            <Mail className="w-4 h-4 shrink-0" />
            {person.email}
          </p>
        </div>
      </motionProfileHeader>

      <div className="grid sm:grid-cols-3 gap-3">
        <StatChip label="Customers assigned" value={assignedCount} />
        <StatChip label="Visits logged" value={visitCount} />
        <StatChip label="Sale lines" value={perf?.saleCount ?? 0} />
      </div>

      <PortalCard title="Product specialist">
        <p className="text-sm text-neutral-500 font-medium mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold" />
          Brand catalogs this consultant is recommended to show
        </p>
        {expertBrands.length === 0 ? (
          <p className="text-sm text-neutral-500">No brands assigned yet (owner sets in Product specialists).</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {expertBrands.map((brand) => (
              <li
                key={brand}
                className="rounded-xl border border-gold/25 bg-gold/5 px-4 py-3 text-sm font-bold text-neutral-900"
              >
                <span className="text-gold uppercase tracking-wider">{brand}</span>
                <span className="text-neutral-500 font-semibold text-xs ml-2">
                  {modelCountByBrand[brand] ?? 0} models
                </span>
              </li>
            ))}
          </ul>
        )}
      </PortalCard>

      {perf && perf.rows.length > 0 ? (
        <PortalCard title="Recent sales (mock)">
          <ul className="space-y-2">
            {perf.rows.slice(0, 8).map((r) => (
              <li
                key={r.saleId}
                className="flex flex-wrap justify-between gap-2 text-xs border-b border-neutral-50 pb-2"
              >
                <span className="font-medium text-neutral-800 max-w-[55%]">{r.productTitle}</span>
                <span className="text-neutral-500">
                  {formatWhen(r.soldAt)} · {r.customerName} · {formatInr(r.soldPrice)}
                </span>
              </li>
            ))}
          </ul>
        </PortalCard>
      ) : null}
    </div>
  );
}

function StatChip({ label, value }) {
  return (
    <div className="rounded-xl border border-neutral-100 bg-white px-4 py-3">
      <p className="text-[9px] font-black uppercase tracking-wider text-neutral-400">{label}</p>
      <p className="text-xl font-black text-neutral-900 mt-0.5">{value}</p>
    </div>
  );
}

function motionProfileHeader({ children }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5 sm:p-6">{children}</div>
  );
}