import type { ReactNode } from "react";

/**
 * Editorial section heading: "— 02 / About" label + giant display title.
 * Each word is wrapped so MotionProvider can slide it up on scroll.
 */
export function SectionHeading({
  index,
  label,
  title,
  id,
  intro,
  align = "left",
  className = "",
}: {
  index: string;
  label: string;
  title: string;
  id?: string;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const words = title.split(" ");
  return (
    <header className={`${align === "center" ? "text-center" : ""} ${className}`}>
      <p className={`label flex items-center gap-3 text-muted ${align === "center" ? "justify-center" : ""}`} data-reveal>
        <span className="h-px w-10 bg-accent" aria-hidden="true" />
        <span className="text-accent-ink">{index}</span>
        <span aria-hidden="true">/</span>
        <span>{label}</span>
      </p>
      <h2
        id={id}
        data-words
        className="mt-5 font-display text-[clamp(2.75rem,8vw,7.5rem)] uppercase leading-[1.02] tracking-[-0.005em] text-beige"
      >
        {words.map((w, i) => (
          // Mask + painted box are padded (and pulled back with negative margins, net layout unchanged)
          // so round glyphs and apostrophes aren't clipped by the tight leading/tracking.
          <span
            key={i}
            className="-mx-[0.08em] -mb-[0.12em] -mt-[0.12em] inline-block overflow-hidden px-[0.08em] pb-[0.18em] pt-[0.12em] align-bottom"
          >
            {/* texture lives on the animated span: background-clip:text doesn't paint through transformed children */}
            <span data-word className="-mx-[0.08em] -my-[0.12em] inline-block px-[0.08em] py-[0.12em] text-paper">
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          </span>
        ))}
      </h2>
      {intro ? (
        <div
          className={`mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg ${align === "center" ? "mx-auto" : ""}`}
          data-reveal
        >
          {intro}
        </div>
      ) : null}
    </header>
  );
}
