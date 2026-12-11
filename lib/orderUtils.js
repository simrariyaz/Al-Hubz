// Shared helpers for reading and analysing order rows from Google Sheets.
// Everything here works on REAL order data — nothing is invented.

export const STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Completed",
  "Cancelled",
];

// Orders placed by the website start as "Pending". Older rows saved as "New" are treated as Pending.
export function canonicalStatus(s) {
  const v = String(s || "").trim().toLowerCase();
  if (!v || v === "new") return "Pending";
  return STATUSES.find((x) => x.toLowerCase() === v) || "Pending";
}

// Pickup orders never go "Out for Delivery"; delivery orders never become "Ready for Pickup".
export function statusesFor(orderType) {
  return STATUSES.filter((s) =>
    s === "Ready for Pickup" ? orderType === "Pickup" : s === "Out for Delivery" ? orderType === "Delivery" : true
  );
}

export const STATUS_STYLES = {
  Pending: "bg-amber-500/15 text-amber-300 ring-amber-400/30",
  Confirmed: "bg-sky-500/15 text-sky-300 ring-sky-400/30",
  Preparing: "bg-orange-500/15 text-orange-300 ring-orange-400/30",
  "Ready for Pickup": "bg-violet-500/15 text-violet-300 ring-violet-400/30",
  "Out for Delivery": "bg-indigo-500/15 text-indigo-300 ring-indigo-400/30",
  Completed: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
  Cancelled: "bg-red-500/15 text-red-300 ring-red-400/30",
};

export const STATUS_COLORS = {
  Pending: "#fbbf24",
  Confirmed: "#38bdf8",
  Preparing: "#fb923c",
  "Ready for Pickup": "#a78bfa",
  "Out for Delivery": "#818cf8",
  Completed: "#34d399",
  Cancelled: "#f87171",
};

const TZ = "Asia/Kolkata";

export function parseDate(v) {
  if (!v) return null;
  const s = String(v).trim();
  // Google Sheets may reformat dates as dd/mm/yyyy — read those as Indian dates, not US ones.
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    const [, dd, mm, yyyy, h = "0", mi = "0", sec = "0"] = m;
    const d = new Date(
      `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}T${h.padStart(2, "0")}:${mi}:${sec.padStart(2, "0")}+05:30`
    );
    return isNaN(d) ? null : d;
  }
  const d = new Date(s);
  return isNaN(d) ? null : d;
}

export function formatIST(iso, withTime = true) {
  const d = parseDate(iso);
  if (!d) return "—";
  return d.toLocaleString("en-IN", {
    timeZone: TZ,
    day: "2-digit",
    month: "short",
    year: withTime ? undefined : "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit", hour12: true } : {}),
  });
}

export function dayKey(dateLike) {
  const d = dateLike instanceof Date ? dateLike : parseDate(dateLike);
  if (!d) return null;
  return d.toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD in IST
}

function parseItems(v) {
  try {
    const arr = typeof v === "string" ? JSON.parse(v) : v;
    if (!Array.isArray(arr)) return [];
    return arr.map((i) => ({
      item_id: String(i.item_id ?? ""),
      name: String(i.name ?? "Item"),
      price: Number(i.price) || 0,
      qty: Number(i.qty) || 0,
    }));
  } catch {
    return [];
  }
}

// Google Sheets / n8n may return headers with different casing or spaces ("Order ID", "OrderId").
function pickField(raw, ...aliases) {
  if (!raw || typeof raw !== "object") return undefined;
  for (const key of aliases) {
    if (raw[key] != null && String(raw[key]).trim() !== "") return raw[key];
  }
  const norm = Object.create(null);
  for (const [k, v] of Object.entries(raw)) {
    norm[String(k).toLowerCase().replace(/[\s_-]+/g, "")] = v;
  }
  for (const key of aliases) {
    const v = norm[String(key).toLowerCase().replace(/[\s_-]+/g, "")];
    if (v != null && String(v).trim() !== "") return v;
  }
  return undefined;
}

