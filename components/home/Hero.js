"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import FoodImage from "../FoodImage";
import { HERO_IMAGE } from "@/lib/menuData";

export default function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-coal">
      <FoodImage
        src={HERO_IMAGE}
        alt="Arabian mandi platter"
        className="absolute inset-0 h-full w-full opacity-50"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-coal via-coal/80 to-coal/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-coal via-transparent to-coal/60" />
      <div className="pattern-bg absolute inset-0" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-32 sm:px-8">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-5 text-sm font-semibold uppercase tracking-[0.4em] text-gold"
        >
          Premium Arabian Dining
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="max-w-3xl font-display text-5xl font-bold leading-tight text-cream sm:text-6xl lg:text-7xl"
        >
          A Royal Feast of <span className="text-gold">Arabian Flavour</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-6 max-w-xl text-lg text-beige sm:text-xl"
        >
          Slow-cooked mandi, charcoal-grilled alfaham and fresh shawarma — prepared
          the traditional way and served to your table or your door.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-10 flex flex-wrap gap-4"
        >
          <Link href="/menu" className="btn-gold">
            Order Now <ArrowRight className="h-5 w-5" />
          </Link>
          <Link href="/about" className="btn-outline">
            Our Story
          </Link>
        </motion.div>
      </div>

      <a
        href="#featured"
        aria-label="Scroll down"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-gold"
      >
        <ChevronDown className="h-8 w-8" />
      </a>
    </section>
  );
}
