import { createContext, useContext, useMemo, useState } from "react";
import {
  getCustomerByNameAndPhone,
  listStaff,
  resetMockData,
} from "../mock/boutiqueStore";

const SESSION_KEY = "samay_portal_session_v1";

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
    const staff = listStaff().find(
      (s) => s.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!staff) return { success: false, message: "Account not found (mock)." };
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

  const loginCustomer = async (name, phone) => {
    const customer = getCustomerByNameAndPhone(name, phone);
    if (!customer) {
      return { success: false, message: "No match (mock). Try Aman Verma + 9876543210." };
    }
    persist({ kind: "customer", customerId: customer.id });
    return { success: true };
  };

  const logout = () => persist(null);

  const value = useMemo(
    () => ({
      session,
      loginStaff,
      loginCustomer,
      logout,
      resetMockData: () => {
        resetMockData();
        persist(null);
      },
    }),
    [session]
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