import {
  IMS_PORTAL_OWNER,
  IMS_PORTAL_PRODUCTS,
  IMS_PORTAL_STAFF_RAW,
} from "./imsCatalog";

/** @deprecated use IMS_PORTAL_PRODUCTS via boutiqueStore */
export const MOCK_PRODUCTS = IMS_PORTAL_PRODUCTS;

function productByBrand(brand) {
  return IMS_PORTAL_PRODUCTS.find((p) => p.brand === brand) || IMS_PORTAL_PRODUCTS[0];
}

function buildStaff() {
  const floor = IMS_PORTAL_STAFF_RAW.map((s, i) => ({
    id: `s${i + 1}`,
    name: s.name,
    email: s.email,
    staffCode: s.staffCode,
    role: "staff",
  }));
  return [
    ...floor,
    {
      id: "o1",
      name: IMS_PORTAL_OWNER.name,
      email: IMS_PORTAL_OWNER.email,
      staffCode: IMS_PORTAL_OWNER.staffCode,
      role: "owner",
    },
  ];
}

function uniqueBrands(products) {
  const seen = new Set();
  const brands = [];
  for (const p of products) {
    if (!seen.has(p.brand)) {
      seen.add(p.brand);
      brands.push(p.brand);
    }
  }
  return brands;
}

/** One recommended staff member per brand (all SKUs under that brand). */
function buildBrandExperts(staffFloorIds, products) {
  const brands = uniqueBrands(products);
  const map = {};
  brands.forEach((brand, i) => {
    map[brand] = staffFloorIds[i % staffFloorIds.length];
  });
  return map;
}

export function createInitialState() {
  const staff = buildStaff();
  const staffFloorIds = staff.filter((s) => s.role === "staff").map((s) => s.id);
  const products = IMS_PORTAL_PRODUCTS.map((p) => ({ ...p }));
  const brandExperts = buildBrandExperts(staffFloorIds, products);

  const shabnam = staff[0];
  const monika = staff[1];
  const tissot = productByBrand("Tissot");
  const rado = productByBrand("Rado");
  const fossil = productByBrand("Fossil");
  const citizen = productByBrand("Citizen");

  const customers = [
    {
      id: "c1",
      registrationNumber: "SW-2026-00001",
      name: "Aman Verma",
      email: "aman.verma@example.com",
      phone: "9876543210",
      address: "12 Connaught Place, New Delhi 110001",
      createdByStaffId: shabnam.id,
      assignedStaffId: shabnam.id,
      createdAt: "2026-11-02T10:00:00.000Z",
    },
    {
      id: "c2",
      registrationNumber: "SW-2026-00002",
      name: "Neha Kapoor",
      email: "neha.k@example.com",
      phone: "9811122233",
      address: "",
      createdByStaffId: monika.id,
      assignedStaffId: monika.id,
      createdAt: "2026-12-01T11:30:00.000Z",
    },
  ];

  const visits = [
    {
      id: "v1",
      customerId: "c1",
      visitDate: "2026-11-15T14:20:00.000Z",
      assistingStaffId: shabnam.id,
      transferredFromStaffId: null,
      productsViewed: [tissot, fossil].filter(Boolean),
      customerThoughts: "Liked the dial but wanted a leather strap option.",
      enquiryNotes: "Compared with Fossil; price was the blocker.",
      interestedIn: `${tissot?.brand || "Tissot"}, automatic`,
      outcome: "purchased",
      sales: tissot
        ? [
            {
              id: "sale1",
              productId: tissot.id,
              productTitle: tissot.title,
              sku: tissot.sku,
              quantity: 1,
              soldPrice: Math.round(tissot.price * 0.97),
              soldAt: "2026-11-15T16:05:00.000Z",
              soldByStaffId: shabnam.id,
              staffCode: shabnam.staffCode,
              staffName: shabnam.name,
            },
          ]
        : [],
    },
    {
      id: "v2",
      customerId: "c1",
      visitDate: "2026-12-10T12:00:00.000Z",
      assistingStaffId: monika.id,
      transferredFromStaffId: shabnam.id,
      productsViewed: rado ? [rado] : [],
      customerThoughts: "Interested in ceramic but needs time to decide.",
      enquiryNotes: "Wants EMI breakdown; no purchase today.",
      interestedIn: rado ? `${rado.brand} ${rado.sku}` : "Rado ceramic",
      outcome: "viewed_only",
      sales: [],
    },
    {
      id: "v3",
      customerId: "c2",
      visitDate: "2026-12-05T17:45:00.000Z",
      assistingStaffId: monika.id,
      transferredFromStaffId: null,
      productsViewed: citizen ? [citizen] : [],
      customerThoughts: "Looking for everyday Eco-Drive under budget.",
      enquiryNotes: "Will return with spouse next weekend.",
      interestedIn: citizen ? `${citizen.brand} ${citizen.sku}` : "Citizen Eco-Drive",
      outcome: "follow_up",
      sales: [],
    },
  ];

  return { staff, customers, visits, products, brandExperts, regSeq: 3, mockDataVersion: 4 };
}