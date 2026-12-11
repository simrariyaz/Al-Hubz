"use client";

import { useMemo, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Card, AreaChart, BarChart, Donut, Skeleton, ErrorBanner, Empty } from "@/components/admin/ui";
import { computeStats, salesByDay, topItems, statusCounts, buildCustomers, bestDay, dayKey, formatIST } from "@/lib/orderUtils";
import { formatINR } from "@/lib/utils";

const RANGES = [
  { v: 7, label: "Last 7 days" },
  { v: 14, label: "Last 14 days" },
  { v: 30, label: "Last 30 days" },
  { v: 0, label: "All time" },
];

export default function AnalyticsPage() {
  const { orders, loading, error } = useAdmin();
  const [range, setRange] = useState(30);

  const scoped = useMemo(() => {
    if (!range) return orders;
    const from = dayKey(new Date(Date.now() - (range - 1) * 86400000));
    return orders.filter((o) => (dayKey(o.created_at) || "") >= from);
  }, [orders, range]);

  const stats = useMemo(() => computeStats(scoped), [scoped]);
  const days = useMemo(() => salesByDay(scoped, range || 30), [scoped, range]);
  const top = useMemo(() => topItems(scoped, 8), [scoped]);
  const best = useMemo(() => bestDay(scoped), [scoped]);
  const repeat = useMemo(() => buildCustomers(scoped).filter((c) => c.totalOrders > 1).length, [scoped]);

  if (loading) return (<><PageHeader title="Sales & Analytics" /><Skeleton className="h-96" /></>);

  const insights = [
    { q: "Which dish sells the most?", a: top[0] ? `${top[0].name} — ${top[0].qty} sold` : "No sales yet" },
    { q: "Which day had the highest sales?", a: best ? `${formatIST(best.key + "T12:00:00+05:30", false)} — ${formatINR(best.revenue)}` : "No sales yet" },
    { q: "Average order value", a: stats.avgOrderValue ? formatINR(stats.avgOrderValue) : "—" },
    { q: "Repeat customers", a: `${repeat} customer${repeat === 1 ? "" : "s"} ordered more than once` },
  ];

  return (
    <>
      <PageHeader title="Sales & Analytics" subtitle="Calculated from your real orders. Cancelled orders are excluded from revenue.">
        <select value={range} onChange={(e) => setRange(Number(e.target.value))} className="rounded-xl border border-white/15 bg-coal px-4 py-2.5 text-sm text-cream outline-none focus:border-gold">
          {RANGES.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}
        </select>
      </PageHeader>
      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {insights.map((i) => (
          <div key={i.q} className="rounded-2xl border border-gold/20 bg-gold/5 p-5">
            <p className="text-xs uppercase tracking-wider text-gold">{i.q}</p>
            <p className="mt-2 font-display text-lg font-bold text-cream">{i.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card><p className="text-sm text-beige/60">Total sales</p><p className="mt-1 font-display text-3xl font-bold text-gold">{formatINR(stats.revenue)}</p></Card>
        <Card><p className="text-sm text-beige/60">Total orders</p><p className="mt-1 font-display text-3xl font-bold text-cream">{stats.totalOrders}</p></Card>
        <Card><p className="text-sm text-beige/60">Average order value</p><p className="mt-1 font-display text-3xl font-bold text-cream">{formatINR(stats.avgOrderValue)}</p></Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Daily sales" className="xl:col-span-2"><AreaChart data={days} valueKey="revenue" /></Card>
        <Card title="Delivery vs pickup">
          <Donut
            data={[{ label: "Delivery", value: stats.delivery }, { label: "Pickup", value: stats.pickup }]}
            colors={{ Delivery: "#c9a24b", Pickup: "#38bdf8" }}
          />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Best-selling dishes">
          {top.length ? <BarChart data={top.map((t) => ({ label: t.name, value: t.qty, display: `${t.qty} sold · ${formatINR(t.revenue)}` }))} /> : <Empty>No sales in this period.</Empty>}
        </Card>
        <Card title="Orders by status"><Donut data={statusCounts(scoped)} /></Card>
      </div>
    </>
  );
}
