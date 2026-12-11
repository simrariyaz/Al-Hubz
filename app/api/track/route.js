import { NextResponse } from "next/server";
import { fetchOrders, n8nErrorResponse } from "@/lib/n8n";
import { phoneKey } from "@/lib/orderUtils";

export const dynamic = "force-dynamic";

// Public endpoint: returns ONE order, only if both the order ID and phone number match.
// It never returns the address or other customers' data.
export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {}

  const id = String(body.order_id || "").trim().toUpperCase();
  const phone = phoneKey(body.phone);
  if (!id || phone.length < 10) {
    return NextResponse.json({ ok: false, error: "Enter your order ID and 10-digit phone number." }, { status: 400 });
  }

  try {
    const orders = await fetchOrders();
    const o = orders.find((x) => x.order_id.toUpperCase() === id && phoneKey(x.phone) === phone);
    if (!o) {
      return NextResponse.json(
        { ok: false, error: "We couldn't find an order with those details. Please check and try again." },
        { status: 404 }
      );
    }
    return NextResponse.json({
      ok: true,
      order: {
        order_id: o.order_id,
        status: o.status,
        order_type: o.order_type,
        items: o.items,
        total: o.total,
        created_at: o.created_at,
      },
    });
  } catch (err) {
    const e = n8nErrorResponse(err);
    return NextResponse.json({ ok: false, error: "Tracking is unavailable right now. Please try again shortly." }, { status: e.status });
  }
}
