"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Check } from "lucide-react";
import FoodImage from "./FoodImage";
import { useCart } from "./CartContext";
import { formatINR } from "@/lib/utils";

export default function MenuCard({ item }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  function handleAdd() {
    addItem(item);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-card"
    >
      <div className="relative h-52 overflow-hidden">
        <FoodImage
          src={item.image_url}
          alt={item.name}
          className={`h-full w-full transition duration-500 group-hover:scale-110 ${
            item.availability ? "" : "grayscale"
          }`}
        />
        <span
          className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold ${
            item.veg ? "text-green-700" : "text-red-700"
          }`}
        >
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              item.veg ? "bg-green-600" : "bg-red-600"
            }`}
          />
          {item.veg ? "Veg" : "Non-veg"}
        </span>
        {item.featured && (
          <span className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-coal">
            Popular
          </span>
        )}
        {!item.availability && (
          <div className="absolute inset-0 flex items-center justify-center bg-coal/60">
            <span className="rounded-full bg-coal px-4 py-1.5 text-sm font-semibold text-cream">
              Currently unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          {item.category}
        </p>
        <h3 className="mt-1 font-display text-xl font-bold text-coal">{item.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-coal/70">{item.description}</p>

        <div className="mt-5 flex items-center justify-between">
          <span className="font-display text-2xl font-bold text-coal">
            {formatINR(item.price)}
          </span>
          <button
            onClick={handleAdd}
            disabled={!item.availability}
            className="btn-dark !px-4"
            aria-label={`Add ${item.name} to cart`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" /> Added
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
