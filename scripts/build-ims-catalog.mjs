import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const snapPath = path.join(__dirname, ".ims-snapshot-temp.json");
const outPath = path.join(__dirname, "../src/mock/imsCatalog.js");

const snap = JSON.parse(fs.readFileSync(snapPath, "utf8"));
const prefer = [
  "Tissot",
  "Rado",
  "Citizen",
  "Fossil",
  "Timex",
  "Guess",
  "Michael Kors",
  "Alba",
  "Emporio Armani",
  "Armani Exchange",
  "Casio",
  "Seiko",
];

const byBrand = {};
for (const p of snap.products) {
  const b = p.brand || "Other";
  if (!byBrand[b]) byBrand[b] = [];
  if (byBrand[b].length < 8) byBrand[b].push(p);
}

const picked = [];
for (const b of prefer) {
  if (byBrand[b]) picked.push(...byBrand[b].slice(0, 6));
}
for (const [b, arr] of Object.entries(byBrand)) {
  if (prefer.includes(b)) continue;
  picked.push(...arr.slice(0, 2));
}

const seen = new Set();
const products = [];
for (const p of picked) {
  if (seen.has(p.sku)) continue;
  seen.add(p.sku);
  products.push({
    brand: p.brand,
    title: p.title,
    sku: p.sku,
    price: p.price,
    imsId: p.imsId,
  });
  if (products.length >= 56) break;
}
products.forEach((p, i) => {
  p.id = `p${i + 1}`;
});

const staff = snap.staff.map((s, i) => ({
  name: s.name,
  email: s.email,
  staffCode: `STF-${101 + i}`,
}));

const owner = {
  name: "Hitesh Kathpal",
  email: "hitesh@samaywatch.in",
  staffCode: "OWN-001",
};

const out = `/** Snapshot from IMS store API (${new Date().toISOString().slice(0, 10)}). Re-run scripts/sync-ims-catalog.mjs */
export const IMS_CATALOG_META = {
  source: "https://ims5june-armfy.ondigitalocean.app/api/store/products",
  productCount: ${products.length},
  staffFromIms: ${staff.length},
};

export const IMS_PORTAL_STAFF_RAW = ${JSON.stringify(staff, null, 2)};

export const IMS_PORTAL_OWNER = ${JSON.stringify(owner, null, 2)};

export const IMS_PORTAL_PRODUCTS = ${JSON.stringify(products, null, 2)};
`;

fs.writeFileSync(outPath, out);
console.log(`Wrote ${products.length} products, ${staff.length} staff → ${outPath}`);