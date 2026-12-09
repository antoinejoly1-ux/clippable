/**
 * Builds the downloadable brand kit served by /brand.
 *
 * Every file is drawn from the sources the website itself uses, so the kit can never drift from the site:
 *   - logo shapes and colours: src/lib/brand.json (its colours are checked against src/app/globals.css)
 *   - app icon: src/app/icon.svg (the favicon tile)
 *   - film grain: public/media/grain.png
 *
 * Output (git-ignored, rebuilt before every `next dev` and `next build`):
 *   public/brand/kit/…                     each file on its own, linked from /brand
 *   public/brand/clippable-brand-kit.zip   everything in one download
 *
 * Run by hand: node scripts/brand-kit.mjs
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { zipSync } from "fflate";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/brand/kit");
const ZIP = path.join(ROOT, "public/brand/clippable-brand-kit.zip");
const brand = JSON.parse(await readFile(path.join(ROOT, "src/lib/brand.json"), "utf8"));
const css = await readFile(path.join(ROOT, "src/app/globals.css"), "utf8");
const iconSvg = await readFile(path.join(ROOT, "src/app/icon.svg"), "utf8");

const hex = (name) => brand.colours.find((c) => c.name === name).hex;
const ELECTRIC = hex("Electric");
const INK = hex("Ink");
const WHITE = hex("White");
const BLACK = hex("Black");

/* ---------------------------------------------------------------- guard: colours match the site */
for (const c of brand.colours) {
  if (!c.token) continue;
  const m = css.match(new RegExp(`${c.token}:\\s*(#[0-9a-fA-F]{6})\\b`));
  if (!m) throw new Error(`brand-kit: token ${c.token} (${c.name}) not found in globals.css`);
  if (m[1].toLowerCase() !== c.hex.toLowerCase())
    throw new Error(
      `brand-kit: ${c.name} is ${c.hex} in src/lib/brand.json but ${m[1]} in globals.css (${c.token}). Update brand.json.`,
    );
}

/* ---------------------------------------------------------------- shapes */
const [gx, gy, GW, GH] = brand.glyphViewBox.split(" ").map(Number);
const mark = (fill, x = 0, y = 0, scale = 1) =>
  `<path fill="${fill}" transform="translate(${x} ${y}) scale(${scale}) translate(${-gx} ${-gy})" d="${brand.glyph}"/>`;
const svg = (w, h, body, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${extra}>${body}</svg>\n`;

const LW = brand.wordmark.width;
const LH = brand.wordmark.height;
const lockupSvg = (markFill, wordFill) =>
  svg(LW, LH, `${mark(markFill)}<path fill="${wordFill}" d="${brand.wordmark.d}"/>`);
const markSvg = (fill) => svg(GW, GH, mark(fill));

/** A square tile with the mark centred at `share` of its width. */
const tileSvg = (size, bg, markFill, share = 0.56) => {
  const s = (size * share) / GW;
  const x = (size - GW * s) / 2;
  const y = (size - GH * s) / 2;
  return svg(size, size, `${bg}${mark(markFill, x, y, s)}`);
};
const iconGradient = iconSvg.match(/<linearGradient[\s\S]*?<\/linearGradient>/)?.[0];
if (!iconGradient) throw new Error("brand-kit: no gradient found in src/app/icon.svg");
const gradientId = iconGradient.match(/id="([^"]+)"/)[1];

/** The hero sky (.hero-sky): the dome ramp plus the two indigo corner glows. */
const skySvg = (w, h) => {
  const stops = [0, 36, 44, 52, 60, 67, 75, 83, 90, 96, 100];
  const colours = ["#000000", ...brand.sky.stops];
  const ramp = stops.map((o, i) => `<stop offset="${o}%" stop-color="${colours[i]}"/>`).join("");
  const ellipse = (id, cx, cy, rx, ry, inner) =>
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${rx}" ` +
    `gradientTransform="translate(${cx} ${cy}) scale(1 ${ry / rx}) translate(${-cx} ${-cy})">${inner}</radialGradient>`;
  const glow = `<stop offset="0%" stop-color="${brand.sky.glow}" stop-opacity="0.55"/><stop offset="70%" stop-color="${brand.sky.glow}" stop-opacity="0"/>`;
  return svg(
    w,
    h,
    `<defs>${ellipse("dome", w / 2, -0.1 * h, 1.1 * w, 0.5 * h, ramp)}${ellipse("gl", 0, 0, 0.55 * w, 0.4 * h, glow)}${ellipse("gr", w, 0, 0.55 * w, 0.4 * h, glow)}</defs>` +
      `<rect width="${w}" height="${h}" fill="${WHITE}"/><rect width="${w}" height="${h}" fill="url(#dome)"/>` +
      `<rect width="${w}" height="${h}" fill="url(#gl)"/><rect width="${w}" height="${h}" fill="url(#gr)"/>`,
  );
};

