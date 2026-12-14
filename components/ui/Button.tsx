import type { AnchorHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "outline" | "ghost";

const base =
  "group relative inline-flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full px-6 py-3.5 text-[0.8rem] font-semibold uppercase tracking-[0.16em] transition-[color,background-color,border-color,transform] duration-300 ease-[var(--ease-editorial)] active:scale-[0.97]";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-cream hover:bg-cream hover:text-ink shadow-[0_10px_30px_-12px_rgb(167_53_45/0.7)]",
  outline: "border border-line-strong text-cream hover:border-beige hover:bg-beige hover:text-ink",
  ghost: "text-beige hover:text-cream px-0",
};

export function buttonClass(variant: Variant = "primary", extra = "") {
  return `${base} ${variants[variant]} ${extra}`;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <a className={buttonClass(variant, className)} {...props}>
      {children}
    </a>
  );
}

/** Visible label for content that still needs real information. */
export function PlaceholderTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border border-dashed border-accent-ink/60 px-2 py-0.5 font-sans text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-accent-ink ${className}`}
      title="Placeholder: replace with real information in the /data folder"
    >
      To fill
    </span>
  );
}
