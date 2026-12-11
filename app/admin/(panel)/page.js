"use client";

import { useMemo, useState } from "react";
import {
  ClipboardList, CalendarDays, IndianRupee, Clock, CheckCircle2, XCircle, Users, Wallet,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Card, StatCard, StatusBadge, AreaChart, BarChart, Donut, Skeleton, ErrorBanner, Empty } from "@/components/admin/ui";
import OrderDrawer from "@/components/admin/OrderDrawer";
import { computeStats, salesByDay, topItems, statusCounts, formatIST } from "@/lib/orderUtils";
import { formatINR } from "@/lib/utils";

export default function OverviewPage() {
  const { orders, loading, error } = useAdmin();
  const [selected, setSelected] = useState(null);

  const stats = useMemo(() => computeStats(orders), [orders]);
  const days = useMemo(() => salesByDay(orders, 14), [orders]);
  const top = useMemo(() => topItems(orders, 6), [orders]);
  const statuses = useMemo(() => statusCounts(orders), [orders]);
  const recent = orders.slice(0, 6);
  const current = selected && orders.find((o) => o.order_id === selected);

  if (loading) {
    return (
      <>
        <PageHeader title="Overview" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="mt-6 h-72" />
      </>
    );
  }

  const cards = [
    { label: "Total Orders", value: stats.totalOrders, icon: ClipboardList },
    { label: "Today's Orders", value: stats.todayOrders, icon: CalendarDays, hint: "India time" },
    { label: "Total Revenue", value: formatINR(stats.revenue), icon: IndianRupee, hint: "Excludes cancelled orders" },
    { label: "Today's Revenue", value: formatINR(stats.todayRevenue), icon: Wallet },
    { label: "Pending Orders", value: stats.pending, icon: Clock, hint: "Waiting for confirmation" },
    { label: "Completed", value: stats.completed, icon: CheckCircle2 },
    { label: "Cancelled", value: stats.cancelled, icon: XCircle },
    { label: "Customers", value: stats.customers, icon: Users, hint: "Unique phone numbers" },
  ];

  return (
    <>
      <PageHeader title="Overview" subtitle="Live numbers from your Google Sheets orders." />
      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => <StatCard key={c.label} {...c} delay={i * 0.04} />)}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Sales — last 14 days" className="xl:col-span-2">
          <AreaChart data={days} valueKey="revenue" />
        </Card>
        <Card title="Order status">
          <Donut data={statuses} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Orders — last 14 days" className="xl:col-span-2">
          <AreaChart data={days} valueKey="orders" money={false} />
        </Card>
        <Card title="Most popular items">
          {top.length ? (
            <BarChart data={top.map((t) => ({ label: t.name, value: t.qty, display: `${t.qty} sold` }))} />
          ) : (
            <Empty>No items sold yet.</Empty>
          )}
        </Card>
      </div>

      <Card title="Recent orders" className="mt-6">
        {recent.length === 0 ? (
          <Empty>No orders yet. They will appear here as soon as customers place them.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-beige/50">
                <tr><th className="pb-3">Order</th><th className="pb-3">Customer</th><th className="pb-3">Total</th><th className="pb-3">Status</th><th className="pb-3">Placed</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recent.map((o) => (
                  <tr key={o.order_id} onClick={() => setSelected(o.order_id)} className="cursor-pointer transition hover:bg-white/5">
                    <td className="py-3 font-medium text-gold">{o.order_id}</td>
                    <td className="py-3">{o.customer_name}</td>
                    <td className="py-3">{formatINR(o.total)}</td>
                    <td className="py-3"><StatusBadge status={o.status} /></td>
                    <td className="py-3 text-beige/60">{formatIST(o.created_at)}</td>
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
