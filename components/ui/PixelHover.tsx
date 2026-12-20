"use client";

import { useEffect, useRef } from "react";
import { intro, isIntroActive } from "@/lib/intro";

// The landing intro owns the hero while its scroll range is playing (html[data-intro] stays set for the
// whole visit on wide screens, so check the scroll position too).
const introPlaying = () => isIntroActive() && window.scrollY < intro.len - 2;

/**
 * Pixel-art brush for the portrait cut-out. A canvas laid exactly over the sibling <img> holds the
 * user's stitched pixel-art portrait, aligned to the photo (face, glasses, earbud on top of each other)
 * and clipped to the cut-out's outline. Where the cut-out reaches past the square artwork (shoulders at
 * the bottom / left) the artwork is mirrored outward; where the artwork's own red backdrop falls inside
 * the outline (hair edge), it is replaced by stitches coloured from the photo.
 *
 * Only cells under the cursor reveal the art (soft circular brush); they pop in fast and melt back to
 * the photo a moment after the cursor moves on.
 * Pointer tracking runs on window events, so layers stacked over the photo don't block it.
 */
type Art = { src: string; x: number; y: number; size: number };
type Props = {
  src: string; // the cut-out (its alpha is the outline)
  art: Art; // pixel-art image + placement in the cut-out's pixel space
  srcWidth: number; // cut-out's natural width (art placement units)
  className?: string;
  blockPx?: number; // animation cell size
  radiusPx?: number; // brush radius
};

const ALPHA_MIN = 60; // a cell exists where the cut-out's averaged alpha is above this

// Stitch grid of public/images/sayan-pixel.jpg, in the artwork's own pixels (measured: pitch + offset).
const STITCH = { w: 17.5, h: 19.5, ox: 5, oy: 1 };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ch = (c: number) => clamp(Math.round(c), 0, 255);
const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = url;
  });

