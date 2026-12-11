import { Flame, Leaf, Truck, Award } from "lucide-react";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";

const reasons = [
  {
    icon: Flame,
    title: "Authentic Recipes",
    text: "Traditional Arabian cooking methods and spice blends, slow-cooked for deep flavour.",
  },
  {
    icon: Leaf,
    title: "Fresh Ingredients",
    text: "Meat, rice and vegetables prepared fresh every day — never reheated shortcuts.",
  },
  {
    icon: Truck,
    title: "Delivery or Pickup",
    text: "Order online, track your order, and choose delivery or pickup — your call.",
  },
  {
    icon: Award,
    title: "Generous Portions",
    text: "Platters made for sharing, with great value on every plate.",
  },
];

export default function WhyChoose() {
  return (
    <section className="section-pad">
      <Reveal>
        <SectionHeading eyebrow="Why Al Hubz" title="Why Choose Al Hubz" />
      </Reveal>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((r, i) => (
          <Reveal key={r.title} delay={i * 0.08}>
            <div className="h-full rounded-3xl border border-beige-dark bg-white p-7 text-center shadow-card transition duration-300 hover:-translate-y-2">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-coal text-gold">
                <r.icon className="h-7 w-7" />
              </div>
              <h3 className="font-display text-xl font-bold text-coal">{r.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-coal/70">{r.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
