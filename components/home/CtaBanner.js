import Link from "next/link";
import Reveal from "../Reveal";

export default function CtaBanner() {
  return (
    <section className="pattern-bg bg-gradient-to-br from-coal via-coal-soft to-coal-light">
      <Reveal className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h2 className="font-display text-4xl font-bold text-cream sm:text-5xl">
          Hungry? Your <span className="text-gold">feast</span> is a few taps away.
        </h2>
        <p className="mt-5 text-lg text-beige">Order online for delivery or pickup.</p>
        <Link href="/menu" className="btn-gold mt-8">
          Order Now
        </Link>
      </Reveal>
    </section>
  );
}
