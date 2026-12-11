import { NextResponse } from "next/server";
import {
  authConfigured,
  checkCredentials,
  createSessionToken,
  COOKIE_NAME,
  SESSION_SECONDS,
} from "@/lib/adminAuth";

export async function POST(request) {
  if (!authConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Admin login isn't set up. Add ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_SESSION_SECRET to .env.local." },
      { status: 503 }
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch {}

  if (!checkCredentials(body.username || "", body.password || "")) {
    await new Promise((r) => setTimeout(r, 800)); // slows down password guessing
    return NextResponse.json({ ok: false, error: "Incorrect username or password." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}
