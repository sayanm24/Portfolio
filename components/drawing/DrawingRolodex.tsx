"use client";

import { useEffect, useRef, useState } from "react";
import type { Drawing } from "@/data/drawings";

const CARMINE = "#960018";

interface Props {
  drawings: Drawing[];
  lightbox: number | null;
  setLightbox: (i: number | null) => void;
  onReplay: () => void;
  onClose: () => void;
}

/**
 * Rolodex of drawings: cards hinge on an axis pointing at the viewer and fan out
 * like petals. The mouse tilts the wheel; drag, scroll or arrow keys spin it.
 */
export function DrawingRolodex({ drawings, lightbox, setLightbox, onReplay, onClose }: Props) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [clock, setClock] = useState("");
  const n = drawings.length;
  const step = 360 / n;

  // Live clock, like the reference.
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const tick = () => setClock(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Motion loop: everything is written to styles directly, React only hears the active card.
  const spinRef = useRef({ angle: -90, vel: 0, target: null as number | null, dragging: false, moved: 0 });
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = spinRef.current;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const t0 = performance.now();
    let last = t0;
    let raf = 0;
    let lastActive = -1;
    let idle = 0;

    const onMove = (e: PointerEvent) => {
      tilt.tx = (e.clientX / window.innerWidth) * 2 - 1;
      tilt.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const open = reduced ? 1 : Math.min(1, (now - t0) / 1600);
      const e = 1 - Math.pow(1 - open, 4);

      idle += dt;
      if (s.target !== null) {
        const d = s.target - s.angle;
        s.angle += d * Math.min(1, dt * 8);
        if (Math.abs(d) < 0.05) s.target = null;
        s.vel = 0;
      } else if (!s.dragging) {
        s.angle += s.vel * dt;
        s.vel *= Math.pow(0.04, dt);
        if (!reduced && idle > 2.5) s.angle += dt * 5; // slow drift when left alone
      }
      tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 4);
      tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 4);

      const rx = -32 + tilt.y * 18;
      const ry = 38 + tilt.x * 24;
      const spinIn = (1 - e) * -160;
      const wheel = wheelRef.current;
      if (wheel) wheel.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${s.angle + spinIn}deg) scale(${0.35 + 0.65 * e})`;

      // Which card faces the viewer most.
      const m = new DOMMatrix().rotateSelf(rx, 0, 0).rotateSelf(0, ry, 0).rotateSelf(0, 0, s.angle);
      let best = 0;
      let bestZ = -1;
      for (let i = 0; i < n; i++) {
        const th = i * step * e;
        const c = cardRefs.current[i];
        if (c) c.style.transform = `rotateZ(${th}deg) translateX(var(--r0)) rotateX(90deg)`;
        const rad = (th * Math.PI) / 180;
        const p = m.transformPoint(new DOMPoint(-Math.sin(rad), Math.cos(rad), 0, 0));
        const z = Math.abs(p.z);
        if (z > bestZ) { bestZ = z; best = i; }
        if (c) c.style.setProperty("--shade", String(0.55 + 0.45 * z));
      }
      if (best !== lastActive) {
        lastActive = best;
        setActive(best);
      }
    };
    raf = requestAnimationFrame(frame);

    const markActive = () => { idle = 0; };
    window.addEventListener("pointerdown", markActive);
    window.addEventListener("wheel", markActive, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", markActive);
      window.removeEventListener("wheel", markActive);
    };
  }, [n, step]);

  // Wheel, drag and keys spin the rolodex.
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const s = spinRef.current;
    let lastX = 0;
    let lastT = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      s.target = null;
      s.vel += (e.deltaY + e.deltaX) * 0.9;
      s.vel = Math.max(-900, Math.min(900, s.vel));
    };
    const onDown = (e: PointerEvent) => {
      s.dragging = true;
      s.target = null;
      s.moved = 0;
      lastX = e.clientX;
      lastT = performance.now();
    };
    const onMove = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = e.clientX - lastX;
      const now = performance.now();
      s.angle += dx * 0.35;
      s.moved += Math.abs(dx);
      s.vel = (dx * 0.35) / Math.max(0.008, (now - lastT) / 1000);
      lastX = e.clientX;
      lastT = now;
    };
    const onUp = () => { s.dragging = false; };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = spinRef.current;
      if (lightbox !== null) {
        if (e.key === "ArrowRight") setLightbox((lightbox + 1) % n);
        if (e.key === "ArrowLeft") setLightbox((lightbox - 1 + n) % n);
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") s.target = (s.target ?? s.angle) - step;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") s.target = (s.target ?? s.angle) + step;
      if (e.key === "Enter" && document.activeElement === document.body) setLightbox(active);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, n, step, active, setLightbox]);

  const label = "font-sans text-[10px] uppercase tracking-[0.22em] sm:text-[11px]";
  const current = drawings[active];

  return (
    <div
      className="absolute inset-0 select-none overflow-hidden"
      style={{ color: CARMINE, background: "radial-gradient(120% 90% at 50% 50%, #fff3f6 0%, #fbdde5 45%, #f3b9c9 100%)" }}
    >
      {/* Top bar */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-6">
        <p className="font-display text-[clamp(1.4rem,2.6vw,2.2rem)] uppercase leading-none">Sketchbook</p>
        <p className={`${label} hidden text-center leading-relaxed sm:block`}>
          Drawings<span className="opacity-60"> [{String(n).padStart(2, "0")}]</span>
          <br />
          <button type="button" onClick={onReplay} className="underline-offset-4 hover:underline">Replay tree</button>
        </p>
        <div className="flex items-start gap-4">
          <p className={`${label} text-right leading-relaxed`}>
            {clock} IST
            <br />
            Kolkata, India
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sketchbook"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border text-lg transition-colors hover:bg-[#960018] hover:text-[#fde9ee]"
            style={{ borderColor: "rgb(150 0 24 / 0.35)" }}
          >
            ×
          </button>
        </div>
      </div>

      <p className={`${label} absolute left-5 top-1/2 z-20 -translate-y-1/2 sm:left-8`}>Latest work</p>
      <p className={`${label} absolute right-5 top-1/2 z-20 -translate-y-1/2 sm:right-8`}>Vol. 01</p>

      {/* Wheel */}
      <div ref={stageRef} className="absolute inset-0 z-10 cursor-grab touch-none active:cursor-grabbing" style={{ perspective: "1400px" }}>
        <div
          ref={wheelRef}
          className="absolute left-1/2 top-1/2 h-0 w-0"
          style={{ transformStyle: "preserve-3d", ["--r0" as string]: "clamp(18px, 3vmin, 36px)" }}
        >
          {drawings.map((d, i) => (
            <button
              key={d.title + i}
              ref={(el) => { cardRefs.current[i] = el; }}
              type="button"
              aria-label={`Open ${d.title}`}
              onClick={() => { if (spinRef.current.moved < 6) setLightbox(i); }}
              className="absolute left-0 block p-0"
              style={{
                width: "min(36vmin, 340px)",
                height: "min(25vmin, 236px)",
                top: "calc(min(25vmin, 236px) / -2)",
                transformOrigin: "0 50% 0",
                transformStyle: "preserve-3d",
              }}
            >
              <CardFace d={d} index={i} active={i === active} />
              <CardFace d={d} index={i} active={i === active} back />
            </button>
          ))}
        </div>
      </div>

      {/* Caption */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 px-5 pb-5 sm:px-8 sm:pb-6">
        <p className={label}>
          {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          <span className="block font-display text-[clamp(1.1rem,2vw,1.6rem)] normal-case tracking-normal">{current?.title}</span>
        </p>
        <p className={`${label} hidden sm:block`}>[ Drag · Scroll · Click ]</p>
        <p className={`${label} text-right`}>{[current?.medium, current?.year].filter(Boolean).join(" · ") || (current?.src ? "" : "Coming soon")}</p>
      </div>

      {lightbox !== null && (
        <Lightbox d={drawings[lightbox]} index={lightbox} n={n} onClose={() => setLightbox(null)} onNav={(dir) => setLightbox((lightbox + dir + n) % n)} />
      )}
    </div>
  );
}

function Paper({ d, index, big = false }: { d: Drawing; index: number; big?: boolean }) {
  if (d.src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={d.src} alt={d.title} draggable={false} className={`h-full w-full ${big ? "object-contain" : "object-cover"}`} />;
  }
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-1"
      style={{ background: "repeating-linear-gradient(0deg, #fffaf7 0 17px, #f4dfe5 17px 18px)", color: CARMINE }}
    >
      <span className={`font-display leading-none ${big ? "text-[8rem]" : "text-[clamp(2rem,6vmin,4rem)]"}`}>{String(index + 1).padStart(2, "0")}</span>
      <span className="font-sans text-[9px] uppercase tracking-[0.25em] opacity-70">Drawing coming soon</span>
    </div>
  );
}

function CardFace({ d, index, active, back = false }: { d: Drawing; index: number; active: boolean; back?: boolean }) {
  return (
    <span
      className="absolute inset-0 block overflow-hidden bg-[#fffaf7] p-[5px]"
      style={{
        backfaceVisibility: "hidden",
        transform: back ? "rotateY(180deg)" : undefined,
        border: `${active ? 2 : 1}px solid ${active ? CARMINE : "rgb(150 0 24 / 0.55)"}`,
        boxShadow: "0 10px 30px -12px rgb(150 0 24 / 0.45)",
        filter: "brightness(calc(0.55 + 0.45 * var(--shade, 1)))",
      }}
    >
      <span className="block h-full w-full overflow-hidden" style={{ transform: back ? "scaleX(-1)" : undefined }}>
        <Paper d={d} index={index} />
      </span>
    </span>
  );
}

function Lightbox({ d, index, n, onClose, onNav }: { d: Drawing; index: number; n: number; onClose: () => void; onNav: (dir: number) => void }) {
  const btn = "grid h-11 w-11 place-items-center rounded-full border text-lg transition-colors hover:bg-[#960018] hover:text-[#fde9ee]";
  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center p-4 sm:p-10"
      style={{ background: "rgb(253 233 238 / 0.82)", backdropFilter: "blur(10px)", color: CARMINE }}
      onClick={onClose}
      role="group"
      aria-label={`${d.title}, ${index + 1} of ${n}`}
    >
      <figure className="flex max-h-full w-[min(92vw,70rem)] flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
        <div className="relative aspect-[4/3] max-h-[72vh] w-full overflow-hidden border bg-[#fffaf7] p-2 shadow-[0_30px_80px_-30px_rgb(150_0_24/0.6)]" style={{ borderColor: CARMINE }}>
          <Paper d={d} index={index} big />
        </div>
        <figcaption className="flex w-full items-center justify-between gap-4">
          <button type="button" onClick={() => onNav(-1)} aria-label="Previous drawing" className={btn} style={{ borderColor: "rgb(150 0 24 / 0.35)" }}>‹</button>
          <p className="text-center">
            <span className="block font-display text-2xl uppercase leading-none">{d.title}</span>
            <span className="font-sans text-[11px] uppercase tracking-[0.22em] opacity-70">
              {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              {[d.medium, d.year].filter(Boolean).length ? ` · ${[d.medium, d.year].filter(Boolean).join(" · ")}` : ""}
            </span>
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => onNav(1)} aria-label="Next drawing" className={btn} style={{ borderColor: "rgb(150 0 24 / 0.35)" }}>›</button>
            <button type="button" onClick={onClose} aria-label="Close drawing" className={btn} style={{ borderColor: "rgb(150 0 24 / 0.35)" }}>×</button>
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
