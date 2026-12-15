import { createInitialState } from "./seed";

const STORAGE_KEY = "samay_boutique_mock_v1";
/** Bump when IMS staff/product catalog in seed changes — refreshes catalog in saved mock data. */
const MOCK_DATA_VERSION = 4;

function uniqueBrands(products) {
  const seen = new Set();
  const brands = [];
  for (const p of products || []) {
    if (p.brand && !seen.has(p.brand)) {
      seen.add(p.brand);
      brands.push(p.brand);
    }
  }
  return brands;
}

function migrateToBrandExperts(state) {
  const experts = { ...(state.brandExperts || {}) };
  for (const p of state.products || []) {
    if (p.brand && p.expertStaffId && experts[p.brand] == null) {
      experts[p.brand] = p.expertStaffId;
    }
  }
  const fresh = createInitialState();
  for (const brand of uniqueBrands(fresh.products)) {
    if (experts[brand] == null && fresh.brandExperts?.[brand]) {
      experts[brand] = fresh.brandExperts[brand];
    }
  }
  const products = (state.products || []).map(({ expertStaffId: _e, ...p }) => p);
  return { ...state, products, brandExperts: experts, mockDataVersion: MOCK_DATA_VERSION };
}

function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function mergeCatalogFromSeed(state) {
  const fresh = createInitialState();
  const prev = state.brandExperts || {};
  const brandExperts = {};
  for (const brand of uniqueBrands(fresh.products)) {
    brandExperts[brand] = prev[brand] ?? fresh.brandExperts?.[brand] ?? null;
  }
  return {
    ...state,
    staff: fresh.staff,
    products: fresh.products,
    brandExperts,
    mockDataVersion: MOCK_DATA_VERSION,
  };
}

function loadRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      let state = JSON.parse(raw);
      const hasImsStaff = state.staff?.some(
        (s) => s.email?.toLowerCase() === "shabnam1@samaywatch.com"
      );
      const catalogOk =
        hasImsStaff &&
        (state.products?.length ?? 0) >= 20 &&
        state.mockDataVersion >= MOCK_DATA_VERSION;
      if (!catalogOk) {
        state = mergeCatalogFromSeed(state);
      }
      let needsSave = !catalogOk;
      if ((state.mockDataVersion ?? 0) < MOCK_DATA_VERSION || !state.brandExperts) {
        state = migrateToBrandExperts(state);
        needsSave = true;
      }
      const synced = syncSaleStaffLabels(state);
      if (synced !== state) needsSave = true;
      if (needsSave) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(synced));
      }
      return synced;
    }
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

/** Always show the current staff registry name (matches owner + staff login). */
export function staffDisplay(soldByStaffId, saleFallback = {}) {
  const s = getStaff(soldByStaffId);
  return {
    name: s?.name || saleFallback.staffName || "—",
    staffCode: s?.staffCode || saleFallback.staffCode || "—",
  };
}

function syncSaleStaffLabels(state) {
  const staffById = Object.fromEntries(state.staff.map((s) => [s.id, s]));
  let changed = false;
  const visits = state.visits.map((v) => ({
    ...v,
    sales: (v.sales || []).map((sale) => {
      const s = staffById[sale.soldByStaffId];
      if (!s) return sale;
      if (sale.staffName === s.name && sale.staffCode === s.staffCode) return sale;
      changed = true;
      return { ...sale, staffName: s.name, staffCode: s.staffCode };
    }),
  }));
  return changed ? { ...state, visits } : state;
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

export function getCustomerByPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  const needle = digits.length <= 10 ? digits : digits.slice(-10);
  if (needle.length < 10) return null;
  return (
    loadRaw().customers.find((c) => {
      const cp = String(c.phone || "").replace(/\D/g, "");
      const c10 = cp.length <= 10 ? cp : cp.slice(-10);
      return c10 === needle;
    }) || null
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
  const prev = state.customers.find((c) => c.id === customerId);
  if (!prev) return null;
  if (prev.assignedStaffId === newStaffId) {
    return getCustomer(customerId);
  }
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

function brandExpertsMap() {
  return loadRaw().brandExperts || {};
}

export function listProducts() {
  const experts = brandExpertsMap();
  return loadRaw().products.map((p) => ({
    ...p,
    expertStaffId: experts[p.brand] ?? null,
  }));
}

/** Unique brands in catalog with how many models/SKUs exist. */
export function listBrandCatalog() {
  const counts = {};
  for (const p of loadRaw().products) {
    if (!p.brand) continue;
    counts[p.brand] = (counts[p.brand] || 0) + 1;
  }
  return uniqueBrands(loadRaw().products).map((brand) => ({
    brand,
    modelCount: counts[brand] || 0,
  }));
}

export function getBrandExpertStaffId(brand) {
  if (!brand) return null;
  return brandExpertsMap()[brand] || null;
}

export function getProductExpertStaffId(productId) {
  const product = listProducts().find((p) => p.id === productId);
  return product?.expertStaffId || null;
}

/** Owner assigns one floor specialist per brand (all models under that brand). */
export function setBrandExpertStaff(brand, staffId) {
  const state = loadRaw();
  state.brandExperts = {
    ...(state.brandExperts || {}),
    [brand]: staffId || null,
  };
  save(state);
  return getBrandExpertStaffId(brand);
}

/** @deprecated use setBrandExpertStaff — picks brand from product id. */
export function setProductExpertStaff(productId, staffId) {
  const product = loadRaw().products.find((p) => p.id === productId);
  if (!product?.brand) return null;
  setBrandExpertStaff(product.brand, staffId);
  return listProducts().find((p) => p.id === productId);
}

/** Brands this staff is the owner’s recommended specialist for. */
export function getExpertBrandsForStaff(staffId) {
  if (!staffId) return [];
  const experts = brandExpertsMap();
  return Object.entries(experts)
    .filter(([, id]) => id === staffId)
    .map(([brand]) => brand)
    .sort((a, b) => a.localeCompare(b));
}

/** Products this staff is recommended for (all SKUs in their assigned brands). */
export function getExpertProductsForStaff(staffId) {
  const brands = new Set(getExpertBrandsForStaff(staffId));
  if (brands.size === 0) return [];
  return listProducts().filter((p) => brands.has(p.brand));
}