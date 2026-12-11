"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, Copy, Check } from "lucide-react";
import { formatINR } from "@/lib/utils";

export default function ConfirmationClient() {
  const params = useSearchParams();
  const id = params.get("id");
  const [order, setOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("alhubz_last_order") || "null");
      if (saved && saved.order_id === id) setOrder(saved);
    } catch {
      /* ignore */
    }
  }, [id]);

  if (!id) {
    return (
      <div className="text-center">
        <p className="text-coal/70">No order found.</p>
        <Link href="/menu" className="btn-gold mt-6">Go to Menu</Link>
      </div>
    );
  }

  async function copyId() {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be blocked */
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-card sm:p-10"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100"
      >
        <CheckCircle2 className="h-10 w-10 text-green-600" />
      </motion.div>

      <h1 className="font-display text-3xl font-bold text-coal">Order Placed!</h1>
      <p className="mt-2 text-coal/70">
        Thank you{order?.name ? `, ${order.name}` : ""}. The restaurant has received your order.
      </p>

      <div className="mt-7 rounded-2xl bg-cream p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">Your Order ID</p>
        <p className="mt-1 font-display text-3xl font-bold tracking-wider text-coal">{id}</p>
        <button onClick={copyId} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-coal/70 hover:text-gold-dark">
          {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy ID</>}
        </button>
      </div>

      {order && (
        <div className="mt-6 space-y-1 text-left text-sm text-coal/80">
          {order.items.map((i) => (
            <div key={i.item_id} className="flex justify-between">
              <span>{i.name} × {i.qty}</span>
              <span>{formatINR(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-beige-dark pt-2 font-bold text-coal">
            <span>Total ({order.order_type})</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      )}

      <p className="mt-6 text-sm text-coal/60">
        Please save your Order ID and phone number — you’ll use them to track your order.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href={`/track?id=${encodeURIComponent(id)}`} className="btn-gold">Track Order</Link>
        <Link href="/menu" className="btn-dark">Order More</Link>
      </div>
    </motion.div>
  );
}
