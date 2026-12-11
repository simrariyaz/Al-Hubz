"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "./CartContext";
import FoodImage from "./FoodImage";
import { calcTotals, formatINR, FREE_DELIVERY_ABOVE, DELIVERY_FEE } from "@/lib/utils";

export default function CartDrawer() {
  const { items, drawerOpen, closeDrawer, changeQty, removeItem } = useCart();
  const { subtotal, deliveryCharge, total } = calcTotals(items, "Delivery");

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-coal/60 backdrop-blur-sm"
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-cream shadow-2xl"
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between border-b border-beige-dark px-6 py-5">
              <h2 className="font-display text-2xl font-bold text-coal">Your Cart</h2>
              <button onClick={closeDrawer} aria-label="Close cart" className="rounded-full p-2 hover:bg-beige">
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <ShoppingBag className="h-14 w-14 text-gold" />
                <p className="font-display text-xl text-coal">Your cart is empty</p>
                <p className="text-coal/60">Add some delicious Arabian dishes to get started.</p>
                <Link href="/menu" onClick={closeDrawer} className="btn-gold">
                  Browse Menu
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.item_id}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 30 }}
                        className="flex gap-4 rounded-2xl bg-white p-3 shadow-sm"
                      >
                        <FoodImage
                          src={item.image_url}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 rounded-xl"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold leading-tight text-coal">{item.name}</p>
                            <button
                              onClick={() => removeItem(item.item_id)}
                              aria-label={`Remove ${item.name}`}
                              className="text-coal/40 transition hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 rounded-full bg-beige px-2 py-1">
                              <button
                                onClick={() => changeQty(item.item_id, -1)}
                                aria-label="Decrease quantity"
                                className="rounded-full p-1 hover:bg-white"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-5 text-center text-sm font-bold">{item.qty}</span>
                              <button
                                onClick={() => changeQty(item.item_id, 1)}
                                aria-label="Increase quantity"
                                className="rounded-full p-1 hover:bg-white"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-coal/50">{formatINR(item.price)} each</p>
                              <p className="font-bold text-coal">{formatINR(item.price * item.qty)}</p>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <div className="space-y-2 border-t border-beige-dark bg-white px-6 py-5">
                  <div className="flex justify-between text-coal/70">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-coal/70">
                    <span>Delivery (if delivering)</span>
                    <span>{deliveryCharge ? formatINR(deliveryCharge) : "Free"}</span>
                  </div>
                  {subtotal < FREE_DELIVERY_ABOVE && (
                    <p className="text-xs text-gold-dark">
                      Delivery is {formatINR(DELIVERY_FEE)}. Free above {formatINR(FREE_DELIVERY_ABOVE)}. Pickup has no delivery charge.
                    </p>
                  )}
                  <div className="flex justify-between border-t border-beige-dark pt-3 font-display text-xl font-bold text-coal">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                  <Link href="/checkout" onClick={closeDrawer} className="btn-gold mt-3 w-full">
                    Proceed to Checkout
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
