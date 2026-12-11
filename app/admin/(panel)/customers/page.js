"use client";

import { useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Card, StatusBadge, Skeleton, ErrorBanner, Empty } from "@/components/admin/ui";
import OrderDrawer from "@/components/admin/OrderDrawer";
import { buildCustomers, formatIST } from "@/lib/orderUtils";
import { formatINR } from "@/lib/utils";

export default function CustomersPage() {
  const { orders, loading, error } = useAdmin();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [selected, setSelected] = useState(null);

  const customers = useMemo(() => buildCustomers(orders), [orders]);
  const list = customers.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q.trim().toLowerCase()));
  const current = selected && orders.find((o) => o.order_id === selected);

  return (
    <>
      <PageHeader title="Customers" subtitle="Built from your real order records, grouped by phone number." />
      <ErrorBanner message={error} />

      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-beige/40" />
        <input
          value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or phone…"
          className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-11 pr-4 text-sm text-cream outline-none placeholder:text-beige/40 focus:border-gold"
        />
      </div>

      <Card>
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : list.length === 0 ? (
          <Empty>{customers.length === 0 ? "No customers yet." : "No customers match your search."}</Empty>
        ) : (
          <ul className="divide-y divide-white/10">
            {list.map((c) => {
              const isOpen = open === c.key;
              return (
                <li key={c.key}>
                  <button onClick={() => setOpen(isOpen ? null : c.key)} className="grid w-full grid-cols-2 items-center gap-3 py-4 text-left transition hover:bg-white/5 sm:grid-cols-[1.4fr_1fr_.7fr_1fr_1fr_auto] sm:px-2">
                    <span className="font-semibold text-cream">{c.name || "—"}</span>
                    <span className="text-sm text-beige/70">{c.phone}</span>
                    <span className="text-sm text-beige/70">{c.totalOrders} order{c.totalOrders > 1 ? "s" : ""}</span>
                    <span className="text-sm font-semibold text-gold">{formatINR(c.totalSpent)} spent</span>
                    <span className="text-sm text-beige/60">Last: {formatIST(c.lastOrder, false)}</span>
                    <ChevronDown className={`hidden h-4 w-4 text-beige/50 transition sm:block ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="mb-4 rounded-xl bg-white/5 p-4">
                      <p className="mb-2 text-xs uppercase tracking-wider text-beige/50">Order history</p>
                      <ul className="divide-y divide-white/10 text-sm">
                        {c.orders.map((o) => (
                          <li key={o.order_id} onClick={() => setSelected(o.order_id)} className="flex cursor-pointer flex-wrap items-center justify-between gap-2 py-2.5 hover:text-gold">
                            <span className="font-medium text-gold">{o.order_id}</span>
                            <span className="text-beige/60">{formatIST(o.created_at)}</span>
                            <span>{formatINR(o.total)}</span>
                            <StatusBadge status={o.status} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <p className="mt-3 text-xs text-beige/40">Total spent excludes cancelled orders.</p>

      <OrderDrawer order={current} onClose={() => setSelected(null)} />
    </>
  );
}
