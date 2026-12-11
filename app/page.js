import Hero from "@/components/home/Hero";
import FeaturedDishes from "@/components/home/FeaturedDishes";
import PopularCategories from "@/components/home/PopularCategories";
import WhyChoose from "@/components/home/WhyChoose";
import Testimonials from "@/components/home/Testimonials";
import CtaBanner from "@/components/home/CtaBanner";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedDishes />
      <PopularCategories />
      <WhyChoose />
      <Testimonials />
      <CtaBanner />
    </>
  );
}
