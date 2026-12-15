/**
 * Suggest brands/categories from products viewed vs purchased (mock CRM insight).
 */
export function buildCustomerInterestInsight(customerId, state) {
  const products = state.products || [];
  const productById = Object.fromEntries(products.map((p) => [p.id, p]));
  const visits = (state.visits || []).filter((v) => v.customerId === customerId);

  const brandStats = {};

  const touch = (brand) => {
    if (!brand) return;
    if (!brandStats[brand]) {
      brandStats[brand] = { views: 0, purchases: 0, paidTotal: 0 };
    }
    return brandStats[brand];
  };

  for (const visit of visits) {
    for (const p of visit.productsViewed || []) {
      const b = touch(p.brand);
      if (b) b.views += 1;
    }
    for (const sale of visit.sales || []) {
      const catalog = productById[sale.productId];
      const brand = catalog?.brand || sale.productTitle?.split(" ")[0] || "Other";
      const b = touch(brand);
      if (b) {
        b.purchases += sale.quantity || 1;
        b.paidTotal += sale.soldPrice || 0;
      }
    }
  }

  const ranked = Object.entries(brandStats)
    .map(([brand, s]) => ({
      brand,
      ...s,
      score: s.purchases * 4 + s.views,
    }))
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) {
    return {
      hasData: false,
      topBrands: [],
      message: "Log products seen on visits to unlock suggestions.",
    };
  }

  const top = ranked.slice(0, 3);
  const bought = ranked.filter((r) => r.purchases > 0);
  const viewOnly = ranked.filter((r) => r.views > 0 && r.purchases === 0);

  let message;
  if (bought.length > 0) {
    const names = bought.map((r) => r.brand).join(", ");
    message = `Likely prefers: ${names}`;
    if (viewOnly.length > 0) {
      message += ` — still exploring: ${viewOnly
        .slice(0, 2)
        .map((r) => r.brand)
        .join(", ")}`;
    }
  } else {
    message = `Interested in (views): ${top.map((r) => r.brand).join(", ")} — no purchase yet`;
  }

  const avgPaid =
    bought.reduce((s, r) => s + r.paidTotal, 0) /
    Math.max(1, bought.reduce((s, r) => s + r.purchases, 0));

  return {
    hasData: true,
    topBrands: top,
    boughtBrands: bought,
    viewOnlyBrands: viewOnly,
    message,
    avgPaid: bought.length ? Math.round(avgPaid) : null,
  };
}