export function PixelHover({ src, art, srcWidth, className = "", blockPx = 8, radiusPx = 70 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { src: artSrc, x: artX, y: artY, size: artSize } = art;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cut: HTMLImageElement | null = null;
    let pix: HTMLImageElement | null = null;
    let dead = false;

    let cols = 0;
    let rows = 0;
    let solid = new Uint8Array(0); // 1 where a cell exists
    let value = new Float32Array(0); // 0 = photo, 1 = art fully shown
    let xs: number[] = []; // device-pixel cell edges
    let ys: number[] = [];
    const sheet = document.createElement("canvas"); // the aligned, clipped artwork
    let raf = 0;
    let last = 0;
    let pointer: { x: number; y: number } | null = null; // client coords, null when away
    let touching = false;

    function build() {
      if (!canvas || !cut || !pix) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = (canvas.width = Math.round(w * dpr));
      const H = (canvas.height = Math.round(h * dpr));
      sheet.width = W;
      sheet.height = H;
      const g = sheet.getContext("2d", { willReadFrequently: true });
      if (!g) return;

      // 1. Artwork in place, mirrored outward to cover the cut-out beyond the square.
      const k = W / srcWidth;
      const ax = artX * k, ay = artY * k, as = artSize * k;
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = "high";
      for (const [fx, fy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
        g.save();
        g.translate(ax, ay);
        g.scale(fx, fy);
        // fx/fy = -1 → reflected across the art's left / bottom edge
        g.drawImage(pix, 0, fy === 1 ? 0 : -2 * as, as, as);
        g.restore();
      }

      // 2. Where the photo's outline reaches past the drawn figure (mostly the top / back of the hair),
      //    the art only has its red backdrop or an orange rim. Replace those stitches, cell by cell on the
      //    art's own stitch grid, with stitches coloured from the photo, so the brush is pixel art all over.
      const edge = document.createElement("canvas");
      edge.width = W;
      edge.height = H;
      const e = edge.getContext("2d", { willReadFrequently: true });
      if (!e) return;
      e.filter = `blur(${Math.round(22 * k)}px)`;
      e.drawImage(cut, 0, 0, W, H);
      const near = e.getImageData(0, 0, W, H).data;
      const d = g.getImageData(0, 0, W, H).data;

      const unit = artSize / pix.naturalWidth; // art px → cut-out px
      const pw = STITCH.w * unit, ph = STITCH.h * unit;
      const sx0 = artX + STITCH.ox * unit, sy0 = artY + STITCH.oy * unit;
      const startX = sx0 - Math.ceil(sx0 / pw) * pw;
      const startY = sy0 - Math.ceil(sy0 / ph) * ph;
      const srcH = (srcWidth * H) / W;
      const nc = Math.ceil((srcWidth - startX) / pw), nr = Math.ceil((srcH - startY) / ph);
      const avg = document.createElement("canvas");
      avg.width = nc;
      avg.height = nr;
      const vctx = avg.getContext("2d", { willReadFrequently: true });
      if (!vctx) return;
      vctx.imageSmoothingQuality = "high";
      vctx.drawImage(cut, -startX / pw, -startY / ph, srcWidth / pw, srcH / ph);
      const photo = vctx.getImageData(0, 0, nc, nr).data;

      for (let cy = 0; cy < nr; cy++) {
        for (let cx = 0; cx < nc; cx++) {
          const ux = startX + (cx + 0.5) * pw, uy = startY + (cy + 0.5) * ph; // centre, cut-out px
          const x0 = Math.round((startX + cx * pw) * k), y0 = Math.round((startY + cy * ph) * k);
          const x1 = Math.round((startX + (cx + 1) * pw) * k), y1 = Math.round((startY + (cy + 1) * ph) * k);
          const mx = clamp(Math.round(ux * k), 0, W - 1), my = clamp(Math.round(uy * k), 0, H - 1);
          const c = (my * W + mx) * 4;
          // hair only (never forehead / temple / ear skin), in cut-out px
          const hairZone = uy < 95 || (ux < 300 && uy < 175) || (ux < 212 && uy < 330);
          if (!hairZone && near[c + 3] > 250) continue; // deep inside the figure: the art is right
          const pi = (cy * nc + cx) * 4;
          if (photo[pi + 3] < 40) continue; // outside the photo's outline anyway
          // average art colour over the inner part of the stitch
          let r = 0, gg = 0, b = 0, n = 0;
          for (let y = y0 + 2; y < y1 - 2; y += 2) {
            for (let x = x0 + 2; x < x1 - 2; x += 2) {
              if (x < 0 || y < 0 || x >= W || y >= H) continue;
              const q = (y * W + x) * 4;
              r += d[q]; gg += d[q + 1]; b += d[q + 2]; n++;
            }
          }
          if (!n) continue;
          r /= n; gg /= n; b /= n;
          const lum = 0.299 * r + 0.587 * gg + 0.114 * b;
          const backdrop = r > 30 && gg < r * 0.45 && Math.abs(gg - b) < r * 0.2;
          // in the hair, any warm / bright stitch is the art's rim or backdrop, not hair
          const keep = hairZone ? !(backdrop || lum > 70 || r - b > 45) : !(backdrop && near[c + 3] <= 250);
          if (keep) continue;

          // stitch coloured from the photo, styled like the art's stitches
          const pr = photo[pi], pg = photo[pi + 1], pb = photo[pi + 2];
          const col = (m: number, add = 0) => `rgb(${ch(pr * m + add)},${ch(pg * m + add)},${ch(pb * m + add)})`;
          g.clearRect(x0, y0, x1 - x0, y1 - y0);
          g.fillStyle = col(0.55);
          g.fillRect(x0, y0, x1 - x0, y1 - y0);
          const gap = Math.max(1, Math.round((x1 - x0) * 0.08));
          const grad = g.createLinearGradient(0, y0, 0, y1);
          grad.addColorStop(0, col(1.15, 10));
          grad.addColorStop(1, col(0.8));
          g.fillStyle = grad;
          g.fillRect(x0 + gap, y0 + gap, x1 - x0 - gap * 2, y1 - y0 - gap * 2);
        }
      }

      // 3. Clip to the cut-out's outline.
      g.globalCompositeOperation = "destination-in";
      g.drawImage(cut, 0, 0, W, H);
      g.globalCompositeOperation = "source-over";

      // Animation cells.
      cols = Math.max(24, Math.round(w / blockPx));
      rows = Math.max(1, Math.round((cols * h) / w));
      xs = Array.from({ length: cols + 1 }, (_, i) => Math.round((i * W) / cols));
      ys = Array.from({ length: rows + 1 }, (_, i) => Math.round((i * H) / rows));
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      if (!sctx) return;
      sctx.drawImage(cut, 0, 0, cols, rows);
      const a = sctx.getImageData(0, 0, cols, rows).data;
      solid = new Uint8Array(cols * rows);
      value = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) solid[i] = a[i * 4 + 3] > ALPHA_MIN ? 1 : 0;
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

      // Brush position in cell units.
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
      for (let ty = 0; ty < rows; ty++) {
        for (let tx = 0; tx < cols; tx++) {
          const i = ty * cols + tx;
          if (!solid[i]) continue;
          const dist = Math.hypot(tx + 0.5 - bx, ty + 0.5 - by);
          // soft brush edge: full inside 60% of the radius, fading to 0 at the radius
          const target = br ? clamp((br - dist) / (br * 0.4)) : 0;
          const v0 = value[i];
          let v = v0 + (target - v0) * (target > v0 ? inRate : outRate);
          if (Math.abs(v - target) < 0.004) v = target;
          else moving = true;
          value[i] = v;
          if (v <= 0.02) continue;

          const x0 = xs[tx], y0 = ys[ty];
          const s = xs[tx + 1] - x0, t = ys[ty + 1] - y0;
          if (v >= 0.995) {
            ctx.drawImage(sheet, x0, y0, s, t, x0, y0, s, t);
          } else {
            // cells grow from their centre as they arrive
            const q = 0.35 + 0.65 * v;
            ctx.globalAlpha = clamp(v * 1.6);
            const dw = s * q, dh = t * q;
            ctx.drawImage(sheet, x0, y0, s, t, x0 + (s - dw) / 2, y0 + (t - dh) / 2, dw, dh);
            ctx.globalAlpha = 1;
          }
        }
      }
      if (moving) raf = requestAnimationFrame(frame);
    }

    function nearCanvas(clientX: number, clientY: number) {
      if (!canvas) return false;
      const r = canvas.getBoundingClientRect();
      return clientX > r.left - radiusPx && clientX < r.right + radiusPx && clientY > r.top - radiusPx && clientY < r.bottom + radiusPx;
    }

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType === "touch" && !touching) return;
      pointer = nearCanvas(ev.clientX, ev.clientY) ? { x: ev.clientX, y: ev.clientY } : null;
      kick();
    };
    // Touch: the brush follows the finger while it is down.
    const onDown = (ev: PointerEvent) => {
      if (ev.pointerType !== "touch") return;
      touching = true;
      pointer = nearCanvas(ev.clientX, ev.clientY) ? { x: ev.clientX, y: ev.clientY } : null;
      kick();
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerType !== "touch") return;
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

    Promise.all([loadImage(src), loadImage(artSrc)])
      .then(([c, p]) => {
        if (dead) return;
        cut = c;
        pix = p;
        build();
      })
      .catch(() => {});
    const ro = new ResizeObserver(() => build());
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [src, artSrc, artX, artY, artSize, srcWidth, blockPx, radiusPx]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
