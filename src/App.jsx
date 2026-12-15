import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { BoutiqueAuthProvider } from "./contexts/BoutiqueAuthContext";
import RequireAuth from "./components/portal/RequireAuth";
import LoginPage from "./pages/portal/LoginPage";
import StaffLayout from "./layouts/StaffLayout";
import OwnerLayout from "./layouts/OwnerLayout";
import CustomerLayout from "./layouts/CustomerLayout";
import StaffCustomers from "./pages/portal/staff/StaffCustomers";
import StaffCustomerDetail from "./pages/portal/staff/StaffCustomerDetail";
import StaffMemberProfile from "./pages/portal/staff/StaffMemberProfile";
import OwnerOverview from "./pages/portal/owner/OwnerOverview";
import OwnerStaffDashboard from "./pages/portal/owner/OwnerStaffDashboard";
import OwnerCustomersDashboard from "./pages/portal/owner/OwnerCustomersDashboard";
import OwnerProductsDashboard from "./pages/portal/owner/OwnerProductsDashboard";
import OwnerRevenueDashboard from "./pages/portal/owner/OwnerRevenueDashboard";
import OwnerDailyDashboard from "./pages/portal/owner/OwnerDailyDashboard";
import OwnerAssignments from "./pages/portal/owner/OwnerAssignments";
import OwnerProductExperts from "./pages/portal/owner/OwnerProductExperts";
import OwnerTeam from "./pages/portal/owner/OwnerTeam";
import CustomerHome from "./pages/portal/customer/CustomerHome";

export default function App() {
  return (
    <BoutiqueAuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/staff"
            element={
              <RequireAuth kind="staff">
                <StaffLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="customers" replace />} />
            <Route path="customers" element={<StaffCustomers />} />
            <Route path="customers/:customerId" element={<StaffCustomerDetail />} />
            <Route path="team/:staffId" element={<StaffMemberProfile />} />
          </Route>

          <Route
            path="/owner"
            element={
              <RequireAuth kind="owner">
                <OwnerLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<OwnerOverview />} />
            <Route path="overview/staff" element={<OwnerStaffDashboard />} />
            <Route path="overview/customers" element={<OwnerCustomersDashboard />} />
            <Route path="overview/products" element={<OwnerProductsDashboard />} />
            <Route path="overview/revenue" element={<OwnerRevenueDashboard />} />
            <Route path="overview/daily" element={<OwnerDailyDashboard />} />
            <Route path="assignments" element={<OwnerAssignments />} />
            <Route path="product-experts" element={<OwnerProductExperts />} />
            <Route path="team" element={<OwnerTeam />} />
          </Route>

          <Route
            path="/customer"
            element={
              <RequireAuth kind="customer">
                <CustomerLayout />
              </RequireAuth>
            }
          >
            <Route index element={<CustomerHome />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster position="top-center" toastOptions={{ className: "text-sm font-medium" }} />
      </BrowserRouter>
    </BoutiqueAuthProvider>
  );
}