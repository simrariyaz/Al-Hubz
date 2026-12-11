"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Bike, Store } from "lucide-react";
import { useCart } from "@/components/CartContext";
import FoodImage from "@/components/FoodImage";
import SectionHeading from "@/components/SectionHeading";
import { calcTotals, formatINR, cn } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, ready, clearCart } = useCart();

  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    address: "",
    instructions: "",
    order_type: "Delivery",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { subtotal, deliveryCharge, total } = calcTotals(items, form.order_type);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        // Cart is NOT cleared, so the customer can retry.
        setError(data.error || "Something went wrong. Please try again. Your cart has been kept.");
        setSubmitting(false);
        return;
      }

      // Confirmed by the server (which got a success reply from n8n)
      try {
        sessionStorage.setItem(
          "alhubz_last_order",
          JSON.stringify({
            order_id: data.order_id,
            total: data.total,
            order_type: data.order_type,
            name: form.customer_name,
            items,
          })
        );
      } catch {
        /* ignore */
      }
      clearCart();
      router.push(`/order-confirmation?id=${encodeURIComponent(data.order_id)}`);
    } catch {
      setError("Network problem. Please check your connection and try again. Your cart has been kept.");
      setSubmitting(false);
    }
  }

  if (!ready) {
    return <div className="section-pad pt-32"><div className="skeleton h-64 rounded-3xl" /></div>;
  }

  if (items.length === 0) {
    return (
      <div className="section-pad pt-40 text-center">
        <h1 className="font-display text-4xl font-bold text-coal">Your cart is empty</h1>
        <p className="mt-3 text-coal/70">Add some dishes before checking out.</p>
        <Link href="/menu" className="btn-gold mt-8">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div className="section-pad pt-32">
      <SectionHeading eyebrow="Almost there" title="Checkout" />

      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-5">
        {/* Details */}
        <div className="space-y-6 lg:col-span-3">
          <div className="grid grid-cols-2 gap-3">
            {[
              { v: "Delivery", icon: Bike },
              { v: "Pickup", icon: Store },
            ].map(({ v, icon: Icon }) => (
              <button
                type="button"
                key={v}
                onClick={() => setForm((f) => ({ ...f, order_type: v }))}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl border-2 py-4 font-semibold transition",
                  form.order_type === v
                    ? "border-gold bg-coal text-gold"
                    : "border-beige-dark bg-white text-coal hover:border-gold"
                )}
              >
                <Icon className="h-5 w-5" /> {v}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-coal" htmlFor="name">Full name</label>
            <input id="name" required minLength={2} value={form.customer_name} onChange={set("customer_name")} className="input-field" placeholder="Your name" />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-coal" htmlFor="phone">Phone number</label>
            <input id="phone" required type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} className="input-field" placeholder="10-digit mobile number" />
          </div>

          {form.order_type === "Delivery" && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-coal" htmlFor="address">Delivery address</label>
              <textarea id="address" required rows={3} value={form.address} onChange={set("address")} className="input-field" placeholder="House / flat, street, landmark, area" />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-coal" htmlFor="notes">
              Order instructions <span className="font-normal text-coal/50">(optional)</span>
            </label>
            <textarea id="notes" rows={2} maxLength={300} value={form.instructions} onChange={set("instructions")} className="input-field" placeholder="Less spicy, extra sauce…" />
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-2">
          <div className="sticky top-28 rounded-3xl bg-white p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-coal">Order Summary</h2>
            <ul className="mt-5 divide-y divide-beige">
              {items.map((i) => (
                <li key={i.item_id} className="flex items-center gap-3 py-3">
                  <FoodImage src={i.image_url} alt={i.name} className="h-14 w-14 shrink-0 rounded-xl" />
                  <div className="flex-1">
                    <p className="font-medium leading-tight text-coal">{i.name}</p>
                    <p className="text-sm text-coal/60">{formatINR(i.price)} × {i.qty}</p>
                  </div>
                  <p className="font-semibold">{formatINR(i.price * i.qty)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-beige-dark pt-4">
              <div className="flex justify-between text-coal/70"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
              <div className="flex justify-between text-coal/70">
                <span>Delivery charge</span>
                <span>{form.order_type === "Pickup" ? "—" : deliveryCharge ? formatINR(deliveryCharge) : "Free"}</span>
              </div>
              <div className="flex justify-between border-t border-beige-dark pt-3 font-display text-xl font-bold text-coal">
                <span>Total</span><span>{formatINR(total)}</span>
              </div>
            </div>

            {error && (
              <div role="alert" className="mt-5 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-gold mt-5 w-full">
              {submitting ? (<><Loader2 className="h-5 w-5 animate-spin" /> Placing order…</>) : `Confirm Order · ${formatINR(total)}`}
            </button>
            <p className="mt-3 text-center text-xs text-coal/50">Payment is collected on delivery / pickup.</p>
          </div>
        </aside>
      </form>
    </div>
  );
}
