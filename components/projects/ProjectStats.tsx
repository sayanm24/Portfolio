import type { CSSProperties } from "react";
import { projectStats } from "@/data/projects";
import { PlaceholderTag } from "@/components/ui/Button";

/**
 * Rolling-digit counter. Each digit is a vertical strip 0–9 0–9; it rests on the
 * final digit by default (no JS / reduced motion) and MotionProvider rolls it in
 * from 0 when it scrolls into view.
 */
function Odometer({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span data-odometer className="inline-flex">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {digits.map((d, i) => (
          <span key={i} className="odo-col">
            <span data-odo-strip className="odo-strip" style={{ "--to": 10 + Number(d) } as CSSProperties}>
              {Array.from({ length: 20 }, (_, k) => (
                <span key={k}>{k % 10}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

export function ProjectStats() {
  return (
    <div className="grid border-y border-line sm:grid-cols-3" data-reveal>
      {projectStats.map((s, i) => (
        <div
          key={s.id}
          className={`flex flex-col py-10 sm:py-14 ${
            i === 1 ? "sm:items-center sm:text-center" : i === 2 ? "sm:items-end sm:text-right" : ""
          } ${i > 0 ? "border-t border-line sm:border-t-0" : ""}`}
        >
          <p className="font-display text-[clamp(5rem,13vw,10.5rem)] leading-none text-cream">
            <Odometer value={s.value} />
          </p>
          <p className="mt-5 max-w-[16rem] text-[1.02rem] font-medium leading-snug text-beige">{s.label}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted">
            {s.note}
            {s.placeholder ? <PlaceholderTag /> : null}
          </p>
        </div>
      ))}
    </div>
  );
}
