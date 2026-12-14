import { createInitialState } from "./seed";

const STORAGE_KEY = "samay_boutique_mock_v1";

function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function loadRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return createInitialState();
}

function save(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("boutique-store-updated"));
  }
  return state;
}

export function getState() {
  return loadRaw();
}

export function resetMockData() {
  return save(createInitialState());
}

export function nextRegistrationNumber(state) {
  const year = new Date().getFullYear();
  const seq = (state.regSeq || 1) + 1;
  state.regSeq = seq;
  return `SW-${year}-${String(seq).padStart(5, "0")}`;
}

export function listStaff() {
  return getState().staff;
}

export function getStaff(id) {
  return getState().staff.find((s) => s.id === id) || null;
}

export function updateStaffCode(staffId, staffCode) {
  const state = loadRaw();
  state.staff = state.staff.map((s) =>
    s.id === staffId ? { ...s, staffCode: staffCode.trim().toUpperCase() } : s
  );
  save(state);
  return state.staff.find((s) => s.id === staffId);
}

const NEW_CUSTOMER_DAYS = 7;

export function isCustomerNew(customer, days = NEW_CUSTOMER_DAYS) {
  if (!customer?.createdAt) return false;
  const ageMs = Date.now() - new Date(customer.createdAt).getTime();
  return ageMs >= 0 && ageMs < days * 24 * 60 * 60 * 1000;
}

/** All customers, newest registrations first — visible to every staff login. */
export function listAllCustomers() {
  return loadRaw()
    .customers.slice()
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

export function getLatestVisitForCustomer(customerId) {
  return listVisitsForCustomer(customerId)[0] || null;
}

export function searchCustomers(query) {
  const q = (query || "").trim().toLowerCase();
  const customers = listAllCustomers();
  if (!q) return customers;
  return customers.filter(
    (c) =>
      c.phone.includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.registrationNumber.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q))
  );
}

export function getCustomer(id) {
  return loadRaw().customers.find((c) => c.id === id) || null;
}

export function getCustomerByPhoneAndReg(phone, registrationNumber) {
  const p = (phone || "").trim();
  const r = (registrationNumber || "").trim().toUpperCase();
  return (
    loadRaw().customers.find(
      (c) => c.phone === p && c.registrationNumber.toUpperCase() === r
    ) || null
  );
}

export function getCustomerByNameAndPhone(name, phone) {
  const p = (phone || "").trim();
  const n = (name || "").trim().toLowerCase();
  return (
    loadRaw().customers.find(
      (c) => c.phone === p && c.name.trim().toLowerCase() === n
    ) || null
  );
}

export function createCustomer({
  name,
  email,
  phone,
  address,
  assignedStaffId,
  createdByStaffId,
}) {
  const state = loadRaw();
  const registrationNumber = nextRegistrationNumber(state);
  const customer = {
    id: uid("c"),
    registrationNumber,
    name: name.trim(),
    email: (email || "").trim(),
    phone: phone.trim(),
    address: (address || "").trim(),
    createdByStaffId: createdByStaffId || assignedStaffId || null,
    assignedStaffId: assignedStaffId || createdByStaffId || null,
    createdAt: new Date().toISOString(),
  };
  state.customers.push(customer);
  save(state);
  return customer;
}

export function updateCustomerAddress(customerId, address) {
  const state = loadRaw();
  state.customers = state.customers.map((c) =>
    c.id === customerId ? { ...c, address: (address || "").trim() } : c
  );
  save(state);
  return getCustomer(customerId);
}

export function assignStaff(customerId, staffId) {
  const state = loadRaw();
  state.customers = state.customers.map((c) =>
    c.id === customerId ? { ...c, assignedStaffId: staffId || null } : c
  );
  save(state);
  return getCustomer(customerId);
}

/** Staff hands customer to another consultant; updates assignment + latest visit. */
export function transferCustomerToStaff(customerId, newStaffId) {
  if (!newStaffId) return null;
  const state = loadRaw();
  state.customers = state.customers.map((c) =>
    c.id === customerId ? { ...c, assignedStaffId: newStaffId } : c
  );
  const latest = state.visits
    .filter((v) => v.customerId === customerId)
    .sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate))[0];
  if (latest && latest.assistingStaffId !== newStaffId) {
    state.visits = state.visits.map((v) =>
      v.id === latest.id
        ? {
            ...v,
            transferredFromStaffId: v.assistingStaffId,
            assistingStaffId: newStaffId,
          }
        : v
    );
  }
  save(state);
  return getCustomer(customerId);
}

export function listVisitsForCustomer(customerId) {
  return loadRaw()
    .visits.filter((v) => v.customerId === customerId)
    .sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate));
}

export function addVisit({
  customerId,
  assistingStaffId,
  productsViewed = [],
  customerThoughts = "",
  enquiryNotes = "",
  interestedIn = "",
  outcome = "viewed_only",
}) {
  const state = loadRaw();
  const visit = {
    id: uid("v"),
    customerId,
    visitDate: new Date().toISOString(),
    assistingStaffId,
    transferredFromStaffId: null,
    productsViewed,
    customerThoughts,
    enquiryNotes,
    interestedIn,
    outcome,
    sales: [],
  };
  state.visits.push(visit);
  save(state);
  return visit;
}

export function transferVisitStaff(visitId, newStaffId) {
  const state = loadRaw();
  state.visits = state.visits.map((v) => {
    if (v.id !== visitId) return v;
    return {
      ...v,
      transferredFromStaffId: v.assistingStaffId,
      assistingStaffId: newStaffId,
    };
  });
  save(state);
  return state.visits.find((v) => v.id === visitId);
}

export function addSaleToVisit(visitId, { product, soldPrice, quantity, staff }) {
  const state = loadRaw();
  const sale = {
    id: uid("sale"),
    productId: product.id,
    productTitle: product.title,
    sku: product.sku,
    quantity: quantity || 1,
    soldPrice: Number(soldPrice),
    soldAt: new Date().toISOString(),
    soldByStaffId: staff.id,
    staffCode: staff.staffCode,
    staffName: staff.name,
  };
  state.visits = state.visits.map((v) => {
    if (v.id !== visitId) return v;
    return {
      ...v,
      outcome: "purchased",
      sales: [...(v.sales || []), sale],
    };
  });
  save(state);
  return sale;
}

const DEFAULT_PRODUCT_EXPERTS = {
  p1: "s1",
  p2: "s2",
  p3: "s1",
  p4: "s2",
};

export function listProducts() {
  return loadRaw().products.map((p) => ({
    ...p,
    expertStaffId: p.expertStaffId ?? DEFAULT_PRODUCT_EXPERTS[p.id] ?? null,
  }));
}

export function getProductExpertStaffId(productId) {
  const product = listProducts().find((p) => p.id === productId);
  return product?.expertStaffId || null;
}

/** Owner sets who is strongest at demonstrating each model. */
export function setProductExpertStaff(productId, staffId) {
  const state = loadRaw();
  state.products = state.products.map((p) =>
    p.id === productId ? { ...p, expertStaffId: staffId || null } : p
  );
  save(state);
  return listProducts().find((p) => p.id === productId);
}

/** Products this staff is the owner’s recommended specialist for. */
export function getExpertProductsForStaff(staffId) {
  if (!staffId) return [];
  return listProducts().filter((p) => p.expertStaffId === staffId);
}