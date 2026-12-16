"use client";

import { useEffect, useRef } from "react";
import { intro, isIntroActive } from "@/lib/intro";
import { armTypeSound, playKey } from "@/lib/typeSound";

// The landing intro owns the hero while its scroll range is playing (html[data-intro] stays set for the
// whole visit on wide screens, so check the scroll position too).
const introPlaying = () => isIntroActive() && window.scrollY < intro.len - 2;

/**
 * Pixel-brush hover for the portrait cut-out. A canvas laid exactly over the sibling <img> holds a
 * pre-built "stitched tile" version of the photo: small square tiles, each a rounded, softly embossed
 * face (lit top, shaded bottom) separated by thin dark grid lines, snapped to device pixels so every
 * tile is crisp. Only the tiles under the cursor appear (a soft circular brush); they pop in fast and
 * melt back to the photo a moment after the cursor moves on, leaving a short trail. New tiles play a
 * typewriter key strike (lib/typeSound).
 *
 * Pointer tracking runs on window events, so layers stacked over the photo don't block it.
 */
type Props = { src: string; className?: string; blockPx?: number; radiusPx?: number };

const ALPHA_MIN = 110; // a tile exists where the photo's averaged alpha is above this
const SUB = 4; // samples per tile side when picking its colour

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ch = (c: number) => clamp(Math.round(c), 0, 255);

