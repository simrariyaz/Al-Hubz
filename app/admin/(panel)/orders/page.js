"use client";

import { useMemo, useState } from "react";
import { Search, Bike, Store } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Card, StatusBadge, Skeleton, ErrorBanner, Empty } from "@/components/admin/ui";
import OrderDrawer from "@/components/admin/OrderDrawer";
import { STATUSES, formatIST, dayKey } from "@/lib/orderUtils";
import { formatINR } from "@/lib/utils";

const RANGES = [
  { v: "all", label: "All time", days: null },
  { v: "today", label: "Today", days: 0 },
  { v: "7", label: "Last 7 days", days: 6 },
  { v: "30", label: "Last 30 days", days: 29 },
];

export default function OrdersPage() {
  const { orders, loading, error } = useAdmin();
  const [status, setStatus] = useState("All");
  const [range, setRange] = useState("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const r = RANGES.find((x) => x.v === range);
    const from = r.days === null ? null : dayKey(new Date(Date.now() - r.days * 86400000));
    return orders.filter((o) => {
      if (status !== "All" && o.status !== status) return false;
      if (from && (dayKey(o.created_at) || "") < from) return false;
      if (term && !`${o.order_id} ${o.customer_name} ${o.phone}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [orders, status, range, q]);

  const current = selected && orders.find((o) => o.order_id === selected);
  const countFor = (s) => (s === "All" ? orders.length : orders.filter((o) => o.status === s).length);

  return (
    <>
      <PageHeader title="Orders" subtitle="Click any order to see details and update its status." />
      <ErrorBanner message={error} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-beige/40" />
          <input
            value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search by order ID, name or phone…"
            className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-11 pr-4 text-sm text-cream outline-none placeholder:text-beige/40 focus:border-gold"
          />
        </div>
        <select
          value={range} onChange={(e) => setRange(e.target.value)}
          className="rounded-xl border border-white/15 bg-coal px-4 py-3 text-sm text-cream outline-none focus:border-gold"
        >
          {RANGES.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}
        </select>
      </div>

      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {["All", ...STATUSES].map((s) => (
          <button
            key={s} onClick={() => setStatus(s)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              status === s ? "bg-gold text-coal" : "bg-white/5 text-beige/80 hover:bg-white/10"
            }`}
          >
            {s === "All" ? "All Orders" : s} <span className="opacity-60">({countFor(s)})</span>
          </button>
        ))}
      </div>

      <Card>
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : filtered.length === 0 ? (
          <Empty>{orders.length === 0 ? "No orders yet." : "No orders match these filters."}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-beige/50">
                <tr>
                  <th className="pb-3">Order ID</th><th className="pb-3">Customer</th><th className="pb-3">Phone</th>
                  <th className="pb-3">Items</th><th className="pb-3">Type</th><th className="pb-3">Total</th>
                  <th className="pb-3">Status</th><th className="pb-3">Placed (IST)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((o) => (
                  <tr key={o.order_id} onClick={() => setSelected(o.order_id)} className="cursor-pointer transition hover:bg-white/5">
                    <td className="py-3.5 font-medium text-gold">{o.order_id}</td>
                    <td className="py-3.5">{o.customer_name}</td>
                    <td className="py-3.5 text-beige/70">{o.phone}</td>
                    <td className="max-w-[200px] truncate py-3.5 text-beige/70" title={o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}>
                      {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ") || "—"}
                    </td>
                    <td className="py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-beige/80">
                        {o.order_type === "Delivery" ? <Bike className="h-4 w-4" /> : <Store className="h-4 w-4" />}{o.order_type}
                      </span>
                    </td>
                    <td className="py-3.5 font-semibold">{formatINR(o.total)}</td>
                    <td className="py-3.5"><StatusBadge status={o.status} /></td>
                    <td className="whitespace-nowrap py-3.5 text-beige/60">{formatIST(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <OrderDrawer order={current} onClose={() => setSelected(null)} />
    </>
  );
}
