// SERVER-ONLY helpers for talking to your n8n webhooks.
// The webhook URLs and secret come from environment variables and never reach the browser.
import { normalizeOrder } from "./orderUtils";

export async function callN8n(url, { method = "GET", body } = {}) {
  if (!url) throw new Error("NOT_CONFIGURED");
  const headers = { "Content-Type": "application/json" };
  if (process.env.N8N_WEBHOOK_SECRET) headers["X-Webhook-Secret"] = process.env.N8N_WEBHOOK_SECRET;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("N8N_" + res.status);
  const text = await res.text();
  if (!text || !text.trim()) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("BAD_JSON");
  }
}

// Unwrap the many shapes n8n / Respond-to-Webhook can return.
function extractRows(data) {
  if (data == null) return [];

  if (Array.isArray(data)) {
    if (data.length === 0) return [];
    // Rare: array-of-arrays
    if (Array.isArray(data[0])) return data.flat().filter((r) => r && typeof r === "object");
    // n8n internal item wrappers: [{ json: { order_id: ... } }]
    if (data[0] && typeof data[0] === "object" && data[0].json && typeof data[0].json === "object") {
      const looksWrapped = !Object.keys(data[0]).some((k) =>
        ["order_id", "orderId", "Order ID"].includes(k)
      );
      if (looksWrapped) return data.map((i) => i.json).filter((r) => r && typeof r === "object");
    }
    return data.filter((r) => r && typeof r === "object");
  }

  if (typeof data === "object") {
    for (const key of ["orders", "data", "rows", "items", "body"]) {
      if (key in data) return extractRows(data[key]);
    }
    // A lone order object (has an order id-ish field). Ignore `{ ok: true }` style replies.
    const keys = Object.keys(data).map((k) => k.toLowerCase().replace(/[\s_-]+/g, ""));
    if (keys.some((k) => k === "orderid" || k === "id" || k === "customername" || k === "itemsjson")) {
      return [data];
    }
    return [];
  }

  return [];
}

// Reads every order row from Google Sheets (through your n8n "get orders" workflow).
export async function fetchOrders() {
  const data = await callN8n(process.env.N8N_GET_ORDERS_URL);
  const rows = extractRows(data);
  const orders = rows
    .map(normalizeOrder)
    .filter((o) => o.order_id)
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

  // Sheet has data / n8n returned a payload, but nothing usable — almost always a Workflow 2 misconfig.
  if (orders.length === 0 && data != null && !(Array.isArray(data) && data.length === 0)) {
    const sample = Array.isArray(data) ? data[0] : data;
    const sampleKeys =
      sample && typeof sample === "object" && !Array.isArray(sample)
        ? Object.keys(sample).slice(0, 12).join(", ")
        : typeof sample;
    throw new Error(
      "BAD_ORDERS_SHAPE:" +
        (sampleKeys || "empty")
    );
  }

  return orders;
}

export function n8nErrorResponse(err) {
  const msg = err?.message || "";
  if (msg === "NOT_CONFIGURED") {
    return {
      status: 503,
      error:
        "n8n is not connected yet. Set N8N_GET_ORDERS_URL in .env.local (see N8N_SETUP.md) and restart the server.",
    };
  }
  if (msg === "BAD_JSON") {
    return {
      status: 502,
      error:
        "The get-orders webhook did not return JSON. In n8n Workflow 2, set Respond to Webhook → Respond With: All Incoming Items.",
    };
  }
  if (msg.startsWith("BAD_ORDERS_SHAPE:")) {
    const keys = msg.slice("BAD_ORDERS_SHAPE:".length);
    return {
      status: 502,
      error:
        "Get-orders webhook returned data, but no rows with an order_id. " +
        "In n8n Workflow 2, Respond to Webhook must use “All Incoming Items” (not a fixed { ok: true } JSON). " +
        "Sheet headers must include order_id. Response keys seen: " +
        keys,
    };
  }
  return {
    status: 502,
    error: "Couldn't reach n8n. Check that n8n is running and the get-orders workflow is Active.",
  };
}