import type { ReactNode } from "react";

const CHIP =
  "inline-flex h-9 items-center rounded-control border border-border bg-bg px-3 text-[13px] font-medium text-fg select-none hover:bg-bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]";

/** A small file link (SVG, PNG…). The page's main call to action stays the <Button>. */
export function Download({ href, name, format }: { href: string; name: string; format: string }) {
  return (
    <a
      href={href}
      download
      aria-label={`Download ${name}, ${format}`}
      className={`${CHIP} transition-[background-color,scale] duration-200 active:scale-[0.97]`}
    >
      {format}
    </a>
  );
}

export function Downloads({
  name,
  files,
}: {
  name: string;
  files: readonly (readonly [format: string, href: string])[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {files.map(([format, href]) => (
        <Download key={format} href={href} name={name} format={format} />
      ))}
    </div>
  );
}

export function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${CHIP} transition-colors`}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

const TONES = {
  light: "bg-bg border border-border",
  dark: "bg-midnight border border-transparent",
  subtle: "bg-bg-subtle border border-border",
} as const;
export type Tone = keyof typeof TONES;

/** A logo shown on the background it is made for, with its caption and files. */
export function Asset({
  label,
  tone,
  files,
  children,
}: {
  label: string;
  tone: Tone;
  files: readonly (readonly [format: string, href: string])[];
  children: ReactNode;
}) {
  return (
    <figure className="flex flex-col gap-3">
      <div
        className={`flex aspect-[16/9] items-center justify-center rounded-card px-6 sm:aspect-[4/3] ${TONES[tone]}`}
      >
        {children}
      </div>
      <figcaption className="text-[13px] leading-snug text-fg-muted">{label}</figcaption>
      <Downloads name={label} files={files} />
    </figure>
  );
}
