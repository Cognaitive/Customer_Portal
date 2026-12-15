import { useParams } from "react-router-dom";
import { useBoutiqueAuth } from "../../../contexts/BoutiqueAuthContext";
import { getStaff } from "../../../mock/boutiqueStore";
import CustomerFloorProfile from "../CustomerFloorProfile";

export default function StaffCustomerDetail() {
  const { customerId } = useParams();
  const { session } = useBoutiqueAuth();
  const staff = getStaff(session.staffId);

  return (
    <CustomerFloorProfile
      customerId={customerId}
      actingStaffId={staff?.id}
      back={{ to: "/staff/customers", label: "Back to search" }}
    />
  );
}