export function PixelHover({ src, className = "", blockPx = 8, radiusPx = 70 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    armTypeSound();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = new Image();
    img.src = src;

    let cols = 0;
    let rows = 0;
    let solid = new Uint8Array(0); // 1 where a tile exists
    let value = new Float32Array(0); // 0 = photo, 1 = tile fully shown
    let xs: number[] = []; // device-pixel tile edges
    let ys: number[] = [];
    const sheet = document.createElement("canvas"); // every tile, fully built
    let raf = 0;
    let last = 0;
    let pointer: { x: number; y: number } | null = null; // client coords, null when away
    let touching = false;

    function build() {
      if (!canvas || !img.complete || !img.naturalWidth) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      sheet.width = canvas.width;
      sheet.height = canvas.height;

      cols = Math.max(24, Math.round(w / blockPx));
      rows = Math.max(1, Math.round((cols * h) / w));
      xs = Array.from({ length: cols + 1 }, (_, i) => Math.round((i * canvas.width) / cols));
      ys = Array.from({ length: rows + 1 }, (_, i) => Math.round((i * canvas.height) / rows));

      // Sample SUB×SUB points per tile.
      const small = document.createElement("canvas");
      small.width = cols * SUB;
      small.height = rows * SUB;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      const g = sheet.getContext("2d");
      if (!sctx || !g) return;
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(img, 0, 0, small.width, small.height);
      const data = sctx.getImageData(0, 0, small.width, small.height).data;

      const n = cols * rows;
      solid = new Uint8Array(n);
      value = new Float32Array(n);
      g.clearRect(0, 0, sheet.width, sheet.height);

      for (let ty = 0; ty < rows; ty++) {
        for (let tx = 0; tx < cols; tx++) {
          // Average the opaque samples, then take the real sample closest to that average:
          // keeps colours clean (no muddy blends across the plaid / sunglasses edges).
          let ar = 0, ag = 0, ab = 0, aa = 0, k = 0;
          for (let sy = 0; sy < SUB; sy++) {
            for (let sx = 0; sx < SUB; sx++) {
              const p = ((ty * SUB + sy) * small.width + tx * SUB + sx) * 4;
              aa += data[p + 3];
              if (data[p + 3] > 128) {
                ar += data[p]; ag += data[p + 1]; ab += data[p + 2]; k++;
              }
            }
          }
          if (aa / (SUB * SUB) <= ALPHA_MIN || !k) continue;
          ar /= k; ag /= k; ab /= k;
          let best = Infinity, r = ar, gr = ag, b = ab;
          for (let sy = 0; sy < SUB; sy++) {
            for (let sx = 0; sx < SUB; sx++) {
              const p = ((ty * SUB + sy) * small.width + tx * SUB + sx) * 4;
              if (data[p + 3] <= 128) continue;
              const d = (data[p] - ar) ** 2 + (data[p + 1] - ag) ** 2 + (data[p + 2] - ab) ** 2;
              if (d < best) { best = d; r = data[p]; gr = data[p + 1]; b = data[p + 2]; }
            }
          }
          // Punchier, slightly posterised palette like stitched pixel art.
          const lum = 0.299 * r + 0.587 * gr + 0.114 * b;
          const pop = (c: number) => {
            const sat = lum + (c - lum) * 1.3;
            return clamp(Math.round(((sat - 128) * 1.12 + 128) / 10) * 10, 0, 255);
          };
          r = pop(r); gr = pop(gr); b = pop(b);
          solid[ty * cols + tx] = 1;

          const x0 = xs[tx];
          const y0 = ys[ty];
          const s = xs[tx + 1] - x0;
          const t = ys[ty + 1] - y0;
          const col = (m: number, add = 0) => `rgb(${ch(r * m + add)},${ch(gr * m + add)},${ch(b * m + add)})`;
          const gap = Math.max(1, Math.round(Math.min(s, t) * 0.09));

          // thin grid line between tiles
          g.fillStyle = col(0.38);
          g.fillRect(x0, y0, s, t);
          // embossed, slightly rounded face
          const fx = x0 + gap, fy = y0 + gap, fw = s - gap, fh = t - gap;
          const grad = g.createLinearGradient(0, fy, 0, fy + fh);
          grad.addColorStop(0, col(1.2, 10));
          grad.addColorStop(0.45, col(1));
          grad.addColorStop(1, col(0.74));
          g.fillStyle = grad;
          g.beginPath();
          if (g.roundRect) g.roundRect(fx, fy, fw, fh, Math.max(1, fw * 0.22));
          else g.rect(fx, fy, fw, fh);
          g.fill();
          // tiny specular glint on the top-left
          if (fw >= 6) {
            g.fillStyle = "rgba(255,255,255,0.14)";
            g.fillRect(fx + Math.round(fw * 0.2), fy + Math.max(1, Math.round(fh * 0.12)), Math.max(1, Math.round(fw * 0.35)), Math.max(1, Math.round(fh * 0.12)));
          }
        }
      }
      kick();
    }

    function kick() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function frame(now: number) {
      raf = 0;
      if (!canvas || !ctx || !cols) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Brush position in tile units.
      let bx = -1e9, by = -1e9, br = 0;
      if (pointer && !introPlaying()) {
        const r = canvas.getBoundingClientRect();
        bx = ((pointer.x - r.left) / r.width) * cols;
        by = ((pointer.y - r.top) / r.height) * rows;
        br = (radiusPx / r.width) * cols;
      }
      const inRate = reduce ? 1 : 1 - Math.exp(-dt * 22); // fast pop in
      const outRate = reduce ? 1 : 1 - Math.exp(-dt * 3.2); // slow melt back = short trail

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let moving = false;
      let arrived = 0;
      for (let ty = 0; ty < rows; ty++) {
        for (let tx = 0; tx < cols; tx++) {
          const i = ty * cols + tx;
          if (!solid[i]) continue;
          const d = Math.hypot(tx + 0.5 - bx, ty + 0.5 - by);
          // soft brush edge: full inside 60% of the radius, fading to 0 at the radius
          const target = br ? clamp((br - d) / (br * 0.4)) : 0;
          const v0 = value[i];
          let v = v0 + (target - v0) * (target > v0 ? inRate : outRate);
          if (Math.abs(v - target) < 0.004) v = target;
          else moving = true;
          if (v0 < 0.5 && v >= 0.5) arrived++;
          value[i] = v;
          if (v <= 0.02) continue;

          const x0 = xs[tx], y0 = ys[ty];
          const s = xs[tx + 1] - x0, t = ys[ty + 1] - y0;
          if (v >= 0.995) {
            ctx.drawImage(sheet, x0, y0, s, t, x0, y0, s, t);
          } else {
            // tiles grow from their centre as they arrive
            const k = 0.35 + 0.65 * v;
            ctx.globalAlpha = clamp(v * 1.6);
            const dw = s * k, dh = t * k;
            ctx.drawImage(sheet, x0, y0, s, t, x0 + (s - dw) / 2, y0 + (t - dh) / 2, dw, dh);
            ctx.globalAlpha = 1;
          }
        }
      }
      if (arrived) playKey(0.18 + Math.min(0.22, arrived * 0.012));
      if (moving) raf = requestAnimationFrame(frame);
    }

    function near(clientX: number, clientY: number) {
      if (!canvas) return false;
      const r = canvas.getBoundingClientRect();
      return clientX > r.left - radiusPx && clientX < r.right + radiusPx && clientY > r.top - radiusPx && clientY < r.bottom + radiusPx;
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !touching) return;
      pointer = near(e.clientX, e.clientY) ? { x: e.clientX, y: e.clientY } : null;
      kick();
    };
    // Touch: the brush follows the finger while it is down.
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      touching = true;
      pointer = near(e.clientX, e.clientY) ? { x: e.clientX, y: e.clientY } : null;
      kick();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      touching = false;
      pointer = null;
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };
    const onScroll = () => {
      if (pointer) kick();
    };

    img.onload = build;
    if (img.complete) build();
    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [src, blockPx, radiusPx]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
