"use client";

import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { STATUS_STYLES, STATUS_COLORS } from "@/lib/orderUtils";
import { formatINR } from "@/lib/utils";

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-cream">{title}</h1>
        {subtitle && <p className="mt-1 text-beige/60">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Card({ title, right, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-white/10 bg-coal-soft/70 p-5 sm:p-6 ${className}`}>
      {(title || right) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-cream">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, icon: Icon, hint, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-2xl border border-white/10 bg-coal-soft/70 p-5 transition hover:border-gold/40"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-beige/60">{label}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-gold">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-cream">{value}</p>
      {hint && <p className="mt-1 text-xs text-beige/50">{hint}</p>}
    </motion.div>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STATUS_STYLES[status] || ""}`}>
      {status}
    </span>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-xl bg-white/5 ${className}`} />;
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-6 flex gap-3 rounded-xl border border-red-500/30 bg-red-950/50 p-4 text-sm text-red-200">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function Empty({ children }) {
  return <p className="py-10 text-center text-sm text-beige/50">{children}</p>;
}

// ---------------- Charts (plain SVG, no extra libraries) ----------------

export function AreaChart({ data, valueKey = "revenue", money = true }) {
  const W = 640, H = 220, P = { l: 48, r: 12, t: 12, b: 28 };
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  const nice = Math.ceil(max / 4 / (max > 100 ? 50 : 1)) * 4 * (max > 100 ? 50 : 1) || 4;
  const top = Math.max(nice, max);
  const x = (i) => P.l + (i * (W - P.l - P.r)) / Math.max(1, data.length - 1);
  const y = (v) => P.t + (1 - v / top) * (H - P.t - P.b);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d[valueKey])}`).join(" ");
  const area = `${line} L${x(data.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * top);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Chart">
      <defs>
        <linearGradient id={`g-${valueKey}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#c9a24b" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#c9a24b" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
          <text x={P.l - 8} y={y(t) + 4} textAnchor="end" fontSize="10" fill="rgba(232,217,192,0.55)">
            {money ? (t >= 1000 ? `₹${Math.round(t / 100) / 10}k` : `₹${Math.round(t)}`) : Math.round(t)}
          </text>
        </g>
      ))}
      <path d={area} fill={`url(#g-${valueKey})`} />
      <path d={line} fill="none" stroke="#e2c27a" strokeWidth="2.5" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={d.key}>
          <circle cx={x(i)} cy={y(d[valueKey])} r="3.5" fill="#e2c27a">
            <title>{`${d.label}: ${money ? formatINR(d[valueKey]) : d[valueKey]}`}</title>
          </circle>
          {(i % Math.ceil(data.length / 7) === 0 || i === data.length - 1) && (
            <text x={x(i)} y={H - 8} textAnchor={i === data.length - 1 ? "end" : "middle"} fontSize="10" fill="rgba(232,217,192,0.55)">
              {d.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function BarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-3">
      {data.map((d, i) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="truncate pr-3 text-cream">{d.label}</span>
            <span className="shrink-0 text-beige/70">{d.display ?? d.value}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(d.value / max) * 100}%` }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold-light"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Donut({ data, colors = STATUS_COLORS, centerLabel = "orders" }) {
  const total = data.reduce((n, d) => n + d.value, 0);
  const R = 52, C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <svg viewBox="0 0 140 140" className="h-40 w-40 shrink-0 -rotate-90">
        <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="18" />
        {total > 0 &&
          data
            .filter((d) => d.value > 0)
            .map((d) => {
              const len = (d.value / total) * C;
              const el = (
                <circle
                  key={d.label}
                  cx="70" cy="70" r={R} fill="none"
                  stroke={colors[d.label] || "#c9a24b"}
                  strokeWidth="18"
                  strokeDasharray={`${len} ${C - len}`}
                  strokeDashoffset={-offset}
                >
                  <title>{`${d.label}: ${d.value}`}</title>
                </circle>
              );
              offset += len;
              return el;
            })}
        <g className="rotate-90" style={{ transformOrigin: "70px 70px" }}>
          <text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="700" fill="#faf4e8">{total}</text>
          <text x="70" y="84" textAnchor="middle" fontSize="9" fill="rgba(232,217,192,0.6)">{centerLabel}</text>
        </g>
      </svg>
      <ul className="w-full space-y-1.5 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-beige/80">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[d.label] || "#c9a24b" }} />
              {d.label}
            </span>
            <span className="font-semibold text-cream">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
