import { Users } from "lucide-react";
import PortalShell from "../components/portal/PortalShell";
import { getStaff } from "../mock/boutiqueStore";
import { useBoutiqueAuth } from "../contexts/BoutiqueAuthContext";

export default function StaffLayout() {
  const { session } = useBoutiqueAuth();
  const staff = getStaff(session?.staffId);

  return (
    <PortalShell
      badge="Staff"
      title="Boutique desk"
      subtitle={staff ? `Signed in as ${staff.name} · ${staff.staffCode}` : ""}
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