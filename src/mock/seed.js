export const MOCK_PRODUCTS = [
  { id: "p1", brand: "Tissot", title: "Ballade Powermatic 80 40mm Blue", sku: "T1564101104100", price: 38500 },
  { id: "p2", brand: "Rado", title: "Captain Cook High-Tech Ceramic", sku: "R32130316", price: 245000 },
  { id: "p3", brand: "Fossil", title: "Machine Chronograph Smoke", sku: "FS4682", price: 18995 },
  { id: "p4", brand: "Citizen", title: "Eco-Drive Classic", sku: "BM8180-03E", price: 22495 },
];

export function createInitialState() {
  const staff = [
    { id: "s1", name: "Rahul Sharma", email: "rahul@samaywatch.in", staffCode: "STF-101", role: "staff" },
    { id: "s2", name: "Priya Mehta", email: "priya@samaywatch.in", staffCode: "STF-102", role: "staff" },
    { id: "o1", name: "Hitesh Kathpal", email: "hitesh@samaywatch.in", staffCode: "OWN-001", role: "owner" },
  ];

  const customers = [
    {
      id: "c1",
      registrationNumber: "SW-2026-00001",
      name: "Aman Verma",
      email: "aman.verma@example.com",
      phone: "9876543210",
      address: "12 Connaught Place, New Delhi 110001",
      createdByStaffId: "s1",
      assignedStaffId: "s1",
      createdAt: "2026-11-02T10:00:00.000Z",
    },
    {
      id: "c2",
      registrationNumber: "SW-2026-00002",
      name: "Neha Kapoor",
      email: "neha.k@example.com",
      phone: "9811122233",
      address: "",
      createdByStaffId: "s2",
      assignedStaffId: "s2",
      createdAt: "2026-12-01T11:30:00.000Z",
    },
  ];

  const visits = [
    {
      id: "v1",
      customerId: "c1",
      visitDate: "2026-11-15T14:20:00.000Z",
      assistingStaffId: "s1",
      transferredFromStaffId: null,
      productsViewed: [MOCK_PRODUCTS[0], MOCK_PRODUCTS[2]],
      customerThoughts: "Liked the blue dial but wanted a leather strap option.",
      enquiryNotes: "Compared with Fossil; price was the blocker.",
      interestedIn: "Automatic, 40–42mm, blue dial",
      outcome: "purchased",
      sales: [
        {
          id: "sale1",
          productId: "p1",
          productTitle: MOCK_PRODUCTS[0].title,
          sku: MOCK_PRODUCTS[0].sku,
          quantity: 1,
          soldPrice: 37200,
          soldAt: "2026-11-15T16:05:00.000Z",
          soldByStaffId: "s1",
          staffCode: "STF-101",
          staffName: "Rahul Sharma",
        },
      ],
    },
    {
      id: "v2",
      customerId: "c1",
      visitDate: "2026-12-10T12:00:00.000Z",
      assistingStaffId: "s2",
      transferredFromStaffId: "s1",
      productsViewed: [MOCK_PRODUCTS[1]],
      customerThoughts: "Interested in ceramic but needs time to decide.",
      enquiryNotes: "Wants EMI breakdown; no purchase today.",
      interestedIn: "Rado Captain Cook, ceramic",
      outcome: "viewed_only",
      sales: [],
    },
    {
      id: "v3",
      customerId: "c2",
      visitDate: "2026-12-05T17:45:00.000Z",
      assistingStaffId: "s2",
      transferredFromStaffId: null,
      productsViewed: [MOCK_PRODUCTS[3]],
      customerThoughts: "Looking for everyday Eco-Drive under ₹25k.",
      enquiryNotes: "Will return with spouse next weekend.",
      interestedIn: "Citizen Eco-Drive, dress/casual",
      outcome: "follow_up",
      sales: [],
    },
  ];

  const productExperts = {
    p1: "s1",
    p2: "s2",
    p3: "s1",
    p4: "s2",
  };

  const products = MOCK_PRODUCTS.map((p) => ({
    ...p,
    expertStaffId: productExperts[p.id] || null,
  }));

  return { staff, customers, visits, products, regSeq: 3 };
}