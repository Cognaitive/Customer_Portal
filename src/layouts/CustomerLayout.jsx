import { ShoppingBag } from "lucide-react";
import PortalShell from "../components/portal/PortalShell";
import { getCustomer } from "../mock/boutiqueStore";
import { useBoutiqueAuth } from "../contexts/BoutiqueAuthContext";

export default function CustomerLayout() {
  const { session } = useBoutiqueAuth();
  const customer = getCustomer(session?.customerId);

  return (
    <PortalShell
      badge="Customer"
      title="My Samay journey"
      subtitle={customer ? `${customer.name} · ${customer.registrationNumber}` : ""}
      tabs={[{ label: "Purchases", icon: ShoppingBag, path: "/customer" }]}
    />
  );
}