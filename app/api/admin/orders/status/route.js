import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { callN8n, n8nErrorResponse } from "@/lib/n8n";
import { STATUSES } from "@/lib/orderUtils";

export async function POST(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {}

  const order_id = String(body.order_id || "").trim();
  const status = String(body.status || "");
  if (!order_id || !STATUSES.includes(status)) {
    return NextResponse.json({ ok: false, error: "Invalid order or status." }, { status: 400 });
  }

  try {
    await callN8n(process.env.N8N_UPDATE_STATUS_URL, {
      method: "POST",
      body: { order_id, status, updated_at: new Date().toISOString() },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const e = n8nErrorResponse(err);
    return NextResponse.json({ ok: false, error: e.error }, { status: e.status });
  }
}
