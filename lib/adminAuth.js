// SERVER-ONLY. Admin login uses a signed, HttpOnly cookie. No passwords are ever stored in
// the browser, and nothing here is sent to the frontend.
import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE_NAME = "alhubz_admin";
export const SESSION_SECONDS = 60 * 60 * 12; // 12 hours

const secret = () => process.env.ADMIN_SESSION_SECRET || "";

export function authConfigured() {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && secret().length >= 16);
}

function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createSessionToken() {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${exp}.${sign(exp)}`;
}

export function verifyToken(token) {
  if (!token || !secret()) return false;
  const [exp, sig] = String(token).split(".");
  if (!exp || !sig) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(exp));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  return Number(exp) > Date.now() / 1000;
}

export async function isAdmin() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE_NAME)?.value);
}

function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function checkCredentials(username, password) {
  const okUser = safeEqual(username, process.env.ADMIN_USERNAME || "");
  const okPass = safeEqual(password, process.env.ADMIN_PASSWORD || "");
  return okUser && okPass;
}
