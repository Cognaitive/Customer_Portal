/**
 * Pull products + staff names (from product audit fields) from live IMS store API
 * into scripts/.ims-snapshot-temp.json, then build src/mock/imsCatalog.js
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base =
  process.env.IMS_API_URL || "https://ims5june-armfy.ondigitalocean.app";
const snapPath = path.join(__dirname, ".ims-snapshot-temp.json");

const products = [];
for (let page = 1; page <= 8; page++) {
  const res = await fetch(`${base}/api/store/products?limit=24&page=${page}`);
  const json = await res.json();
  if (!json.success || !json.data?.length) break;
  products.push(...json.data);
}

const staffMap = new Map();
for (let i = 0; i < products.length; i += 2) {
  const p = products[i];
  try {
    const d = await fetch(`${base}/api/store/products/${p._id}`);
    const dj = await d.json();
    const x = dj.data;
    if (x?.createdByName) {
      staffMap.set(x.createdByEmail || x.createdByName, {
        name: x.createdByName,
        email: x.createdByEmail || "",
      });
    }
  } catch {
    /* skip */
  }
}

const portalProducts = products
  .map((p, idx) => ({
    id: `p${idx + 1}`,
    imsId: p._id,
    brand: p.brand || "",
    title: p.title || p.brand,
    sku: p.sku || p.modelNumber || "",
    price: Math.round(p.price || 0),
  }))
  .filter((p) => p.sku);

fs.writeFileSync(
  snapPath,
  JSON.stringify({ staff: [...staffMap.values()], products: portalProducts }, null, 2)
);

const build = spawnSync(process.execPath, ["build-ims-catalog.mjs"], {
  cwd: __dirname,
  stdio: "inherit",
});
process.exit(build.status ?? 1);