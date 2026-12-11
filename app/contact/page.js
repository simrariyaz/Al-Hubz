import { MapPin, Phone, Mail, Clock } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { CONTACT } from "@/components/Footer";

export const metadata = { title: "Contact — AL HUBZ" };

export default function ContactPage() {
  const cards = [
    { icon: MapPin, label: "Address", value: CONTACT.address },
    { icon: Phone, label: "Phone", value: CONTACT.phone },
    { icon: Mail, label: "Email", value: CONTACT.email },
    { icon: Clock, label: "Opening Hours", value: CONTACT.hours },
  ];
  return (
    <div className="pt-28">
      <section className="section-pad">
        <Reveal>
          <SectionHeading
            eyebrow="Get in touch"
            title="Contact Us"
            subtitle="Questions, bulk orders or feedback — we’d love to hear from you."
          />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2">
          {cards.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.07}>
              <div className="flex gap-5 rounded-3xl bg-white p-7 shadow-card">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-coal text-gold">
                  <c.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-gold-dark">
                    {c.label}
                  </p>
                  <p className="mt-1 text-lg text-coal">{c.value}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
