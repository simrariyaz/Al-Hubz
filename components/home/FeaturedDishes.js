import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";
import MenuCard from "../MenuCard";
import { menuItems } from "@/lib/menuData";

export default function FeaturedDishes() {
  const featured = menuItems.filter((i) => i.featured && i.availability).slice(0, 6);

  return (
    <section id="featured" className="section-pad scroll-mt-20">
      <Reveal>
        <SectionHeading
          eyebrow="Chef's Selection"
          title="Featured Dishes"
          subtitle="Our most loved plates, cooked fresh and served hot."
        />
      </Reveal>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((item, i) => (
          <Reveal key={item.item_id} delay={i * 0.08}>
            <MenuCard item={item} />
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-12 text-center">
        <Link href="/menu" className="btn-dark">
          View Full Menu <ArrowRight className="h-4 w-4" />
        </Link>
      </Reveal>
    </section>
  );
}