/* ---------------------------------------------------------------- render */
const files = new Map(); // kit path -> Buffer
const add = (p, data) => files.set(p, Buffer.isBuffer(data) ? data : Buffer.from(data));
const png = (source, width) =>
  sharp(Buffer.from(source), { density: 72 * (width / Number(source.match(/width="(\d+)/)[1])) })
    .resize({ width })
    .png({ compressionLevel: 9 })
    .toBuffer();

const grain = await sharp(path.join(ROOT, "public/media/grain.png"))
  .ensureAlpha()
  .toColourspace("srgb")
  .raw()
  .toBuffer({ resolveWithObject: true });
/** The site's film grain, tiled over a picture at the site's strength. */
const withGrain = async (buffer, opacity = 0.36) => {
  const { data, info } = grain;
  const faded = Buffer.from(data);
  for (let i = 3; i < faded.length; i += 4) faded[i] = Math.round(faded[i] * opacity);
  const tile = await sharp(faded, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
  return sharp(buffer)
    .composite([{ input: tile, tile: true, blend: "over" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
};

const LOCKUPS = { colour: [ELECTRIC, INK], white: [WHITE, WHITE], black: [BLACK, BLACK] };
for (const [name, [m, w]] of Object.entries(LOCKUPS)) {
  const s = lockupSvg(m, w);
  add(`logo/lockup/clippable-lockup-${name}.svg`, s);
  add(`logo/lockup/clippable-lockup-${name}.png`, await png(s, 2400));
}
const MARKS = { electric: ELECTRIC, white: WHITE, black: BLACK };
for (const [name, fill] of Object.entries(MARKS)) {
  const s = markSvg(fill);
  add(`logo/mark/clippable-mark-${name}.svg`, s);
  add(`logo/mark/clippable-mark-${name}.png`, await png(s, 1200));
}

/* Profile pictures: square, so every platform can crop them to a circle. */
const AVATARS = {
  gradient: [
    `<defs>${iconGradient}</defs><rect width="1024" height="1024" fill="url(#${gradientId})"/>`,
    WHITE,
  ],
  electric: [`<rect width="1024" height="1024" fill="${ELECTRIC}"/>`, WHITE],
  white: [`<rect width="1024" height="1024" fill="${WHITE}"/>`, ELECTRIC],
  black: [`<rect width="1024" height="1024" fill="${BLACK}"/>`, WHITE],
};
for (const [name, [bg, fill]] of Object.entries(AVATARS)) {
  add(`avatars/clippable-avatar-${name}.png`, await png(tileSvg(1024, bg, fill), 1024));
}

/* App icon: the favicon tile as is, and full-bleed for the App Store and Play Store (they round it). */
const squareIcon = iconSvg.replace(/\srx="[\d.]+"/, "");
add("app-icon/clippable-app-icon.svg", iconSvg);
add(
  "app-icon/clippable-app-icon-rounded-1024.png",
  await png(iconSvg.replace("<svg ", '<svg width="1000" height="1000" '), 1024),
);
add(
  "app-icon/clippable-app-icon-store-1024.png",
  await png(squareIcon.replace("<svg ", '<svg width="1000" height="1000" '), 1024),
);

/* Backgrounds: the hero sky with grain, landscape and portrait. */
for (const [w, h] of [
  [3840, 2160],
  [1080, 1350],
  [1080, 1920],
]) {
  add(`backgrounds/clippable-sky-${w}x${h}.png`, await withGrain(await png(skySvg(w, h), w)));
}

/* Colours: CSS variables, JSON, and Adobe Swatch Exchange for design tools. */
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
add(
  "colours/clippable-colours.css",
  `/* Clippable colours. Source: ${brand.colours.length} swatches from clippable.net */\n:root {\n` +
    brand.colours.map((c) => `  --clippable-${slug(c.name)}: ${c.hex}; /* ${c.use} */`).join("\n") +
    "\n}\n",
);
add(
  "colours/clippable-colours.json",
  JSON.stringify(
    brand.colours.map(({ name, hex: h, group, use }) => ({
      name,
      hex: h,
      rgb: rgb(h),
      group,
      use,
    })),
    null,
    2,
  ) + "\n",
);
add("colours/clippable-colours.ase", ase(brand.colours));

add(
  "README.txt",
  [
    "Clippable brand kit",
    "",
    "logo/lockup     The mark and the word Clippable. Use this wherever the brand is introduced.",
    "                colour: on white and light backgrounds. white: on dark, photos and video. black: one-colour print.",
    "logo/mark       The mark on its own, for small spaces. Minimum 16 px on screen.",
    "avatars         Square profile pictures for social accounts. Platforms crop them to a circle.",
    "app-icon        rounded: ready to use. store: full-bleed square for the App Store and Play Store.",
    "backgrounds     The sky from the clippable.net hero, with its film grain.",
    "colours         CSS, JSON and .ase (Adobe) swatches. Hex codes are also on clippable.net/brand.",
    "",
    "Type: Geist and Geist Mono, free from Google Fonts (fonts.google.com/specimen/Geist).",
    "Never redraw, recolour, stretch, rotate or add effects to the logo. Keep clear space equal to the height of the mark.",
    "",
  ].join("\n"),
);

/* ---------------------------------------------------------------- write */
await rm(OUT, { recursive: true, force: true });
for (const [p, data] of files) {
  const full = path.join(OUT, p);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
}
const tree = {};
for (const [p, data] of files)
  tree[`clippable-brand-kit/${p}`] = [new Uint8Array(data), { level: p.endsWith(".png") ? 0 : 9 }];
await writeFile(ZIP, zipSync(tree, { mtime: new Date("2026-01-01T00:00:00Z") }));
console.log(`brand-kit: ${files.size} files and clippable-brand-kit.zip written to public/brand/`);

/* ---------------------------------------------------------------- helpers */
function rgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Adobe Swatch Exchange (.ase) v1: one global RGB swatch per colour. */
function ase(colours) {
  const blocks = colours.map((c) => {
    const name = `Clippable ${c.name}\0`;
    const nameBuf = Buffer.alloc(name.length * 2);
    for (let i = 0; i < name.length; i++) nameBuf.writeUInt16BE(name.charCodeAt(i), i * 2);
    const body = Buffer.alloc(2 + nameBuf.length + 4 + 12 + 2);
    let o = body.writeUInt16BE(name.length, 0);
    o += nameBuf.copy(body, o);
    o += body.write("RGB ", o, "ascii");
    for (const v of rgb(c.hex)) o = body.writeFloatBE(v / 255, o);
    body.writeUInt16BE(0, o);
    const head = Buffer.alloc(6);
    head.writeUInt16BE(0x0001, 0);
    head.writeUInt32BE(body.length, 2);
    return Buffer.concat([head, body]);
  });
  const header = Buffer.alloc(12);
  header.write("ASEF", 0, "ascii");
  header.writeUInt16BE(1, 4);
  header.writeUInt16BE(0, 6);
  header.writeUInt32BE(blocks.length, 8);
  return Buffer.concat([header, ...blocks]);
}
