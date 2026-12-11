"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Search, Check, AlertCircle, XCircle } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { formatINR } from "@/lib/utils";

const FLOW = {
  Delivery: ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Completed"],
  Pickup: ["Pending", "Confirmed", "Preparing", "Ready for Pickup", "Completed"],
};
const LABEL = { Pending: "Order placed" };

export default function TrackClient() {
  const params = useSearchParams();
  const [orderId, setOrderId] = useState(params.get("id") || "");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const creds = useRef(null);

  async function lookup(id, ph, silent = false) {
    if (!silent) { setBusy(true); setError(""); }
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: id, phone: ph }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (!silent) { setOrder(null); setError(data.error || "Something went wrong."); }
      } else {
        setOrder(data.order);
        creds.current = { id, ph };
      }
    } catch {
      if (!silent) setError("Network problem. Please try again.");
    } finally {
      if (!silent) setBusy(false);
    }
  }

  // Once an order is showing, quietly re-check every 20 seconds so the status stays current.
  useEffect(() => {
    if (!order) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible" && creds.current) lookup(creds.current.id, creds.current.ph, true);
    }, 20000);
    return () => clearInterval(t);
  }, [order]); // eslint-disable-line react-hooks/exhaustive-deps

  const steps = order ? FLOW[order.order_type] : [];
  const idx = order ? steps.indexOf(order.status) : -1;
  const cancelled = order?.status === "Cancelled";

  return (
    <div className="mx-auto max-w-2xl">
      <SectionHeading eyebrow="Order status" title="Track Your Order" subtitle="Enter the order ID from your confirmation and the phone number you ordered with." />

      <form onSubmit={(e) => { e.preventDefault(); lookup(orderId.trim(), phone); }} className="space-y-4 rounded-3xl bg-white p-6 shadow-card sm:p-8">
        <div>
          <label htmlFor="oid" className="mb-1.5 block text-sm font-semibold">Order ID</label>
          <input id="oid" required value={orderId} onChange={(e) => setOrderId(e.target.value)} className="input-field uppercase" placeholder="AH-261209-K7P2QX" />
        </div>
        <div>
          <label htmlFor="ph" className="mb-1.5 block text-sm font-semibold">Phone number</label>
          <input id="ph" required type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" placeholder="10-digit mobile number" />
        </div>
        {error && (
          <div role="alert" className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}
        <button disabled={busy} className="btn-gold w-full">
          {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> Checking…</> : <><Search className="h-5 w-5" /> Track Order</>}
        </button>
      </form>

      {order && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-3xl bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">Order</p>
              <p className="font-display text-2xl font-bold">{order.order_id}</p>
            </div>
            <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${cancelled ? "bg-red-100 text-red-700" : order.status === "Completed" ? "bg-green-100 text-green-700" : "bg-coal text-gold"}`}>
              {order.status === "Pending" ? "Order placed" : order.status}
            </span>
          </div>

          {cancelled ? (
            <div className="mt-6 flex gap-3 rounded-2xl bg-red-50 p-4 text-red-800">
              <XCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm">This order was cancelled. Please contact the restaurant if you have questions.</p>
            </div>
          ) : (
            <ol className="mt-8 space-y-0">
              {steps.map((s, i) => {
                const done = i < idx || order.status === "Completed";
                const current = i === idx && order.status !== "Completed";
                return (
                  <li key={s} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <motion.span
                        animate={current ? { scale: [1, 1.15, 1] } : {}}
                        transition={{ repeat: Infinity, duration: 1.6 }}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold ${
                          done ? "border-green-600 bg-green-600 text-white" : current ? "border-gold bg-gold text-coal" : "border-beige-dark bg-white text-coal/30"
                        }`}
                      >
                        {done ? <Check className="h-4 w-4" /> : i + 1}
                      </motion.span>
                      {i < steps.length - 1 && <span className={`h-8 w-0.5 ${done ? "bg-green-600" : "bg-beige-dark"}`} />}
                    </div>
                    <p className={`pt-1 font-medium ${current ? "text-coal" : done ? "text-coal/80" : "text-coal/40"}`}>{LABEL[s] || s}</p>
                  </li>
                );
              })}
            </ol>
          )}

          {!cancelled && order.status !== "Completed" && (
            <p className="mt-5 rounded-xl bg-cream p-3 text-sm text-coal/70">
              <strong>Estimated time (estimate only):</strong> about {order.order_type === "Delivery" ? "35–50" : "20–30"} minutes after the restaurant confirms your order.
            </p>
          )}

          <div className="mt-6 border-t border-beige-dark pt-4 text-sm">
            {order.items.map((i, k) => (
              <div key={k} className="flex justify-between py-1"><span>{i.name} × {i.qty}</span><span>{formatINR(i.price * i.qty)}</span></div>
            ))}
            <div className="mt-2 flex justify-between border-t border-beige-dark pt-3 font-display text-lg font-bold"><span>Total</span><span>{formatINR(order.total)}</span></div>
          </div>
          <p className="mt-3 text-xs text-coal/40">This page refreshes automatically.</p>
        </motion.div>
      )}
    </div>
  );
}
