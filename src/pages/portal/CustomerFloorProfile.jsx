import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRightLeft, UserCheck } from "lucide-react";
import toast from "react-hot-toast";
import { PortalCard } from "../../components/portal/PortalShell";
import {
  addSaleToVisit,
  addVisit,
  getCustomer,
  getStaff,
  listProducts,
  listVisitsForCustomer,
  listStaff,
  transferCustomerToStaff,
  updateCustomerAddress,
} from "../../mock/boutiqueStore";
import { useBoutiqueStore } from "../../mock/useBoutiqueStore";
import ProductExpertHint from "../../components/portal/ProductExpertHint";
import { staffSelectOptionLabel } from "../../components/portal/StaffProductRecommendation";
import { VISIT_OUTCOMES } from "../../utils/visitOutcome";
import { formatWhen } from "../../components/portal/OwnerBackLink";
import ProductVisitChecklist from "../../components/portal/ProductVisitChecklist";
import CustomerInterestCard from "../../components/portal/CustomerInterestCard";
import VisitHistoryList from "../../components/portal/VisitHistoryList";

/**
 * Full customer record for floor staff — history, interest, transfer, log visit.
 * Used from staff CRM and from customer (phone+OTP) counter login.
 */
export default function CustomerFloorProfile({
  customerId,
  actingStaffId,
  onActingStaffChange,
  showStaffPicker = false,
  back,
}) {
  const store = useBoutiqueStore();
  const staff = actingStaffId ? getStaff(actingStaffId) : null;

  const customer = useMemo(
    () => store.customers?.find((c) => c.id === customerId) ?? getCustomer(customerId),
    [customerId, store]
  );
  const visits = useMemo(() => listVisitsForCustomer(customerId), [customerId, store]);
  const products = useMemo(() => listProducts(), [store]);

  const [visitForm, setVisitForm] = useState({
    customerThoughts: "",
    enquiryNotes: "",
    interestedIn: "",
    outcome: "viewed_only",
    productIds: [],
  });

  const [soldProductId, setSoldProductId] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [transferToId, setTransferToId] = useState("");
  const [transferProductId, setTransferProductId] = useState("");
  /** Staff CRM: colleague for the visit being composed — assignment changes only after Save to history. */
  const [handoffStaffId, setHandoffStaffId] = useState("");
  const [address, setAddress] = useState("");

  const floorStaff = useMemo(() => listStaff().filter((s) => s.role === "staff"), [store]);

  useEffect(() => {
    setAddress(customer?.address || "");
  }, [customer?.id, customer?.address]);

  if (!customer) {
    return (
      <PortalCard title="Customer">
        <p className="text-sm text-neutral-600">Not found.</p>
        {back ? (
          <Link to={back.to} className="text-gold text-sm font-bold mt-4 inline-block">
            ← {back.label}
          </Link>
        ) : null}
      </PortalCard>
    );
  }

  const assigned = getStaff(customer.assignedStaffId);
  const registeredByStaff = getStaff(customer.createdByStaffId) || assigned;

  const requireStaff = () => {
    if (staff?.id) return staff;
    toast.error(showStaffPicker ? "Select who is at the counter first" : "Staff session missing");
    return null;
  };

  const saveAddress = () => {
    updateCustomerAddress(customer.id, address);
    toast.success("Address saved");
  };

  const resetVisitForm = () => {
    setVisitForm({
      customerThoughts: "",
      enquiryNotes: "",
      interestedIn: "",
      outcome: "viewed_only",
      productIds: [],
    });
    setSoldProductId("");
    setSalePrice("");
  };

  const submitVisit = (e) => {
    e.preventDefault();
    const activeStaff = requireStaff();
    if (!activeStaff) return;

    const handoff = handoffStaffId ? getStaff(handoffStaffId) : null;
    const visitStaff = showStaffPicker ? activeStaff : handoff || activeStaff;

    const viewed = products.filter((p) => visitForm.productIds.includes(p.id));
    if (visitForm.outcome === "purchased") {
      if (viewed.length === 0) {
        toast.error("Tick at least one product seen, then choose which was sold");
        return;
      }
      if (!soldProductId || !visitForm.productIds.includes(soldProductId)) {
        toast.error("Select which product was sold (from checked list)");
        return;
      }
      if (!salePrice) {
        toast.error("Enter sold price");
        return;
      }
    }
    const visit = addVisit({
      customerId: customer.id,
      assistingStaffId: visitStaff.id,
      productsViewed: viewed,
      customerThoughts: visitForm.customerThoughts,
      enquiryNotes: visitForm.enquiryNotes,
      interestedIn: visitForm.interestedIn,
      outcome: visitForm.outcome,
    });
    if (visitForm.outcome === "purchased") {
      const soldProduct = products.find((p) => p.id === soldProductId);
      addSaleToVisit(visit.id, {
        product: soldProduct,
        soldPrice: salePrice,
        quantity: 1,
        staff: visitStaff,
      });
    }
    if (!showStaffPicker) {
      transferCustomerToStaff(customer.id, activeStaff.id);
      setHandoffStaffId("");
      setTransferToId("");
      setTransferProductId("");
      const handoffNote =
        handoff && handoff.id !== activeStaff.id
          ? ` · Recorded for ${handoff.name}, assignment back to you`
          : "";
      toast.success(`Saved to history · ${formatWhen(visit.visitDate)}${handoffNote}`);
    } else {
      toast.success(`Saved to history · ${formatWhen(visit.visitDate)} · ${visitStaff.name}`);
    }
    resetVisitForm();
  };

  const transferProduct = products.find((p) => p.id === transferProductId);

  const handleTransfer = (staffIdOverride) => {
    if (!staff && showStaffPicker) {
      toast.error("Select who is at the counter first");
      return;
    }
    const targetId = staffIdOverride || transferToId;
    if (!targetId) {
      toast.error("Choose a staff member");
      return;
    }
    setHandoffStaffId(targetId);
    setTransferToId(targetId);
    const next = getStaff(targetId);
    if (targetId === staff?.id) {
      toast.success("Visit will record under you. Add products and save when ready.");
    } else {
      toast.success(
        `Visit will record for ${next?.name || "staff"} — add products, then Save to history. You stay assigned until then.`
      );
    }
  };

  const transferToExpert = (staffId) => {
    setTransferToId(staffId);
    handleTransfer(staffId);
  };

  return (
    <div className="space-y-6">
      {back ? (
        <Link
          to={back.to}
          onClick={back.onClick}
          className="inline-flex items-center gap-2 text-sm font-bold text-neutral-600 hover:text-black"
        >
          <ArrowLeft className="w-4 h-4" />
          {back.label}
        </Link>
      ) : null}

      <div className="bg-neutral-50 rounded-xl p-4 sm:p-6 border border-neutral-100 flex flex-wrap gap-6">
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Registration</p>
          <p className="text-sm font-black text-neutral-900">{customer.registrationNumber}</p>
        </div>
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Customer</p>
          <p className="text-sm font-semibold">{customer.name}</p>
        </div>
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Contact</p>
          <p className="text-sm font-semibold">{customer.phone}</p>
        </div>
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Registered by</p>
          <p className="text-sm font-semibold">
            {registeredByStaff ? `${registeredByStaff.name} (${registeredByStaff.staffCode})` : "—"}
          </p>
        </div>
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Assigned staff</p>
          <p className="text-sm font-semibold">{assigned ? `${assigned.name} (${assigned.staffCode})` : "—"}</p>
        </div>
        <div>
          <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Joined</p>
          <p className="text-sm font-semibold">
            {customer.createdAt
              ? new Date(customer.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })
              : "—"}
          </p>
        </div>
        {!showStaffPicker && staff ? (
          <div>
            <p className="text-neutral-500 font-medium text-[10px] uppercase tracking-wider mb-1">Logged in as</p>
            <p className="text-sm font-semibold text-neutral-800">
              {staff.name} ({staff.staffCode})
            </p>
          </div>
        ) : null}
      </div>

      {showStaffPicker ? (
        <PortalCard title="Staff at counter">
          <p className="text-sm text-neutral-500 font-medium mb-3">
            Customer verified by OTP. Choose who is at the counter — saved on each visit in history.
          </p>
          <label className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-gold shrink-0" />
            <select
              className="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium"
              value={actingStaffId || ""}
              onChange={(e) => onActingStaffChange?.(e.target.value || null)}
            >
              <option value="">Select staff member</option>
              {floorStaff.map((s) => (
                <option key={s.id} value={s.id}>
                  {staffSelectOptionLabel(s.id)}
                </option>
              ))}
            </select>
          </label>
        </PortalCard>
      ) : null}

      <PortalCard title="Address (optional)">
        <textarea
          className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium min-h-[80px] focus:border-black focus:outline-none"
          placeholder="House no., street, city, PIN — optional"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <button
          type="button"
          onClick={saveAddress}
          className="mt-3 rounded-xl bg-black px-4 py-2.5 text-xs font-black uppercase tracking-widest text-white"
        >
          Save address
        </button>
      </PortalCard>

      <CustomerInterestCard customerId={customer.id} />

      {!showStaffPicker ? (
      <PortalCard title="Transfer to another staff">
        <p className="text-sm text-neutral-500 font-medium mb-4">
          Choose who this <span className="font-bold">visit</span> should record (including{" "}
          <span className="font-bold">(you)</span>). Nothing is final until you save products below — then assignment returns to whoever is logged in.
        </p>
        {handoffStaffId && handoffStaffId !== staff?.id ? (
          <p className="text-xs font-semibold text-gold mb-4 rounded-lg bg-gold/10 border border-gold/25 px-3 py-2">
            Pending visit for {getStaff(handoffStaffId)?.name || "colleague"} — complete the form and Save to history.
          </p>
        ) : null}
        <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-400 mb-1.5">
          Product / brand (for specialist recommendation)
          <select
            className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium"
            value={transferProductId}
            onChange={(e) => {
              setTransferProductId(e.target.value);
              const p = products.find((x) => x.id === e.target.value);
              if (p?.expertStaffId && p.expertStaffId !== staff?.id) {
                setTransferToId(p.expertStaffId);
              }
            }}
          >
            <option value="">Select product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} · {p.sku}
              </option>
            ))}
          </select>
        </label>
        {transferProduct ? (
          <div className="mt-3">
            <ProductExpertHint
              product={transferProduct}
              currentStaffId={staff?.id}
              onTransferToExpert={transferToExpert}
            />
          </div>
        ) : null}
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <select
            className="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium"
            value={transferToId}
            onChange={(e) => setTransferToId(e.target.value)}
          >
            <option value="">Select staff member</option>
            {floorStaff.map((s) => (
              <option key={s.id} value={s.id}>
                {staffSelectOptionLabel(s.id)}
                {s.id === staff?.id ? " (you)" : ""}
                {transferProduct?.expertStaffId === s.id ? " ★" : ""}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleTransfer()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-neutral-800 shrink-0"
          >
            <ArrowRightLeft className="w-4 h-4 text-gold" />
            Transfer
          </button>
        </div>
      </PortalCard>
      ) : null}

      <PortalCard title="Log visit (one record → history)">
        <p className="text-xs text-neutral-500 font-medium mb-4">
          Search & tick products seen, add notes, then choose <span className="font-bold">Visited</span>,{" "}
          <span className="font-bold">Follow up</span>, or <span className="font-bold">Sold</span>. Date & time save automatically.
        </p>
        <form onSubmit={submitVisit} className="space-y-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400 mb-2">Products seen</p>
            <ProductVisitChecklist
              products={products}
              selectedIds={visitForm.productIds}
              onChange={(productIds) => setVisitForm((f) => ({ ...f, productIds }))}
            />
          </div>
          <TextArea label="Customer thoughts / liked" value={visitForm.customerThoughts} onChange={(v) => setVisitForm({ ...visitForm, customerThoughts: v })} />
          <TextArea label="Enquiry / why no purchase" value={visitForm.enquiryNotes} onChange={(v) => setVisitForm({ ...visitForm, enquiryNotes: v })} />
          <TextArea label="Interested in (type / budget)" value={visitForm.interestedIn} onChange={(v) => setVisitForm({ ...visitForm, interestedIn: v })} />

          <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-400">
            Visit result
            <select
              className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium"
              value={visitForm.outcome}
              onChange={(e) => {
                const outcome = e.target.value;
                setVisitForm({ ...visitForm, outcome });
                if (outcome !== "purchased") {
                  setSoldProductId("");
                  setSalePrice("");
                } else if (visitForm.productIds.length && !soldProductId) {
                  setSoldProductId(visitForm.productIds[0]);
                  const p = products.find((x) => x.id === visitForm.productIds[0]);
                  if (p?.price) setSalePrice(String(p.price));
                }
              }}
            >
              {VISIT_OUTCOMES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          {visitForm.outcome === "purchased" ? (
            <motionSoldFields>
              <label className="text-[10px] font-black uppercase tracking-wider text-neutral-400 block">
                Which product was sold? (from checked above)
                <select
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm"
                  value={soldProductId}
                  onChange={(e) => {
                    setSoldProductId(e.target.value);
                    const p = products.find((x) => x.id === e.target.value);
                    if (p?.price && !salePrice) setSalePrice(String(p.price));
                  }}
                >
                  <option value="">Select</option>
                  {visitForm.productIds.map((id) => {
                    const p = products.find((x) => x.id === id);
                    if (!p) return null;
                    return (
                      <option key={id} value={id}>
                        {p.brand} · {p.sku}
                      </option>
                    );
                  })}
                </select>
              </label>
              {soldProductId ? (
                <ProductExpertHint
                  product={products.find((p) => p.id === soldProductId)}
                  currentStaffId={staff?.id}
                  onTransferToExpert={showStaffPicker ? undefined : transferToExpert}
                />
              ) : null}
              <label className="text-[10px] font-black uppercase tracking-wider text-neutral-400 block">
                Sold price (₹)
                <input
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  placeholder="37200"
                />
              </label>
            </motionSoldFields>
          ) : (
            <p className="text-xs text-neutral-500 font-medium">No price for Visited / Follow up.</p>
          )}

          <button type="submit" className="rounded-xl bg-black px-5 py-3 text-xs font-black uppercase tracking-widest text-white">
            Save to history
          </button>
        </form>
      </PortalCard>

      <PortalCard title="Visit history">
        <p className="text-xs text-neutral-500 font-medium mb-4">
          Everything in one place — products seen, purchased, follow-ups, notes, and which staff helped.
        </p>
        <VisitHistoryList visits={visits} />
      </PortalCard>
    </div>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-400">
      {label}
      <textarea
        className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium min-h-[80px] focus:border-black focus:outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function motionSoldFields({ children }) {
  return <div className="space-y-3 rounded-xl border border-gold/30 bg-gold/5 p-4">{children}</div>;
}