// Turns one raw Google Sheets row into a clean order object.
export function normalizeOrder(raw) {
  const items = parseItems(pickField(raw, "items_json", "items", "Items JSON"));
  const created = parseDate(pickField(raw, "created_at", "created", "Created At", "timestamp"));
  const total = Number(String(pickField(raw, "total", "Total", "amount") ?? "").replace(/[^\d.]/g, "")) || 0;
  return {
    order_id: String(pickField(raw, "order_id", "orderId", "Order ID", "id") || "").trim(),
    customer_name: String(pickField(raw, "customer_name", "customerName", "Customer Name", "name") || "").trim(),
    phone: String(pickField(raw, "phone", "Phone", "mobile") || "").replace(/\D/g, ""),
    address: String(pickField(raw, "address", "Address") || "").trim(),
    order_type: String(pickField(raw, "order_type", "orderType", "Order Type", "type") || "").trim() === "Pickup" ? "Pickup" : "Delivery",
    instructions: String(pickField(raw, "instructions", "Instructions", "notes") || "").trim(),
    items,
    itemsTotal: items.reduce((n, i) => n + i.price * i.qty, 0),
    total,
    status: canonicalStatus(pickField(raw, "status", "Status")),
    created_at: created ? created.toISOString() : null,
  };
}

export function phoneKey(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

// ---------- Analytics (all calculated from real orders) ----------

const counted = (o) => o.status !== "Cancelled"; // cancelled orders don't count as revenue

export function computeStats(orders) {
  const today = dayKey(new Date());
  const valid = orders.filter(counted);
  const revenue = valid.reduce((n, o) => n + o.total, 0);
  const todayOrders = orders.filter((o) => dayKey(o.created_at) === today);
  return {
    totalOrders: orders.length,
    todayOrders: todayOrders.length,
    revenue,
    todayRevenue: todayOrders.filter(counted).reduce((n, o) => n + o.total, 0),
    avgOrderValue: valid.length ? Math.round(revenue / valid.length) : 0,
    pending: orders.filter((o) => o.status === "Pending").length,
    completed: orders.filter((o) => o.status === "Completed").length,
    cancelled: orders.filter((o) => o.status === "Cancelled").length,
    customers: new Set(orders.map((o) => phoneKey(o.phone) || o.customer_name)).size,
    delivery: orders.filter((o) => o.order_type === "Delivery").length,
    pickup: orders.filter((o) => o.order_type === "Pickup").length,
  };
}

export function salesByDay(orders, days = 14) {
  const map = new Map();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = dayKey(d);
    map.set(key, {
      key,
      label: d.toLocaleDateString("en-IN", { timeZone: TZ, day: "numeric", month: "short" }),
      revenue: 0,
      orders: 0,
    });
  }
  for (const o of orders) {
    const row = map.get(dayKey(o.created_at));
    if (!row) continue;
    row.orders += 1;
    if (counted(o)) row.revenue += o.total;
  }
  return [...map.values()];
}

export function topItems(orders, limit = 6) {
  const map = new Map();
  for (const o of orders.filter(counted)) {
    for (const i of o.items) {
      const r = map.get(i.name) || { name: i.name, qty: 0, revenue: 0 };
      r.qty += i.qty;
      r.revenue += i.qty * i.price;
      map.set(i.name, r);
    }
  }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
}

export function statusCounts(orders) {
  return STATUSES.map((s) => ({ label: s, value: orders.filter((o) => o.status === s).length }));
}

export function buildCustomers(orders) {
  const map = new Map();
  for (const o of orders) {
    const key = phoneKey(o.phone) || o.customer_name.toLowerCase();
    const c = map.get(key) || { key, name: o.customer_name, phone: o.phone, orders: [], totalSpent: 0 };
    c.orders.push(o);
    if (counted(o)) c.totalSpent += o.total;
    map.set(key, c);
  }
  return [...map.values()]
    .map((c) => {
      c.orders.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      return { ...c, name: c.orders[0].customer_name, totalOrders: c.orders.length, lastOrder: c.orders[0].created_at };
    })
    .sort((a, b) => new Date(b.lastOrder || 0) - new Date(a.lastOrder || 0));
}

export function bestDay(orders) {
  const map = new Map();
  for (const o of orders.filter(counted)) {
    const k = dayKey(o.created_at);
    if (!k) continue;
    map.set(k, (map.get(k) || 0) + o.total);
  }
  let best = null;
  for (const [k, v] of map) if (!best || v > best.revenue) best = { key: k, revenue: v };
  return best;
}