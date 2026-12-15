import { useNavigate } from "react-router-dom";
import { useBoutiqueAuth } from "../../../contexts/BoutiqueAuthContext";
import CustomerFloorProfile from "../CustomerFloorProfile";

export default function CustomerHome() {
  const navigate = useNavigate();
  const { session, logout, setCounterStaffId } = useBoutiqueAuth();

  if (!session?.customerId) {
    return null;
  }

  return (
    <CustomerFloorProfile
      customerId={session.customerId}
      actingStaffId={session.counterStaffId || null}
      onActingStaffChange={(id) => setCounterStaffId(id)}
      showStaffPicker
      back={{
        to: "/login",
        label: "End visit",
        onClick: (e) => {
          e.preventDefault();
          logout();
          navigate("/login");
        },
      }}
    />
  );
}