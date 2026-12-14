import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function OwnerBackLink({ label = "Back to overview" }) {
  return (
    <Link
      to="/owner/overview"
      className="inline-flex items-center gap-2 text-sm font-bold text-neutral-600 hover:text-black"
    >
      <ArrowLeft className="w-4 h-4" />
      {label}
    </Link>
  );
}

export function formatInr(n) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function formatWhen(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}