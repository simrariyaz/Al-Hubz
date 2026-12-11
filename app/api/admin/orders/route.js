import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { fetchOrders, n8nErrorResponse } from "@/lib/n8n";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  try {
    const orders = await fetchOrders();
    return NextResponse.json({ ok: true, orders });
  } catch (err) {
    const e = n8nErrorResponse(err);
    return NextResponse.json({ ok: false, error: e.error }, { status: e.status });
  }
}
