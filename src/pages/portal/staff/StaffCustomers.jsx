import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, Sparkles, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { PortalCard } from "../../../components/portal/PortalShell";
import {
  createCustomer,
  getLatestVisitForCustomer,
  getStaff,
  isCustomerNew,
  searchCustomers,
} from "../../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";
import { useBoutiqueAuth } from "../../../contexts/BoutiqueAuthContext";
import { cn } from "../../../utils/cn";
import { staffRecommendationText } from "../../../components/portal/StaffProductRecommendation";

const FILTERS = [
  { id: "all", label: "All customers" },
  { id: "new", label: "New (7 days)" },
];

function staffLabel(id) {
  const s = getStaff(id);
  if (!s) return "—";
  const rec = staffRecommendationText(id);
  return rec ? `${s.name} (${s.staffCode}) — ${rec}` : `${s.name} (${s.staffCode})`;
}

export default function StaffCustomers() {
  const navigate = useNavigate();
  const { session } = useBoutiqueAuth();
  const staff = getStaff(session.staffId);
  const [q, setQ] = useState("");
  const [listFilter, setListFilter] = useState("all");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const store = useBoutiqueStore();

  const searched = useMemo(() => searchCustomers(q), [q, store]);

  const results = useMemo(() => {
    if (listFilter === "new") {
      return searched.filter((c) => isCustomerNew(c));
    }
    return searched;
  }, [searched, listFilter]);

  const newCount = useMemo(
    () => searched.filter((c) => isCustomerNew(c)).length,
    [searched, store]
  );

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Name and phone required");
      return;
    }
    const c = createCustomer({
      ...form,
      createdByStaffId: staff.id,
      assignedStaffId: staff.id,
    });
    toast.success(`Registered ${c.registrationNumber} — visible to all staff`);
    setShowNew(false);
    setForm({ name: "", email: "", phone: "", address: "" });
    setQ("");
    setListFilter("new");
    navigate(`/staff/customers/${c.id}`);
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-neutral-600 font-medium -mt-2">
        Shared boutique register — every staff member sees the same customers. New walk-ins appear here immediately for the whole team.
      </p>

      <PortalCard title="Find or register">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Phone, name, or registration #"
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-11 pr-4 py-3 text-sm font-medium focus:border-black focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-neutral-800 shrink-0"
          >
            <Plus className="w-4 h-4 text-gold" />
            New customer
          </button>
        </div>

        {showNew ? (
          <form onSubmit={handleCreate} className="mt-6 p-5 rounded-xl border border-dashed border-neutral-200 bg-neutral-50 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-gold">Register walk-in</p>
            <motionHint />
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <input
                className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm"
                placeholder="Mobile"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
              <input
                className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm"
                placeholder="Email (optional)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <textarea
              className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm min-h-[72px] resize-y"
              placeholder="Address (optional)"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <button type="submit" className="rounded-xl bg-black px-4 py-2.5 text-xs font-black uppercase tracking-widest text-white">
              Save & open profile
            </button>
          </form>
        ) : null}
      </PortalCard>

      <PortalCard title="Customer directory">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p className="text-xs text-neutral-500 font-medium">
            {results.length} shown
            {q ? ` matching “${q.trim()}”` : ""}
            {newCount > 0 ? (
              <span className="text-gold font-bold"> · {newCount} new this week</span>
            ) : null}
          </p>
          <div className="flex gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setListFilter(f.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border transition-colors",
                  listFilter === f.id
                    ? "bg-black text-white border-black"
                    : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="text-center py-16 bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
            <UserRound className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
            <p className="text-sm font-medium text-neutral-900">No customers here</p>
            <p className="text-xs text-neutral-500 mt-1">
              {listFilter === "new"
                ? "No registrations in the last 7 days — switch to All or add a walk-in."
                : "Search by phone or register a new walk-in."}
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {results.map((c) => (
              <CustomerRow key={c.id} customer={c} store={store} />
            ))}
          </ul>
        )}
      </PortalCard>
    </div>
  );
}

function CustomerRow({ customer, store }) {
  const latestVisit = useMemo(
    () => getLatestVisitForCustomer(customer.id),
    [customer.id, store]
  );
  const isNew = isCustomerNew(customer);
  const registeredBy = staffLabel(customer.createdByStaffId || customer.assignedStaffId);
  const assigned = staffLabel(customer.assignedStaffId);
  const lastHandled = latestVisit
    ? staffLabel(latestVisit.assistingStaffId)
  : "No visit yet";

  return (
    <li>
      <Link
        to={`/staff/customers/${customer.id}`}
        className="block rounded-xl border border-neutral-200 bg-white p-5 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all"
      >
        <div className="flex flex-wrap justify-between gap-3 items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[10px] font-black text-gold uppercase tracking-[0.2em]">
                {customer.registrationNumber}
              </p>
              {isNew ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-gold/15 text-gold px-2 py-0.5 text-[9px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  New
                </span>
              ) : (
                <span className="rounded-md bg-neutral-100 text-neutral-500 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider">
                  Existing
                </span>
              )}
            </div>
            <p className="text-sm font-bold text-neutral-900 mt-1">{customer.name}</p>
            <p className="text-xs text-neutral-500 mt-1 font-medium">
              {customer.phone} · {customer.email || "No email"}
            </p>
            <dl className="mt-3 grid sm:grid-cols-3 gap-2 text-[11px]">
              <div>
                <dt className="font-black uppercase tracking-wider text-neutral-400 text-[9px]">Registered by</dt>
                <dd className="font-semibold text-neutral-800 mt-0.5">{registeredBy}</dd>
              </div>
              <div>
                <dt className="font-black uppercase tracking-wider text-neutral-400 text-[9px]">Assigned to</dt>
                <dd className="font-semibold text-neutral-800 mt-0.5">{assigned}</dd>
              </div>
              <div>
                <dt className="font-black uppercase tracking-wider text-neutral-400 text-[9px]">Last visit staff</dt>
                <dd className="font-semibold text-neutral-800 mt-0.5">{lastHandled}</dd>
              </div>
            </dl>
            <p className="text-[10px] text-neutral-400 mt-2 font-medium">
              Joined {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}
            </p>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 shrink-0">
            Open profile →
          </span>
        </div>
      </Link>
    </li>
  );
}

function motionHint() {
  return (
    <p className="text-xs text-neutral-500 font-medium">
      Saved customers are shared with Rahul, Priya, and any other staff on duty.
    </p>
  );
}