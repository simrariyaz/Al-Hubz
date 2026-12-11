"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Phone, MapPin, StickyNote, Loader2, Bike, Store, Wallet } from "lucide-react";
import { StatusBadge } from "./ui";
import { useAdmin } from "./AdminProvider";
import { statusesFor, formatIST } from "@/lib/orderUtils";
import { formatINR } from "@/lib/utils";

export default function OrderDrawer({ order, onClose }) {
  const { updateStatus } = useAdmin();
  const [busy, setBusy] = useState("");

  async function change(status) {
    setBusy(status);
    await updateStatus(order.order_id, status);
    setBusy("");
  }

  const delivery = Math.max(0, order ? order.total - order.itemsTotal : 0);

  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.div
            key="ov"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            key="dr"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col overflow-y-auto border-l border-white/10 bg-coal text-cream"
          >
            <div className="flex items-start justify-between border-b border-white/10 p-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-gold">Order</p>
                <h2 className="font-display text-2xl font-bold">{order.order_id}</h2>
                <p className="mt-1 text-sm text-beige/60">{formatIST(order.created_at)} (IST)</p>
              </div>
              <button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex items-center justify-between">
                <StatusBadge status={order.status} />
                <span className="flex items-center gap-1.5 text-sm text-beige/80">
                  {order.order_type === "Delivery" ? <Bike className="h-4 w-4" /> : <Store className="h-4 w-4" />}
                  {order.order_type}
                </span>
              </div>

              <div className="space-y-3 rounded-2xl bg-white/5 p-4 text-sm">
                <p className="font-semibold">{order.customer_name || "—"}</p>
                <p className="flex items-center gap-2 text-beige/80">
                  <Phone className="h-4 w-4 text-gold" />
                  <a href={`tel:${order.phone}`} className="hover:text-gold">{order.phone || "—"}</a>
                </p>
                {order.order_type === "Delivery" && (
                  <p className="flex gap-2 text-beige/80"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{order.address || "—"}</p>
                )}
                {order.instructions && (
                  <p className="flex gap-2 text-beige/80"><StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{order.instructions}</p>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-display text-lg font-bold">Items</h3>
                <ul className="divide-y divide-white/10 text-sm">
                  {order.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between py-2.5">
                      <span>{i.name} <span className="text-beige/50">× {i.qty}</span> <span className="text-beige/40">({formatINR(i.price)} each)</span></span>
                      <span className="font-semibold">{formatINR(i.price * i.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-sm">
                  <div className="flex justify-between text-beige/70"><span>Items subtotal</span><span>{formatINR(order.itemsTotal)}</span></div>
                  <div className="flex justify-between text-beige/70"><span>Delivery charge</span><span>{delivery ? formatINR(delivery) : "—"}</span></div>
                  <div className="flex justify-between pt-1 font-display text-xl font-bold text-gold"><span>Total</span><span>{formatINR(order.total)}</span></div>
                </div>
                <p className="mt-3 flex items-center gap-2 text-xs text-beige/50">
                  <Wallet className="h-3.5 w-3.5" /> Payment: pay on {order.order_type === "Delivery" ? "delivery" : "pickup"} (no online payment recorded)
                </p>
              </div>

              <div>
                <h3 className="mb-3 font-display text-lg font-bold">Update status</h3>
                <div className="grid grid-cols-2 gap-2">
                  {statusesFor(order.order_type).map((s) => (
                    <button
                      key={s}
                      disabled={Boolean(busy) || s === order.status}
                      onClick={() => change(s)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed ${
                        s === order.status
                          ? "border-gold bg-gold text-coal"
                          : s === "Cancelled"
                          ? "border-red-500/40 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                          : "border-white/15 text-cream hover:border-gold hover:text-gold disabled:opacity-40"
                      }`}
                    >
                      {busy === s && <Loader2 className="h-4 w-4 animate-spin" />}
                      {s}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-beige/50">Saved to Google Sheets through n8n. Customers see the new status on the tracking page.</p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
