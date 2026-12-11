import Link from "next/link";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";
import FoodImage from "../FoodImage";
import { CATEGORIES, CATEGORY_IMAGES } from "@/lib/menuData";

export default function PopularCategories() {
  return (
    <section className="bg-coal">
      <div className="section-pad">
        <Reveal>
          <SectionHeading
            light
            eyebrow="Explore"
            title="Popular Categories"
            subtitle="From royal platters to sweet endings."
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat} delay={i * 0.05}>
              <Link
                href={`/menu?category=${encodeURIComponent(cat)}`}
                className="group relative block h-56 overflow-hidden rounded-3xl"
              >
                <FoodImage
                  src={CATEGORY_IMAGES[cat]}
                  alt={cat}
                  className="h-full w-full transition duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-coal/90 via-coal/30 to-transparent" />
                <span className="absolute inset-x-0 bottom-4 px-3 text-center font-display text-xl font-bold text-cream transition group-hover:text-gold">
                  {cat}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
