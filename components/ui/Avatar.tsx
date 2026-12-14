import Image from "next/image";
import { site } from "@/data/site";

/**
 * Square head-and-shoulders crop of the portrait cut-out. The source is a tall, transparent PNG
 * with the face right of centre, so `object-cover` (or scaling from the top) chops the face; this
 * sizes and offsets the image so the face sits in the middle of the frame.
 */
export function Avatar({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden bg-ink-4 ${className}`} style={{ width: size, height: size }}>
      <Image
        src={site.portrait.src}
        alt=""
        width={site.portrait.width}
        height={site.portrait.height}
        sizes={`${Math.ceil(size * 1.85)}px`}
        className="absolute max-w-none"
        style={{ width: "185%", height: "auto", left: "-62%", top: "-8%" }}
      />
    </span>
  );
}
