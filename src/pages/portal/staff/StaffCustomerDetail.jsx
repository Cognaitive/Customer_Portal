import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRightLeft, Package } from "lucide-react";
import toast from "react-hot-toast";
import { PortalCard } from "../../../components/portal/PortalShell";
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
} from "../../../mock/boutiqueStore";
import { useBoutiqueAuth } from "../../../contexts/BoutiqueAuthContext";
import { useBoutiqueStore } from "../../../mock/useBoutiqueStore";
import ProductSearchPicker from "../../../components/portal/ProductSearchPicker";
import ProductExpertHint, { ExpertStaffLabel } from "../../../components/portal/ProductExpertHint";
import {
  staffRecommendationText,
  staffSelectOptionLabel,
} from "../../../components/portal/StaffProductRecommendation";

const OUTCOMES = [
  { value: "viewed_only", label: "Viewed only" },
  { value: "follow_up", label: "Follow-up" },
  { value: "purchased", label: "Purchased" },
];

export default function StaffCustomerDetail() {
  const { customerId } = useParams();
  const { session } = useBoutiqueAuth();
  const staff = getStaff(session.staffId);
  const store = useBoutiqueStore();

  const customer = useMemo(() => getCustomer(customerId), [customerId, store]);
  const visits = useMemo(() => listVisitsForCustomer(customerId), [customerId, store]);
  const products = useMemo(() => listProducts(), [store]);

  const [visitForm, setVisitForm] = useState({
    customerThoughts: "",
    enquiryNotes: "",
    interestedIn: "",
    outcome: "viewed_only",
    productIds: [],
  });

  const [saleVisitId, setSaleVisitId] = useState("");
  const [saleProductId, setSaleProductId] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [transferToId, setTransferToId] = useState("");
  const [transferProductId, setTransferProductId] = useState("");
  const [address, setAddress] = useState("");

  const floorStaff = useMemo(
    () => listStaff().filter((s) => s.role === "staff" && s.id !== staff?.id),
    [store, staff?.id]
  );

  useEffect(() => {
    setAddress(customer?.address || "");
  }, [customer?.id, customer?.address]);

  if (!customer) {
    return (
      <PortalCard title="Customer">
        <p className="text-sm text-neutral-600">Not found.</p>
        <Link to="/staff/customers" className="text-gold text-sm font-bold mt-4 inline-block">
          ← Back
        </Link>
      </PortalCard>
    );
  }

  const assigned = getStaff(customer.assignedStaffId);
  const registeredByStaff = getStaff(customer.createdByStaffId) || assigned;

  const saveAddress = () => {
    updateCustomerAddress(customer.id, address);
    toast.success("Address saved");
  };

  const toggleProduct = (id) => {
    setVisitForm((f) => ({
      ...f,
      productIds: f.productIds.includes(id)
        ? f.productIds.filter((x) => x !== id)
        : [...f.productIds, id],
    }));
  };

  const logVisit = (e) => {
    e.preventDefault();
    const viewed = products.filter((p) => visitForm.productIds.includes(p.id));
    addVisit({
      customerId: customer.id,
      assistingStaffId: staff.id,
      productsViewed: viewed,
      customerThoughts: visitForm.customerThoughts,
      enquiryNotes: visitForm.enquiryNotes,
      interestedIn: visitForm.interestedIn,
      outcome: visitForm.outcome,
    });
    toast.success("Visit logged (mock)");
    setVisitForm({
      customerThoughts: "",
      enquiryNotes: "",
      interestedIn: "",
      outcome: "viewed_only",
      productIds: [],
    });
  };

  const recordSale = (e) => {
    e.preventDefault();
    if (!saleVisitId || !saleProductId || !salePrice) {
      toast.error("Select visit, product, and price");
      return;
    }
    const product = products.find((p) => p.id === saleProductId);
    addSaleToVisit(saleVisitId, {
      product,
      soldPrice: salePrice,
      quantity: 1,
      staff,
    });
    toast.success("Sale recorded — IMS stock sync later (mock)");
    setSalePrice("");
  };

  const transferProduct = products.find((p) => p.id === transferProductId);

  const handleTransfer = (staffIdOverride) => {
    const targetId = staffIdOverride || transferToId;
    if (!targetId) {
      toast.error("Choose a staff member");
      return;
    }
    transferCustomerToStaff(customer.id, targetId);
    const next = getStaff(targetId);
    toast.success(`Transferred to ${next?.name || "staff"} (mock)`);
    setTransferToId("");
    setTransferProductId("");
  };

  const transferToExpert = (staffId) => {
    setTransferToId(staffId);
    handleTransfer(staffId);
  };

  const onProductPicked = (id, product) => {
    setSaleProductId(id);
    if (product?.price && !salePrice) {
      setSalePrice(String(product.price));
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/staff/customers"
        className="inline-flex items-center gap-2 text-sm font-bold text-neutral-600 hover:text-black"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to search
      </Link>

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
      </div>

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

      <PortalCard title="Transfer to another staff">
        <p className="text-sm text-neutral-500 font-medium mb-4">
          Hand this customer to a colleague. Pick a product to see the owner’s recommended specialist, or choose any staff below.
        </p>
        <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-400 mb-1.5">
          Product to show (for specialist recommendation)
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

      <PortalCard title="Log today’s visit">
        <form onSubmit={logVisit} className="space-y-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400 mb-2">Products seen</p>
            <div className="flex flex-wrap gap-2">
              {products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProduct(p.id)}
                  className={`text-left rounded-xl border px-3 py-2 text-[11px] font-bold max-w-[200px] ${
                    visitForm.productIds.includes(p.id)
                      ? "border-black bg-black text-white"
                      : "border-neutral-200 bg-white text-neutral-700"
                  }`}
                >
                  <span>{p.brand} · {p.sku}</span>
                  <span className={`block mt-1 ${visitForm.productIds.includes(p.id) ? "text-gold" : ""}`}>
                    <ExpertStaffLabel staffId={p.expertStaffId} />
                  </span>
                </button>
              ))}
            </div>
            {visitForm.productIds.length > 0 ? (
              <div className="mt-3 space-y-2">
                {visitForm.productIds.map((id) => {
                  const p = products.find((x) => x.id === id);
                  if (!p) return null;
                  return (
                    <ProductExpertHint
                      key={id}
                      product={p}
                      currentStaffId={staff?.id}
                      onTransferToExpert={transferToExpert}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
          <TextArea label="Customer thoughts" value={visitForm.customerThoughts} onChange={(v) => setVisitForm({ ...visitForm, customerThoughts: v })} />
          <TextArea label="Enquiry / why no purchase" value={visitForm.enquiryNotes} onChange={(v) => setVisitForm({ ...visitForm, enquiryNotes: v })} />
          <TextArea label="Interested in (type / budget)" value={visitForm.interestedIn} onChange={(v) => setVisitForm({ ...visitForm, interestedIn: v })} />
          <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-400">
            Outcome
            <select
              className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium"
              value={visitForm.outcome}
              onChange={(e) => setVisitForm({ ...visitForm, outcome: e.target.value })}
            >
              {OUTCOMES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="rounded-xl bg-black px-5 py-3 text-xs font-black uppercase tracking-widest text-white">
            Save visit
          </button>
        </form>
      </PortalCard>

      <PortalCard title="Record sale (mock IMS stock)">
        <form onSubmit={recordSale} className="grid sm:grid-cols-2 gap-4">
          <label className="text-[10px] font-black uppercase tracking-wider text-neutral-400">
            Visit
            <select
              className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm"
              value={saleVisitId}
              onChange={(e) => setSaleVisitId(e.target.value)}
            >
              <option value="">Select visit</option>
              {visits.map((v) => (
                <option key={v.id} value={v.id}>
                  {new Date(v.visitDate).toLocaleString("en-IN")} · {v.outcome}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2 space-y-3">
            <ProductSearchPicker products={products} value={saleProductId} onChange={onProductPicked} />
            {saleProductId ? (
              <ProductExpertHint
                product={products.find((p) => p.id === saleProductId)}
                currentStaffId={staff?.id}
                onTransferToExpert={transferToExpert}
              />
            ) : null}
          </div>
          <label className="text-[10px] font-black uppercase tracking-wider text-neutral-400 sm:col-span-2">
            Sold price (₹)
            <input
              className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              placeholder="37200"
            />
          </label>
          <p className="sm:col-span-2 text-xs text-neutral-500 font-medium">
            Staff on sale: <span className="font-bold text-neutral-800">{staff.name} ({staff.staffCode})</span>
          </p>
          <button type="submit" className="sm:col-span-2 rounded-xl bg-black px-5 py-3 text-xs font-black uppercase tracking-widest text-white w-fit">
            Record sale
          </button>
        </form>
      </PortalCard>

      <PortalCard title="Visit history">
        {visits.length === 0 ? (
          <p className="text-sm text-neutral-500">No visits yet.</p>
        ) : (
          <ul className="space-y-6">
            {visits.map((v) => {
              const helper = getStaff(v.assistingStaffId);
              return (
                <li key={v.id} className="rounded-xl border border-neutral-200 overflow-hidden">
                  <div className="bg-neutral-50 px-5 py-3 border-b border-neutral-100 flex flex-wrap justify-between gap-2">
                    <span className="text-xs font-bold">{new Date(v.visitDate).toLocaleString("en-IN")}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{v.outcome}</span>
                  </div>
                  <div className="p-5 space-y-3 text-sm">
                    <p>
                      <span className="font-bold">Staff:</span> {helper?.name} ({helper?.staffCode})
                      {helper && staffRecommendationText(helper.id) ? (
                        <span className="block text-[11px] text-gold font-semibold mt-0.5">
                          Shows: {staffRecommendationText(helper.id)}
                        </span>
                      ) : null}
                    </p>
                    {v.transferredFromStaffId ? (
                      <p className="text-xs text-neutral-500">Transferred from {getStaff(v.transferredFromStaffId)?.name}</p>
                    ) : null}
                    <p><span className="font-bold">Thoughts:</span> {v.customerThoughts || "—"}</p>
                    <p><span className="font-bold">Enquiry:</span> {v.enquiryNotes || "—"}</p>
                    <p><span className="font-bold">Interested in:</span> {v.interestedIn || "—"}</p>
                    <motionProducts products={v.productsViewed} />
                    {v.sales?.length ? (
                      <ul className="mt-3 space-y-2">
                        {v.sales.map((s) => (
                          <li
                            key={s.id}
                            className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3 rounded-lg bg-neutral-50 border border-neutral-100"
                          >
                            <Package className="w-4 h-4 text-gold shrink-0" />
                            <span className="text-xs font-bold min-w-0 flex-1">{s.productTitle}</span>
                            <span className="text-[10px] font-semibold text-neutral-600 whitespace-nowrap">
                              {formatPurchaseWhen(s.soldAt, v.visitDate)}
                            </span>
                            <span className="text-xs text-neutral-500 whitespace-nowrap">
                              ₹{s.soldPrice.toLocaleString("en-IN")} · {s.staffCode}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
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

function formatPurchaseWhen(soldAt, visitDate) {
  const when = soldAt || visitDate;
  if (!when) return "—";
  return new Date(when).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function motionProducts({ products }) {
  if (!products?.length) return <p className="text-xs text-neutral-500">No products logged.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {products.map((p) => (
        <span key={p.id || p.sku} className="text-[10px] font-black uppercase tracking-wider bg-white border border-neutral-200 px-2 py-1 rounded-lg">
          {p.brand} {p.sku}
        </span>
      ))}
    </div>
  );
}