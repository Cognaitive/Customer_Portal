import { ClipboardList } from "lucide-react";
import PortalShell from "../components/portal/PortalShell";
import { getCustomer } from "../mock/boutiqueStore";
import { useBoutiqueAuth } from "../contexts/BoutiqueAuthContext";

export default function CustomerLayout() {
  const { session } = useBoutiqueAuth();
  const customer = getCustomer(session?.customerId);

  return (
    <PortalShell
      badge="Counter"
      title="Customer visit"
      subtitle={
        customer
          ? `${customer.name} · ${customer.phone} · ${customer.registrationNumber}`
          : "Phone verified"
      }
      tabs={[{ label: "Profile & history", icon: ClipboardList, path: "/customer" }]}
    />
  );
}