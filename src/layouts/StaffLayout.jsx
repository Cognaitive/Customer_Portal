import { Users } from "lucide-react";
import PortalShell from "../components/portal/PortalShell";
import { getStaff } from "../mock/boutiqueStore";
import { useBoutiqueAuth } from "../contexts/BoutiqueAuthContext";
import { useBoutiqueStore } from "../mock/useBoutiqueStore";

export default function StaffLayout() {
  const { session } = useBoutiqueAuth();
  useBoutiqueStore();
  const staff = getStaff(session?.staffId);

  return (
    <PortalShell
      badge="Staff"
      title="Boutique desk"
      subtitle={
        staff
          ? `${staff.name} · ${staff.staffCode} — tap a staff name on a customer card for their profile`
          : ""
      }
      tabs={[
        {
          label: "Customers",
          icon: Users,
          path: "/staff/customers",
          match: (p) => p.startsWith("/staff/customers") || p.startsWith("/staff/team"),
        },
      ]}
    />
  );
}