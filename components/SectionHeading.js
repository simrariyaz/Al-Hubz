export default function SectionHeading({ eyebrow, title, subtitle, light = false }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      {eyebrow && (
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-gold">
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-display text-4xl font-bold sm:text-5xl ${
          light ? "text-cream" : "text-coal"
        }`}
      >
        {title}
      </h2>
      <div className="mx-auto mt-5 h-0.5 w-20 bg-gradient-to-r from-transparent via-gold to-transparent" />
      {subtitle && (
        <p className={`mt-5 text-lg ${light ? "text-beige" : "text-coal/70"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
