"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@/components/ui/icons";

/** Chapters of /videos/studio.mp4 (seconds), matching what the monitor shows in the video. */
const chapters = [
  { id: "eutopia", label: "Eutopia", caption: "EUTOPIA: SkyHaze weather app, live preview", start: 0 },
  { id: "healix", label: "Healix", caption: "HEALIX: heart-rate vitals dashboard", start: 8.2 },
  { id: "portfolio", label: "Portfolio", caption: "Portfolio: this site, being built", start: 16.2 },
  { id: "study", label: "My Study", caption: "My Study: binary search, step by step", start: 24.2 },
];

const chapterAt = (t: number) => {
  let i = 0;
  chapters.forEach((c, k) => t >= c.start && (i = k));
  return i;
};

/**
 * The studio video (rainy-night desk). Plays muted and looped while on screen; pauses when
 * off-screen, when the user presses pause, and never autoplays for reduced-motion visitors.
 * The chapter buttons jump the video to what the monitor is showing.
 */
export function WorkspaceStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [chapter, setChapter] = useState(0);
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

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (running) v.play().catch(() => {});
    else v.pause();
  }, [running]);

  const jump = (i: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = chapters[i].start;
    setChapter(i);
  };

  return (
    <figure className="m-0">
      <div
        ref={stageRef}
        data-paused={!running}
        role="img"
        aria-label="Animated video: a developer, seen from behind, works at a desk on a rainy night, lit by a desk lamp and a glowing PC. The monitor moves through the EUTOPIA weather app, the HEALIX vitals dashboard, this portfolio and a binary-search study tool."
        className="scene relative aspect-[4/3] overflow-hidden rounded-[clamp(14px,2vw,28px)] border border-line bg-[#14161f] shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)] sm:aspect-video"
      >
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src="/videos/studio.mp4"
          poster="/videos/studio-poster.jpg"
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onTimeUpdate={(e) => {
            const i = chapterAt(e.currentTarget.currentTime);
            setChapter((c) => (c === i ? c : i));
          }}
        />
      </div>

      <figcaption className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          <span className="label mr-3 text-accent-ink">On screen</span>
          {chapters[chapter].caption}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Choose what the monitor shows" className="flex flex-wrap gap-1.5">
            {chapters.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={chapter === i}
                onClick={() => jump(i)}
                className={`rounded-full border px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  chapter === i
                    ? "border-beige bg-beige text-ink"
                    : "border-line-strong text-muted hover:border-beige hover:text-cream"
                }`}
              >
                {c.label}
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
            <span className="sr-only"> studio video</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
