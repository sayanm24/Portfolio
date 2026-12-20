"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SakuraPhase, SakuraScene } from "./sakuraScene";
import { DrawingRolodex } from "./DrawingRolodex";
import { drawings } from "@/data/drawings";

const OPEN_EVENT = "drawing:open";
export const openDrawing = () => window.dispatchEvent(new Event(OPEN_EVENT));
/** Fetch three.js + the scene before the click lands. */
export const preloadDrawing = () => void import("./sakuraScene");

const PHASES: { id: SakuraPhase; label: string }[] = [
  { id: "skeleton", label: "Skeleton" },
  { id: "wood", label: "Wood" },
  { id: "blossoms", label: "Blossoms" },
  { id: "petals", label: "Petals" },
];

/**
 * Fullscreen sketchbook: an auto-playing sakura grows (with me drawing under it),
 * the camera dives into a blossom, and the pink/carmine rolodex of drawings opens.
 */
export function DrawingExperience() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SakuraScene | null>(null);
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<"scene" | "gallery">("scene");
  const [phase, setPhase] = useState<SakuraPhase | null>(null);
  const [run, setRun] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const onOpen = () => {
      setStage(reduced() ? "gallery" : "scene");
      setPhase(null);
      setLightbox(null);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // Dialog + page scroll lock.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      const html = document.documentElement;
      const prev = html.style.overflow;
      html.style.overflow = "hidden";
      return () => {
        html.style.overflow = prev;
      };
    }
    if (d.open) d.close();
  }, [open]);

  // The 3D scene lives only while the sakura stage is showing.
  useEffect(() => {
    if (!open || stage !== "scene") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const veil = veilRef.current;
    if (veil) {
      veil.style.transition = "none";
      veil.style.opacity = "0";
    }
    import("./sakuraScene").then(({ createSakuraScene }) => {
      if (cancelled) return;
      try {
        sceneRef.current = createSakuraScene(canvas, {
          lite: window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,
          onPhase: setPhase,
          onZoom: (z) => {
            if (!veil) return;
            const k = Math.min(1, Math.max(0, (z - 0.55) / 0.42));
            veil.style.opacity = String(k * k * (3 - 2 * k));
            veil.style.transform = `scale(${0.4 + z * 0.9})`;
          },
          onDone: () => setStage("gallery"),
        });
      } catch {
        setStage("gallery"); // No WebGL: go straight to the drawings.
      }
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [open, stage, run]);

  // Fade the pink veil away once the rolodex is underneath it.
  useEffect(() => {
    if (stage !== "gallery") return;
    const veil = veilRef.current;
    if (!veil) return;
    const id = requestAnimationFrame(() => {
      veil.style.transition = "opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)";
      veil.style.opacity = "0";
    });
    return () => cancelAnimationFrame(id);
  }, [stage]);

  const close = useCallback(() => {
    setOpen(false);
    setLightbox(null);
  }, []);

  const replay = useCallback(() => {
    if (reduced()) return;
    setLightbox(null);
    setPhase(null);
    setStage("scene");
    setRun((r) => r + 1);
  }, []);

  const phaseIndex = phase ? PHASES.findIndex((p) => p.id === phase) : -1;
  const reached = phase === "zoom" ? PHASES.length : phaseIndex;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Sketchbook"
      onCancel={(e) => {
        e.preventDefault();
        if (lightbox !== null) setLightbox(null);
        else close();
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-hidden bg-[#050304] p-0 text-cream backdrop:bg-black/80"
    >
      {open && stage === "scene" && (
        <div className="absolute inset-0">
          <canvas key={run} ref={canvasRef} className="block h-full w-full" />

          <p className="pointer-events-none absolute inset-x-0 top-6 text-center font-sans text-[11px] uppercase tracking-[0.28em] text-cream/55 sm:top-8">
            Growing a sakura out of code
          </p>

          {/* Build steps, like an editor status bar. */}
          <ol className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4 rounded-full border border-cream/10 bg-black/40 px-4 py-2 font-sans text-[10px] uppercase tracking-[0.2em] backdrop-blur-sm sm:bottom-8 sm:gap-6 sm:text-[11px]">
            {PHASES.map((p, i) => {
              const state = i < reached ? "done" : i === reached ? "now" : "todo";
              return (
                <li key={p.id} className={`flex items-center gap-2 transition-colors duration-500 ${state === "todo" ? "text-cream/30" : "text-cream/90"}`}>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                      state === "todo" ? "bg-cream/25" : i < 2 ? "bg-[#4dff8a] shadow-[0_0_8px_#4dff8a]" : "bg-[#ff8fb6] shadow-[0_0_8px_#ff8fb6]"
                    }`}
                  />
                  {p.label}
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            onClick={() => sceneRef.current?.skip()}
            className="absolute bottom-6 right-5 font-sans text-[11px] uppercase tracking-[0.2em] text-cream/60 transition-colors hover:text-cream sm:bottom-8 sm:right-8"
          >
            Skip ›
          </button>
        </div>
      )}

      {open && stage === "gallery" && (
        <DrawingRolodex drawings={drawings} lightbox={lightbox} setLightbox={setLightbox} onReplay={replay} onClose={close} />
      )}

      {/* Pink veil the camera dives into; it also covers the hand-off to the rolodex. */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{ background: "radial-gradient(circle at 50% 50%, #fff1f5 0%, #f9d3de 38%, #ee9fb6 70%, #960018 130%)" }}
      />

      {stage === "scene" && (
        <button
          type="button"
          onClick={close}
          aria-label="Close sketchbook"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-cream/20 text-lg text-cream/80 transition-colors hover:bg-cream/10 sm:right-6 sm:top-6"
        >
          ×
        </button>
      )}
    </dialog>
  );
}
