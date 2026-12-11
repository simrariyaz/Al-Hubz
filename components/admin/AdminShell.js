"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, ClipboardList, Users, BarChart3, LogOut, Menu, X, ExternalLink, RefreshCw } from "lucide-react";
import { AdminProvider, useAdmin } from "./AdminProvider";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/analytics", label: "Sales & Analytics", icon: BarChart3 },
];

function Inner({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { refresh, lastUpdated, orders } = useAdmin();
  const [open, setOpen] = useState(false);
  const [spin, setSpin] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  async function manualRefresh() {
    setSpin(true);
    await refresh();
    setSpin(false);
  }

  const pending = orders.filter((o) => o.status === "Pending").length;

  return (
    <div className="min-h-screen bg-[#120c0a] text-cream">
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-coal transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-6">
          <div>
            <p className="font-display text-2xl font-bold tracking-widest text-gold">AL HUBZ</p>
            <p className="text-xs uppercase tracking-[0.25em] text-beige/50">Restaurant Admin</p>
          </div>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {nav.map((n) => {
            const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active ? "bg-gold text-coal shadow-gold" : "text-beige/80 hover:bg-white/5 hover:text-gold"
                }`}
              >
                <n.icon className="h-5 w-5" />
                {n.label}
                {n.href === "/admin/orders" && pending > 0 && (
                  <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-bold ${active ? "bg-coal text-gold" : "bg-gold text-coal"}`}>
                    {pending}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/10 p-3">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-beige/70 hover:bg-white/5 hover:text-gold">
            <ExternalLink className="h-5 w-5" /> View website
          </Link>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-beige/70 hover:bg-white/5 hover:text-red-300">
            <LogOut className="h-5 w-5" /> Log out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#120c0a]/90 px-5 py-4 backdrop-blur sm:px-8">
          <button className="rounded-lg p-2 hover:bg-white/5 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>
          <p className="hidden text-sm text-beige/60 lg:block">
            {lastUpdated ? `Live · updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" })}` : "Connecting…"}
          </p>
          <button
            onClick={manualRefresh}
            className="flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold transition hover:bg-gold hover:text-coal"
          >
            <RefreshCw className={`h-4 w-4 ${spin ? "animate-spin" : ""}`} /> Refresh
          </button>
        </header>
        <main className="px-5 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export default function AdminShell({ children }) {
  return (
    <AdminProvider>
      <Inner>{children}</Inner>
    </AdminProvider>
  );
}
