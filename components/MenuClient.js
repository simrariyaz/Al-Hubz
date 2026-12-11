"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Search, SearchX } from "lucide-react";
import SectionHeading from "./SectionHeading";
import MenuCard from "./MenuCard";
import { CATEGORIES, menuItems } from "@/lib/menuData";

const TYPE_FILTERS = ["All", "Veg", "Non-veg"];

export default function MenuClient() {
  const params = useSearchParams();
  const initialCat = params.get("category");

  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCat) ? initialCat : "All"
  );
  const [type, setType] = useState("All");
  const [query, setQuery] = useState("");

  // Keep the filter in sync if the URL's ?category= changes (e.g. from homepage links)
  useEffect(() => {
    if (CATEGORIES.includes(initialCat)) setCategory(initialCat);
  }, [initialCat]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItems.filter((i) => {
      if (category !== "All" && i.category !== category) return false;
      if (type === "Veg" && !i.veg) return false;
      if (type === "Non-veg" && i.veg) return false;
      if (q && !(i.name + " " + i.description).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, type, query]);

  return (
    <section className="section-pad !pt-6">
      <SectionHeading
        eyebrow="Our Menu"
        title="Taste of Arabia"
        subtitle="Freshly prepared dishes. Add to cart and check out in seconds."
      />

      {/* Search + veg filter */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-coal/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dishes…"
            aria-label="Search menu"
            className="input-field !pl-12"
          />
        </div>
        <div className="flex gap-2">
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                type === t
                  ? "border-coal bg-coal text-cream"
                  : "border-beige-dark bg-white text-coal hover:border-gold"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Category chips */}
      <div className="-mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition ${
              category === c
                ? "bg-gold text-coal shadow-gold"
                : "bg-beige text-coal hover:bg-beige-dark"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <SearchX className="h-12 w-12 text-gold" />
          <p className="font-display text-2xl text-coal">No dishes found</p>
          <p className="text-coal/60">Try a different search or category.</p>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <MenuCard key={item.item_id} item={item} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
