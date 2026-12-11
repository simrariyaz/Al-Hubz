"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

// NOTE: replace these placeholder details with the real restaurant details.
export const CONTACT = {
  address: "Your Street, Your City, Kerala, India",
  phone: "+91 00000 00000",
  email: "hello@alhubz.example",
  hours: "Daily · 11:00 AM – 11:00 PM",
};

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-coal text-beige">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <h3 className="font-display text-3xl font-bold tracking-widest text-gold">AL HUBZ</h3>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-beige/80">
            Authentic Arabian flavours — slow-cooked mandi, charcoal alfaham and fresh
            shawarma, made with care.
          </p>
        </div>

        <div>
          <h4 className="mb-4 font-semibold uppercase tracking-wider text-cream">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {[
              ["/", "Home"],
              ["/menu", "Menu"],
              ["/about", "About Us"],
              ["/track", "Track Order"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-gold">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-semibold uppercase tracking-wider text-cream">Visit Us</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3"><MapPin className="h-4 w-4 shrink-0 text-gold" />{CONTACT.address}</li>
            <li className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-gold" />{CONTACT.phone}</li>
            <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-gold" />{CONTACT.email}</li>
            <li className="flex gap-3"><Clock className="h-4 w-4 shrink-0 text-gold" />{CONTACT.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-beige/60">
        © {new Date().getFullYear()} AL HUBZ. All rights reserved.
      </div>
    </footer>
  );
}
