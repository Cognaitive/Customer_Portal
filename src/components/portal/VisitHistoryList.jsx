import { Package, Eye } from "lucide-react";
import { formatVisitOutcome } from "../../utils/visitOutcome";
import { formatWhen } from "./OwnerBackLink";
import { getStaff, staffDisplay } from "../../mock/boutiqueStore";
import StaffProfileLink from "./StaffProfileLink";
import { cn } from "../../utils/cn";

export default function VisitHistoryList({ visits }) {
  if (visits.length === 0) {
    return <p className="text-sm text-neutral-500">No visits yet.</p>;
  }

  return (
    <ul className="space-y-5">
      {visits.map((v) => (
        <VisitHistoryItem key={v.id} visit={v} />
      ))}
    </ul>
  );
}

function VisitHistoryItem({ visit: v }) {
  const soldIds = new Set((v.sales || []).map((s) => s.productId));
  const seenOnly = (v.productsViewed || []).filter((p) => !soldIds.has(p.id));
  const hasSales = (v.sales || []).length > 0;

  return (
    <li className="rounded-xl border border-neutral-200 overflow-hidden">
      <motionVisitHeader>
        <span className="text-xs font-bold text-neutral-900">{formatWhen(v.visitDate)}</span>
        <OutcomeBadge outcome={v.outcome} hasSales={hasSales} />
      </motionVisitHeader>

      <motionVisitBody>
        <p className="text-xs text-neutral-600">
          <span className="font-bold text-neutral-800">Staff: </span>
          <StaffProfileLink staffId={v.assistingStaffId} />
        </p>
        {v.transferredFromStaffId ? (
          <p className="text-xs text-neutral-500">
            Transferred from {getStaff(v.transferredFromStaffId)?.name || "—"}
          </p>
        ) : null}

        <motionVisitSection icon={Eye} title="Products seen">
          {v.productsViewed?.length ? (
            <ul className="space-y-1.5">
              {v.productsViewed.map((p) => (
                <li key={p.id || p.sku} className="text-xs text-neutral-800 flex justify-between gap-2">
                  <span>
                    <span className="font-bold text-gold">{p.brand}</span> · {p.sku}
                  </span>
                  {soldIds.has(p.id) ? (
                    <span className="text-[9px] font-black uppercase text-emerald-700 shrink-0">Bought</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-neutral-500">None logged</p>
          )}
        </motionVisitSection>

        {hasSales ? (
          <motionVisitSection icon={Package} title="Purchased">
            <ul className="space-y-2">
              {v.sales.map((s) => {
                const seller = staffDisplay(s.soldByStaffId, s);
                return (
                  <li
                    key={s.id}
                    className="rounded-lg bg-emerald-50/80 border border-emerald-100 px-3 py-2 text-xs"
                  >
                    <p className="font-bold text-neutral-900">{s.productTitle}</p>
                    <p className="text-neutral-500 font-mono text-[10px] mt-0.5">{s.sku}</p>
                    <p className="text-neutral-600 mt-1">
                      ₹{s.soldPrice.toLocaleString("en-IN")} · {formatWhen(s.soldAt || v.visitDate)} · {seller.name}
                    </p>
                  </li>
                );
              })}
            </ul>
          </motionVisitSection>
        ) : (
          <p className="text-xs text-neutral-500 italic">No purchase this visit</p>
        )}

        {seenOnly.length > 0 && hasSales ? (
          <motionVisitSection icon={Eye} title="Seen but not bought">
            <ul className="space-y-1">
              {seenOnly.map((p) => (
                <li key={p.id || p.sku} className="text-xs text-neutral-600">
                  {p.brand} · {p.sku}
                </li>
              ))}
            </ul>
          </motionVisitSection>
        ) : null}

        {(v.customerThoughts || v.enquiryNotes || v.interestedIn) && (
          <div className="pt-2 border-t border-neutral-100 space-y-1 text-xs text-neutral-700">
            {v.customerThoughts ? (
              <p>
                <span className="font-bold">Thoughts:</span> {v.customerThoughts}
              </p>
            ) : null}
            {v.enquiryNotes ? (
              <p>
                <span className="font-bold">Enquiry:</span> {v.enquiryNotes}
              </p>
            ) : null}
            {v.interestedIn ? (
              <p>
                <span className="font-bold">Interested in:</span> {v.interestedIn}
              </p>
            ) : null}
          </div>
        )}
      </motionVisitBody>
    </li>
  );
}

function OutcomeBadge({ outcome, hasSales }) {
  const label = hasSales ? "Sold" : formatVisitOutcome(outcome);
  const style =
    hasSales || outcome === "purchased"
      ? "bg-emerald-100 text-emerald-800"
      : outcome === "follow_up"
        ? "bg-amber-100 text-amber-900"
        : "bg-neutral-200 text-neutral-700";

  return (
    <span className={cn("text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md", style)}>
      {label}
    </span>
  );
}

function motionVisitHeader({ children }) {
  return (
    <motionDiv1>
      {children}
    </motionDiv1>
  );
}

function motionVisitBody({ children }) {
  return (
    <motionDiv2>
      {children}
    </motionDiv2>
  );
}

function motionDiv1({ children }) {
  return <div className="bg-neutral-50 px-5 py-3 border-b border-neutral-100 flex flex-wrap justify-between gap-2 items-center">{children}</div>;
}

function motionDiv2({ children }) {
  return <motionDiv3>{children}</motionDiv3>;
}

function motionDiv3({ children }) {
  return <div className="p-5 space-y-4 text-sm">{children}</div>;
}

function motionVisitSection({ icon: Icon, title, children }) {
  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 mb-2">
        <Icon className="w-3.5 h-3.5" />
        {title}
      </p>
      {children}
    </div>
  );
}