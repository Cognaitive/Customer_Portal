import { BarChart3, Sparkles, UserCog, Users } from "lucide-react";
import PortalShell from "../components/portal/PortalShell";
import { getStaff } from "../mock/boutiqueStore";
import { useBoutiqueAuth } from "../contexts/BoutiqueAuthContext";

export default function OwnerLayout() {
  const { session } = useBoutiqueAuth();
  const owner = getStaff(session?.staffId);

  return (
    <PortalShell
      badge="Owner"
      title="Store oversight"
      subtitle={owner ? `Welcome, ${owner.name}` : ""}
      tabs={[
        {
          label: "Overview",
          icon: BarChart3,
          path: "/owner/overview",
          match: (p) => p.startsWith("/owner/overview"),
        },
        { label: "Assignments", icon: UserCog, path: "/owner/assignments" },
        { label: "Product specialists", icon: Sparkles, path: "/owner/product-experts" },
        { label: "Staff codes", icon: Users, path: "/owner/team" },
      ]}
    />
  );
}