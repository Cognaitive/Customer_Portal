import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getCustomerByPhone, listStaff } from "../mock/boutiqueStore";
import {
  MOCK_CUSTOMER_OTP,
  storePendingCustomerOtp,
  verifyPendingCustomerOtp,
} from "../mock/customerOtp";

const SESSION_KEY = "samay_portal_session_v1";

/** Old demo emails still resolve after IMS staff sync. */
const LEGACY_STAFF_EMAIL = {
  "rahul@samaywatch.in": "shabnam1@samaywatch.com",
  "priya@samaywatch.in": "monika@samaywatch.com",
};

const BoutiqueAuthContext = createContext(null);

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function BoutiqueAuthProvider({ children }) {
  const [session, setSession] = useState(() => readSession());

  const persist = (next) => {
    if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else localStorage.removeItem(SESSION_KEY);
    setSession(next);
  };

  const loginStaff = async (email, password, roleHint) => {
    const trimmed = email.trim().toLowerCase();
    const normalized = LEGACY_STAFF_EMAIL[trimmed] || trimmed;
    const staff = listStaff().find((s) => s.email.toLowerCase() === normalized);
    if (!staff) {
      return {
        success: false,
        message:
          "Account not found. Use an IMS staff email (e.g. shabnam1@samaywatch.com).",
      };
    }
    if (roleHint === "owner" && staff.role !== "owner") {
      return { success: false, message: "Use staff login for this account." };
    }
    if (roleHint === "staff" && staff.role !== "staff") {
      return { success: false, message: "Use owner login for this account." };
    }
    const expected = staff.role === "owner" ? "owner" : "staff";
    if (password !== expected) {
      return { success: false, message: `Mock password is "${expected}".` };
    }
    persist({ kind: staff.role, staffId: staff.id });
    return { success: true };
  };

  const requestCustomerOtp = async (phone) => {
    const customer = getCustomerByPhone(phone);
    if (!customer) {
      return {
        success: false,
        message: "No registered customer on this number. Register them in staff CRM first.",
      };
    }
    storePendingCustomerOtp({ phone, customerId: customer.id });
    return {
      success: true,
      customerName: customer.name,
      mockOtp: MOCK_CUSTOMER_OTP,
    };
  };

  const verifyCustomerOtp = async (phone, otp) => {
    const check = verifyPendingCustomerOtp(phone, otp);
    if (!check.ok) {
      return { success: false, message: check.message };
    }
    const customer = getCustomerByPhone(phone);
    persist({
      kind: "customer",
      customerId: check.customerId,
      counterStaffId: customer?.assignedStaffId || null,
    });
    return { success: true };
  };

  const setCounterStaffId = useCallback(
    (staffId) => {
      if (session?.kind !== "customer") return;
      persist({ ...session, counterStaffId: staffId || null });
    },
    [session]
  );

  const logout = () => persist(null);

  const value = useMemo(
    () => ({
      session,
      loginStaff,
      requestCustomerOtp,
      verifyCustomerOtp,
      setCounterStaffId,
      logout,
    }),
    [session, setCounterStaffId]
  );

  return (
    <BoutiqueAuthContext.Provider value={value}>{children}</BoutiqueAuthContext.Provider>
  );
}

export function useBoutiqueAuth() {
  const ctx = useContext(BoutiqueAuthContext);
  if (!ctx) throw new Error("useBoutiqueAuth must be used within BoutiqueAuthProvider");
  return ctx;
}