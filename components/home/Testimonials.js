import { Quote } from "lucide-react";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";

// SAMPLE content only — replace with real reviews once you have them.
const samples = [
  { name: "Sample Customer A", text: "Sample review text. The mandi was flavourful and the rice perfectly cooked." },
  { name: "Sample Customer B", text: "Sample review text. Quick delivery and the shawarma arrived hot and fresh." },
  { name: "Sample Customer C", text: "Sample review text. Great portions for the price. Perfect for family dinners." },
];

export default function Testimonials() {
  return (
    <section className="bg-beige/50">
      <div className="section-pad">
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="What Guests Say"
            subtitle="Sample content — real customer reviews will replace these."
          />
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {samples.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <figure className="relative h-full rounded-3xl bg-white p-8 shadow-card">
                <Quote className="absolute right-6 top-6 h-8 w-8 text-gold/40" />
                <blockquote className="text-coal/80">{t.text}</blockquote>
                <figcaption className="mt-6 flex items-center justify-between">
                  <span className="font-semibold text-coal">{t.name}</span>
                  <span className="rounded-full bg-beige px-2.5 py-0.5 text-xs text-coal/60">
                    Sample
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
