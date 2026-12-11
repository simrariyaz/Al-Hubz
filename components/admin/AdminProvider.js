"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, BellRing } from "lucide-react";

const Ctx = createContext(null);
const POLL_MS = 15000; // refresh every 15 seconds (no websockets needed)

export function AdminProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [toasts, setToasts] = useState([]);
  const knownIds = useRef(null);

  const toast = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't load orders.");

      // Announce brand-new orders (not on the very first load)
      if (knownIds.current) {
        const fresh = data.orders.filter((o) => !knownIds.current.has(o.order_id));
        if (fresh.length) toast(`${fresh.length} new order${fresh.length > 1 ? "s" : ""} received`, "new");
      }
      knownIds.current = new Set(data.orders.map((o) => o.order_id));

      setOrders(data.orders);
      setError("");
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message || "Couldn't load orders.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    refresh();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, POLL_MS);
    return () => clearInterval(t);
  }, [refresh]);

  const updateStatus = useCallback(
    async (order_id, status) => {
      try {
        const res = await fetch("/api/admin/orders/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order_id, status }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Status update failed.");
        setOrders((prev) => prev.map((o) => (o.order_id === order_id ? { ...o, status } : o)));
        toast(`${order_id} → ${status}`);
        refresh(); // re-read from Google Sheets to confirm
        return true;
      } catch (e) {
        toast(e.message, "error");
        return false;
      }
    },
    [refresh, toast]
  );

  return (
    <Ctx.Provider value={{ orders, loading, error, lastUpdated, refresh, updateStatus, toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className={`pointer-events-auto flex max-w-sm items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-2xl ring-1 ${
                t.type === "error"
                  ? "bg-red-950 text-red-200 ring-red-500/40"
                  : t.type === "new"
                  ? "bg-gold text-coal ring-gold-light"
                  : "bg-emerald-950 text-emerald-200 ring-emerald-500/40"
              }`}
            >
              {t.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : t.type === "new" ? <BellRing className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export function useAdmin() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAdmin must be used inside <AdminProvider>");
  return v;
}
