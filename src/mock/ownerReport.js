/**
 * Flatten visits + sales for owner dashboards (mock analytics).
 */
export function buildOwnerReport(state) {
  const customerById = Object.fromEntries(state.customers.map((c) => [c.id, c]));
  const staffById = Object.fromEntries(state.staff.map((s) => [s.id, s]));

  const salesRows = [];
  for (const visit of state.visits) {
    const customer = customerById[visit.customerId];
    for (const sale of visit.sales || []) {
      salesRows.push({
        saleId: sale.id,
        soldAt: sale.soldAt || visit.visitDate,
        productId: sale.productId,
        productTitle: sale.productTitle,
        sku: sale.sku,
        quantity: sale.quantity ?? 1,
        soldPrice: sale.soldPrice,
        staffId: sale.soldByStaffId,
        staffName: sale.staffName || staffById[sale.soldByStaffId]?.name || "—",
        staffCode: sale.staffCode || staffById[sale.soldByStaffId]?.staffCode || "—",
        customerId: visit.customerId,
        customerName: customer?.name || "—",
        customerPhone: customer?.phone || "",
        customerReg: customer?.registrationNumber || "",
      });
    }
  }

  salesRows.sort((a, b) => new Date(b.soldAt) - new Date(a.soldAt));

  const staffSales = state.staff
    .filter((s) => s.role === "staff")
    .map((s) => {
      const rows = salesRows.filter((r) => r.staffId === s.id);
      const units = rows.reduce((sum, r) => sum + (r.quantity || 1), 0);
      const revenue = rows.reduce((sum, r) => sum + (r.soldPrice || 0) * (r.quantity || 1), 0);
      return {
        staffId: s.id,
        name: s.name,
        staffCode: s.staffCode,
        saleCount: rows.length,
        units,
        revenue,
        rows,
      };
    });

  const customerPurchases = {};
  for (const row of salesRows) {
    if (!customerPurchases[row.customerId]) {
      customerPurchases[row.customerId] = {
        customerId: row.customerId,
        customerName: row.customerName,
        customerReg: row.customerReg,
        customerPhone: row.customerPhone,
        units: 0,
        revenue: 0,
        items: [],
      };
    }
    const bucket = customerPurchases[row.customerId];
    bucket.units += row.quantity || 1;
    bucket.revenue += (row.soldPrice || 0) * (row.quantity || 1);
    bucket.items.push(row);
  }

  const customersSorted = Object.values(customerPurchases).sort(
    (a, b) => b.revenue - a.revenue
  );

  const customersRecent = [...state.customers].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const productBuckets = {};
  for (const row of salesRows) {
    const key = row.productId || row.sku;
    if (!productBuckets[key]) {
      productBuckets[key] = {
        productId: row.productId,
        productTitle: row.productTitle,
        sku: row.sku,
        units: 0,
        revenue: 0,
        saleLines: 0,
        rows: [],
      };
    }
    const bucket = productBuckets[key];
    const qty = row.quantity || 1;
    bucket.units += qty;
    bucket.revenue += (row.soldPrice || 0) * qty;
    bucket.saleLines += 1;
    bucket.rows.push(row);
  }
  const productsSold = Object.values(productBuckets).sort((a, b) => b.revenue - a.revenue);

  const purchasedCustomerIds = new Set(salesRows.map((r) => r.customerId));
  const customersViewedOnly = state.customers
    .map((c) => {
      const visits = state.visits
        .filter((v) => v.customerId === c.id)
        .sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate));
      if (visits.length === 0) return null;
      const everSold = visits.some((v) => (v.sales || []).length > 0);
      if (everSold || purchasedCustomerIds.has(c.id)) return null;
      return {
        customerId: c.id,
        customerName: c.name,
        customerReg: c.registrationNumber,
        customerPhone: c.phone,
        visitCount: visits.length,
        visits: visits.map((v) => ({
          visitId: v.id,
          visitDate: v.visitDate,
          outcome: v.outcome,
          staffName: staffById[v.assistingStaffId]?.name || "—",
          staffCode: staffById[v.assistingStaffId]?.staffCode || "—",
          customerThoughts: v.customerThoughts,
          enquiryNotes: v.enquiryNotes,
          interestedIn: v.interestedIn,
          productsViewed: v.productsViewed || [],
        })),
      };
    })
    .filter(Boolean);

  const floorStaff = state.staff.filter((s) => s.role === "staff");

  return {
    totalStaff: floorStaff.length,
    totalCustomers: state.customers.length,
    totalSales: salesRows.length,
    totalUnits: salesRows.reduce((s, r) => s + (r.quantity || 1), 0),
    totalRevenue: salesRows.reduce((s, r) => s + (r.soldPrice || 0) * (r.quantity || 1), 0),
    staffSales,
    salesRows,
    customersSorted,
    customersRecent,
    productsSold,
    customersViewedOnly,
  };
}

export function revenueByProductForStaff(staffRows) {
  const map = {};
  for (const row of staffRows) {
    const key = row.productId || row.sku;
    if (!map[key]) {
      map[key] = {
        productTitle: row.productTitle,
        sku: row.sku,
        units: 0,
        revenue: 0,
      };
    }
    const qty = row.quantity || 1;
    map[key].units += qty;
    map[key].revenue += (row.soldPrice || 0) * qty;
  }
  return Object.values(map).sort((a, b) => b.revenue - a.revenue);
}