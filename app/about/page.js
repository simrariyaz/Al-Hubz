import FoodImage from "@/components/FoodImage";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { ABOUT_IMAGE } from "@/lib/menuData";

export const metadata = { title: "About Us — AL HUBZ" };

export default function AboutPage() {
  return (
    <div className="pt-28">
      <section className="section-pad">
        <Reveal>
          <SectionHeading eyebrow="Our Story" title="About Al Hubz" />
        </Reveal>
        <div className="grid items-center gap-12 md:grid-cols-2">
          <Reveal>
            <FoodImage
              src={ABOUT_IMAGE}
              alt="Al Hubz dining"
              className="h-96 w-full rounded-3xl shadow-card"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="space-y-5 text-lg leading-relaxed text-coal/80">
              <p>
                Al Hubz — <em>“the bread”</em> in Arabic — is built on a simple idea: honest,
                generous food that brings people to the same table.
              </p>
              <p>
                Our kitchen focuses on traditional Arabian cooking: mandi slow-cooked until
                tender, alfaham grilled over charcoal, and shawarma carved fresh to order.
              </p>
              <p>
                Whether you dine with family or order at home, we want every plate to taste
                like a celebration.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
