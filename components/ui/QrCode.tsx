import type { ComponentType, SVGProps } from "react";
import QRCode from "qrcode";

/**
 * Scannable QR code for a link, with a logo in the middle. Rendered on the server as an SVG.
 * Error correction "H" (30%) lets the centre modules be cleared for the logo and still scan.
 * Dark modules on a cream card with a quiet zone, which is what phone cameras expect.
 */
type IconType = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;

const QUIET = 2; // quiet zone, in modules

export function QrCode({ value, Icon, className = "" }: { value: string; Icon: IconType; className?: string }) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "H" });
  const n = qr.modules.size;
  // Logo hole: an odd number of modules, about 22% of the code's width.
  let hole = Math.round(n * 0.22);
  if (hole % 2 === 0) hole++;
  const h0 = (n - hole) / 2;
  const h1 = h0 + hole;

  let d = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.modules.get(r, c)) continue;
      if (r >= h0 && r < h1 && c >= h0 && c < h1) continue; // cleared for the logo
      d += `M${c + QUIET} ${r + QUIET}h1v1h-1z`;
    }
  }
  const size = n + QUIET * 2;
  const logoPct = ((hole - 1) / size) * 100; // one module of margin around the logo

  return (
    <span className={`relative block overflow-hidden rounded-md bg-cream ${className}`}>
      <svg viewBox={`0 0 ${size} ${size}`} className="block h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <path d={d} fill="var(--color-ink)" />
      </svg>
      <span
        className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[3px] bg-ink text-cream"
        style={{ width: `${logoPct}%`, height: `${logoPct}%` }}
        aria-hidden="true"
      >
        <Icon className="h-[70%] w-[70%]" aria-hidden="true" />
      </span>
    </span>
  );
}
