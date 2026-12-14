import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "../../utils/cn";

/**
 * Type-ahead product picker (name, brand, or model / SKU).
 */
export default function ProductSearchPicker({ products, value, onChange, className }) {
  const selected = products.find((p) => p.id === value) || null;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (selected && !open) {
      setQuery(`${selected.brand} ${selected.title} · ${selected.sku}`);
    }
  }, [selected, open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 8);
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [products, query]);

  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const pick = (p) => {
    onChange(p.id, p);
    setQuery(`${p.brand} ${p.title} · ${p.sku}`);
    setOpen(false);
  };

  return (
    <div className={cn("relative", className)} ref={wrapRef}>
      <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 mb-1.5 flex items-center gap-1">
        <Search className="w-3 h-3" />
        Product (search name or model)
      </span>
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          if (!e.target.value.trim()) onChange("", null);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Type brand, name, or SKU…"
        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-medium focus:border-black focus:bg-white focus:outline-none"
        autoComplete="off"
      />
      {open && filtered.length > 0 ? (
        <ul className="absolute z-20 mt-1 w-full max-h-56 overflow-auto rounded-xl border border-neutral-200 bg-white shadow-[0_12px_40px_rgb(0,0,0,0.12)] py-1">
          {filtered.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => pick(p)}
                className={cn(
                  "w-full text-left px-4 py-2.5 hover:bg-neutral-50 transition-colors",
                  value === p.id && "bg-neutral-100"
                )}
              >
                <span className="text-[10px] font-black text-gold uppercase tracking-wider">{p.brand}</span>
                <p className="text-xs font-bold text-neutral-900 leading-snug">{p.title}</p>
                <p className="text-[10px] text-neutral-500 font-mono mt-0.5">
                  {p.sku} · ₹{p.price.toLocaleString("en-IN")}
                </p>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {open && query.trim() && filtered.length === 0 ? (
        <p className="absolute z-20 mt-1 w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-500 shadow-lg">
          No match — try model number or brand.
        </p>
      ) : null}
    </div>
  );
}