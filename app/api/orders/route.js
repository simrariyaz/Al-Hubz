import { NextResponse } from "next/server";
import { calcTotals } from "@/lib/utils";

// This runs ONLY on the server, so the n8n URL and secret are never sent to the browser.

function makeOrderId() {
  const d = new Date();
  const ymd =
    String(d.getFullYear()).slice(2) +
    String(d.getMonth() + 1).padStart(2, "0") +
    String(d.getDate()).padStart(2, "0");
  // 6 characters, no look-alike letters (0/O, 1/I)
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  return `AH-${ymd}-${rand}`;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const { customer_name, phone, address, order_type, instructions, items } = body || {};

  // ---- Validate ----
  const name = String(customer_name || "").trim();
  const phoneDigits = String(phone || "").replace(/\D/g, "");
  const type = order_type === "Pickup" ? "Pickup" : "Delivery";
  const addr = String(address || "").trim();

  if (name.length < 2) return bad("Please enter your name.");
  if (phoneDigits.length < 10 || phoneDigits.length > 13) return bad("Please enter a valid phone number.");
  if (type === "Delivery" && addr.length < 8) return bad("Please enter your full delivery address.");
  if (!Array.isArray(items) || items.length === 0) return bad("Your cart is empty.");

  const cleanItems = items.map((i) => ({
    item_id: String(i.item_id),
    name: String(i.name),
    price: Number(i.price),
    qty: Math.floor(Number(i.qty)),
  }));
  if (cleanItems.some((i) => !(i.price >= 0) || !(i.qty > 0) || i.qty > 50)) {
    return bad("Some cart items are invalid.");
  }

  // Totals are calculated here on the server — never trusted from the browser.
  const { subtotal, deliveryCharge, total } = calcTotals(cleanItems, type);

  const order = {
    order_id: makeOrderId(),
    customer_name: name,
    phone: phoneDigits,
    address: type === "Delivery" ? addr : "",
    order_type: type,
    instructions: String(instructions || "").trim().slice(0, 300),
    items_json: JSON.stringify(cleanItems),
    subtotal,
    delivery_charge: deliveryCharge,
    total,
    status: "Pending",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  // ---- Send to n8n ----
  const url = process.env.N8N_ORDER_WEBHOOK_URL;
  if (!url) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Online ordering is not connected yet (N8N_ORDER_WEBHOOK_URL is missing). Your cart has been kept.",
      },
      { status: 503 }
    );
  }

  try {
    const headers = { "Content-Type": "application/json" };
    if (process.env.N8N_WEBHOOK_SECRET) headers["X-Webhook-Secret"] = process.env.N8N_WEBHOOK_SECRET;

    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(order),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "We couldn't place your order right now. Please try again. Your cart has been kept." },
        { status: 502 }
      );
    }

    // Only now do we tell the customer the order was placed.
    return NextResponse.json({ ok: true, order_id: order.order_id, total, order_type: type });
  } catch {
    return NextResponse.json(
      { ok: false, error: "We couldn't reach the restaurant's order system. Please try again shortly. Your cart has been kept." },
      { status: 504 }
    );
  }
}

function bad(message) {
  return NextResponse.json({ ok: false, error: message }, { status: 400 });
}
