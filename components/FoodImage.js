"use client";

import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";

// Shows a food photo. If the image fails to load, shows an elegant fallback
// panel instead of a broken-image icon.
export default function FoodImage({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-coal via-coal-soft to-coal-light text-gold ${className}`}
      >
        <UtensilsCrossed className="mb-2 h-8 w-8 opacity-80" />
        <span className="px-3 text-center font-display text-sm opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
