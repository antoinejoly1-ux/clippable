import Image from "next/image";
import type { ReactNode } from "react";
import { GLYPH_H, GLYPH_X, GLYPH_Y, brand, hex } from "@/lib/brand";

/* Logo artwork drawn inline from src/lib/brand.json: the same outlines as the downloadable files. */

/** The mark alone. */
export function Mark({ fill, className = "" }: { fill: string; className?: string }) {
  return (
    <svg viewBox={brand.glyphViewBox} aria-hidden="true" focusable="false" className={className}>
      <path fill={fill} d={brand.glyph} />
    </svg>
  );
}

/** The mark and the outlined word Clippable. */
export function Lockup({
  mark,
  word,
  className = "w-[78%]",
}: {
  mark: string;
  word: string;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${brand.wordmark.width} ${brand.wordmark.height}`}
      role="img"
      aria-label="Clippable"
      className={className}
    >
      <path fill={mark} transform={`translate(${-GLYPH_X} ${-GLYPH_Y})`} d={brand.glyph} />
      <path fill={word} d={brand.wordmark.d} />
    </svg>
  );
}

/** The lockup inside its clear space: one mark-height on every side. */
export function ClearSpace() {
  const pad = GLYPH_H;
  const { width: lw, height: lh } = brand.wordmark;
  const w = lw + pad * 2;
  const h = lh + pad * 2;
  const blue = hex("Blue");
  const markers = [
    [pad / 2, pad + lh / 2],
    [w - pad / 2, pad + lh / 2],
    [pad + lw / 2, pad / 2],
    [pad + lw / 2, h - pad / 2],
  ];
  return (
    <figure className="rounded-card border border-border bg-bg-subtle p-4 sm:p-8">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label="The lockup with clear space equal to the height of the mark on every side"
        className="w-full"
      >
        <rect
          width={w}
          height={h}
          fill="none"
          stroke={blue}
          strokeWidth="6"
          strokeDasharray="28 22"
        />
        <rect
          x={pad}
          y={pad}
          width={lw}
          height={lh}
          fill={hex("White")}
          stroke={hex("Border")}
          strokeWidth="6"
        />
        <g transform={`translate(${pad} ${pad})`}>
          <path
            fill={hex("Electric")}
            transform={`translate(${-GLYPH_X} ${-GLYPH_Y})`}
            d={brand.glyph}
          />
          <path fill={hex("Ink")} d={brand.wordmark.d} />
        </g>
        {markers.map(([cx, cy]) => (
          <g
            key={`${cx}-${cy}`}
            transform={`translate(${cx - 76} ${cy - 47}) scale(0.237)`}
            opacity="0.35"
          >
            <path fill={blue} transform={`translate(${-GLYPH_X} ${-GLYPH_Y})`} d={brand.glyph} />
          </g>
        ))}
      </svg>
      <figcaption className="mt-4 text-center text-[13px] text-fg-muted">
        Clear space = the height of the mark
      </figcaption>
    </figure>
  );
}

const ELECTRIC = hex("Electric");
const MISUSE: [visual: ReactNode, caption: string][] = [
  [<Mark key="a" fill={hex("Live")} className="w-[42%]" />, "Don't recolour it"],
  [
    <svg
      key="b"
      viewBox={brand.glyphViewBox}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-[20%] w-[62%]"
    >
      <path fill={ELECTRIC} d={brand.glyph} />
    </svg>,
    "Don't stretch it",
  ],
  [<Mark key="c" fill={ELECTRIC} className="w-[42%] -rotate-[24deg]" />, "Don't rotate it"],
  [
    <Mark key="d" fill={ELECTRIC} className="w-[42%] drop-shadow-[0_10px_12px_rgb(1_8_43/0.45)]" />,
    "Don't add shadows or effects",
  ],
  [
    <svg key="e" viewBox={brand.glyphViewBox} aria-hidden="true" className="w-[42%]">
      <path fill="none" stroke={ELECTRIC} strokeWidth="14" d={brand.glyph} />
    </svg>,
    "Don't outline it",
  ],
  [
    <div key="f" className="relative flex size-full items-center justify-center">
      <Image
        src="/media/hero-n3on3-poster.webp"
        alt=""
        fill
        sizes="240px"
        className="object-cover"
      />
      <Mark fill={ELECTRIC} className="relative w-[42%]" />
    </div>,
    "Don't place it on busy footage",
  ],
];

/** Six ways not to use the logo, each marked with the red "no" dot. */
export function Misuse() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {MISUSE.map(([visual, caption]) => (
        <li
          key={caption}
          className="flex flex-col overflow-hidden rounded-card border border-border"
        >
          <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-bg-subtle">
            {visual}
          </div>
          <p className="flex items-center gap-2 px-3.5 py-3 text-[13px] text-fg-muted">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-live" />
            {caption}
          </p>
        </li>
      ))}
    </ul>
  );
}
