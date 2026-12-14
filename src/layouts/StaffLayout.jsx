import { Users } from "lucide-react";
import PortalShell from "../components/portal/PortalShell";
import { getStaff } from "../mock/boutiqueStore";
import { useBoutiqueAuth } from "../contexts/BoutiqueAuthContext";
import { staffRecommendationText } from "../components/portal/StaffProductRecommendation";
import { useBoutiqueStore } from "../mock/useBoutiqueStore";

export default function StaffLayout() {
  const { session } = useBoutiqueAuth();
  useBoutiqueStore();
  const staff = getStaff(session?.staffId);
  const rec = staff ? staffRecommendationText(staff.id) : null;

  return (
    <PortalShell
      badge="Staff"
      title="Boutique desk"
      subtitle={
        staff
          ? rec
            ? `${staff.name} · ${staff.staffCode} — Shows: ${rec}`
            : `Signed in as ${staff.name} · ${staff.staffCode}`
          : ""
      }
      tabs={[
        {
          label: "Customers",
          icon: Users,
          path: "/staff/customers",
          match: (p) => p.startsWith("/staff/customers"),
        },
      ]}
    />
  );
}