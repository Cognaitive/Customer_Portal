import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "../../utils/cn";

export default function ProductVisitChecklist({ products, selectedIds, onChange }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return products;
    return products.filter(
      (p) =>
        p.brand.toLowerCase().includes(t) ||
        p.title.toLowerCase().includes(t) ||
        p.sku.toLowerCase().includes(t)
    );
  }, [products, q]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));

  const toggle = (id) => {
    onChange(
      selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]
    );
  };

  const toggleAllFiltered = () => {
    if (allFilteredSelected) {
      const remove = new Set(filtered.map((p) => p.id));
      onChange(selectedIds.filter((id) => !remove.has(id)));
    } else {
      const add = filtered.map((p) => p.id);
      const set = new Set([...selectedIds, ...add]);
      onChange([...set]);
    }
  };

  return (
    <div className="rounded-xl border border-neutral-200 overflow-hidden">
      <div className="p-3 bg-neutral-50 border-b border-neutral-100 flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search brand, name, or SKU…"
            className="w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={toggleAllFiltered}
          className="shrink-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-wider hover:border-black"
        >
          {allFilteredSelected ? "Clear shown" : "Tick all shown"}
        </button>
      </div>
      <ul className="max-h-64 overflow-y-auto divide-y divide-neutral-50">
        {filtered.length === 0 ? (
          <li className="p-4 text-xs text-neutral-500">No products match search.</li>
        ) : (
          filtered.map((p) => {
            const checked = selectedIds.includes(p.id);
            return (
              <li key={p.id}>
                <label
                  className={cn(
                    "flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-neutral-50",
                    checked && "bg-neutral-50"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(p.id)}
                    className="mt-1 rounded border-neutral-300"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="text-[10px] font-black text-gold uppercase tracking-wider">{p.brand}</span>
                    <span className="block text-xs font-semibold text-neutral-900 leading-snug">{p.title}</span>
                    <span className="text-[10px] font-mono text-neutral-500">{p.sku} · ₹{p.price.toLocaleString("en-IN")}</span>
                  </span>
                </label>
              </li>
            );
          })
        )}
      </ul>
      <p className="px-4 py-2 text-[10px] font-medium text-neutral-500 border-t border-neutral-100">
        {selectedIds.length} selected
      </p>
    </div>
  );
}