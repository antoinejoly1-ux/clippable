import type { SVGProps } from "react";
import brand from "@/lib/brand.json";

/** Official Clippable glyph (from the brand's logo-glyph.svg). Inherits colour via currentColor. Source: src/lib/brand.json. */
export const GLYPH = brand.glyph;

export function LogoMark({ title, ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg
      viewBox={brand.glyphViewBox}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      <path d={GLYPH} />
    </svg>
  );
}

/** Mark + wordmark lockup. Wordmark is set in Geist until a vector wordmark is supplied. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <LogoMark className="h-[0.78em] w-auto text-[var(--logo-mark,var(--color-electric))] transition-colors duration-300" />
      <span className="font-semibold tracking-[-0.02em]">Clippable</span>
    </span>
  );
}
