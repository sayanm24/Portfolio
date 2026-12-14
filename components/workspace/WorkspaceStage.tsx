"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "@/components/ui/icons";
import { MonitorScreen, screens } from "./MonitorScreens";

const ROTATE_MS = 5500;

/**
 * Stacks the scene layers on one 1600×1000 stage:
 *   background SVG → live HTML monitor → foreground SVG (desk + character)
 * Pauses all animation when off-screen, when the user presses pause, and
 * never auto-rotates for people who prefer reduced motion.
 */
export function WorkspaceStage({ background, foreground }: { background: ReactNode; foreground: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = inView && !userPaused && !reducedMotion;

  // Re-armed on every screen change, so a manual pick always gets a full turn on screen.
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setScreen((s) => (s + 1) % screens.length), ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [running, screen]);

  return (
    <figure className="m-0">
      <div
        ref={stageRef}
        data-paused={!inView || userPaused}
        role="img"
        aria-label="Illustrated animation: a developer, seen from behind, works at a desk in a warm, plant-filled studio. Sunlight comes through the window, birds fly past, coffee steams beside a drawing tablet, and the monitor cycles through code, project interfaces and design work."
        className="scene relative aspect-[4/3] overflow-hidden rounded-[clamp(14px,2vw,28px)] border border-line bg-[#CDB596] shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)] sm:aspect-[16/10]"
      >
        {/* On small screens the stage is 120% wide and centred, cropping the room edges, not the desk. */}
        <div className="absolute inset-y-0 left-[-10%] w-[120%] sm:left-0 sm:w-full">
          {background}
          <div
            aria-hidden="true"
            className="absolute overflow-hidden rounded-[0.3%] [container-type:inline-size]"
            style={{ left: "33.75%", top: "30.8%", width: "33.75%", height: "31.2%" }}
          >
            <MonitorScreen index={screen} />
            {/* glass sheen */}
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.07)_0%,transparent_40%)]" />
          </div>
          {foreground}
        </div>
      </div>

      <figcaption className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          <span className="label mr-3 text-accent-ink">On screen</span>
          {screens[screen].caption}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Choose what the monitor shows" className="flex flex-wrap gap-1.5">
            {screens.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={screen === i}
                onClick={() => setScreen(i)}
                className={`rounded-full border px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  screen === i
                    ? "border-beige bg-beige text-ink"
                    : "border-line-strong text-muted hover:border-beige hover:text-cream"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-pressed={userPaused}
            className="ml-1 inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-beige transition-colors hover:border-accent hover:bg-accent hover:text-cream"
          >
            {userPaused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
            {userPaused ? "Play" : "Pause"}
            <span className="sr-only"> studio animation</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
