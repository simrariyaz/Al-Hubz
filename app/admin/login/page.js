"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Login failed.");
        setBusy(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network problem. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="pattern-bg flex min-h-screen items-center justify-center bg-[#120c0a] px-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-white/10 bg-coal p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-widest text-gold">AL HUBZ</h1>
          <p className="mt-1 text-sm text-beige/60">Admin sign in</p>
        </div>

        <label className="mb-1.5 block text-sm text-beige/80" htmlFor="u">Username</label>
        <input id="u" required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)}
          className="mb-4 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-cream outline-none focus:border-gold" />

        <label className="mb-1.5 block text-sm text-beige/80" htmlFor="p">Password</label>
        <input id="p" required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="mb-5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-cream outline-none focus:border-gold" />

        {error && (
          <div role="alert" className="mb-4 flex gap-2 rounded-xl bg-red-950/60 p-3 text-sm text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <button disabled={busy} className="btn-gold w-full">
          {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> Signing in…</> : "Sign in"}
        </button>
      </form>
    </div>
  );
}
