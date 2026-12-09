/**
 * Typed access to the brand source of truth (src/lib/brand.json) for components.
 * The same JSON feeds scripts/brand-kit.mjs, so the page and the downloads always agree.
 */
import data from "./brand.json";

export type ColourGroup = "core" | "blues" | "neutrals" | "status";
export type ColourName =
  | "Electric"
  | "Royal"
  | "White"
  | "Ink"
  | "Blue"
  | "Sky"
  | "Midnight"
  | "Black"
  | "Subtle"
  | "Border"
  | "Muted"
  | "Faint"
  | "Live"
  | "Success";

export type BrandColour = {
  group: ColourGroup;
  name: ColourName;
  hex: string;
  token: string | null;
  use: string;
};

export const brand = {
  glyph: data.glyph,
  glyphViewBox: data.glyphViewBox,
  wordmark: data.wordmark,
  colours: data.colours as BrandColour[],
  sky: data.sky,
};

/** Where the glyph's path starts inside its own coordinate space. */
export const [GLYPH_X, GLYPH_Y, GLYPH_W, GLYPH_H] = data.glyphViewBox.split(" ").map(Number);

const byName = new Map(brand.colours.map((c) => [c.name, c.hex]));
/** The hex code for a named brand colour. Inline SVG artwork needs real values, not CSS tokens. */
export const hex = (name: ColourName) => byName.get(name)!;

export const coloursIn = (group: ColourGroup) => brand.colours.filter((c) => c.group === group);

/** "32 79 206", the space-separated RGB that design tools accept. */
export function rgb(value: string) {
  const n = parseInt(value.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}
