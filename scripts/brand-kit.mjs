/**
 * Builds the downloadable brand kit served by /brand.
 *
 * Every file is drawn from the sources the website itself uses, so the kit can never drift from the site:
 *   - logo shapes and colours: src/lib/brand.json (its colours are checked against src/app/globals.css)
 *   - app icon: src/app/icon.svg (the favicon tile)
 *   - film grain: public/media/grain.png
 * File names and folders come from src/lib/brand-kit.mjs, which the page links with too.
 *
 * Output (git-ignored), rebuilt before every `next dev` and `next build`:
 *   public/brand/kit/…                     each file on its own
 *   public/brand/clippable-brand-kit.zip   everything in one download
 *
 * When no input has changed since the last run it does nothing (dev restarts stay instant).
 * Usage: node scripts/brand-kit.mjs [--force]
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";
import sharp from "sharp";
import {
  APP_ICONS,
  BACKGROUNDS,
  KIT_ROOT,
  LOCKUPS,
  MARKS,
  PROFILE_PICTURES,
  kitPath,
} from "../src/lib/brand-kit.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/brand/kit");
const ZIP = path.join(ROOT, "public/brand/clippable-brand-kit.zip");
const STAMP = path.join(OUT, ".inputs");

/* ---------------------------------------------------------------- inputs, and skip if unchanged */
const INPUTS = [
  "src/lib/brand.json",
  "src/lib/brand-kit.mjs",
  "src/app/globals.css",
  "src/app/icon.svg",
  "public/media/grain.png",
  "scripts/brand-kit.mjs",
];
const sources = Object.fromEntries(
  await Promise.all(INPUTS.map(async (p) => [p, await readFile(path.join(ROOT, p))])),
);
const hash = createHash("sha256");
for (const p of INPUTS) hash.update(p).update(sources[p]);
const inputsHash = hash.digest("hex");
if (!process.argv.includes("--force")) {
  const [stamp, zipExists] = await Promise.all([
    readFile(STAMP, "utf8").catch(() => ""),
    readFile(ZIP).then(
      () => true,
      () => false,
    ),
  ]);
  if (stamp === inputsHash && zipExists) {
    console.log("brand-kit: up to date");
    process.exit(0);
  }
}
const started = performance.now();

const brand = JSON.parse(sources["src/lib/brand.json"].toString("utf8"));
const css = sources["src/app/globals.css"].toString("utf8");
const iconSvg = sources["src/app/icon.svg"].toString("utf8");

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
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;

const LW = brand.wordmark.width;
const LH = brand.wordmark.height;
const lockupSvg = (markFill, wordFill) =>
  svg(LW, LH, `${mark(markFill)}<path fill="${wordFill}" d="${brand.wordmark.d}"/>`);
const markSvg = (fill) => svg(GW, GH, mark(fill));

/** A square tile with the mark centred at `share` of its width. */
const tileSvg = (size, bg, markFill, share = 0.56) => {
  const s = (size * share) / GW;
  return svg(size, size, `${bg}${mark(markFill, (size - GW * s) / 2, (size - GH * s) / 2, s)}`);
};
const iconGradient = iconSvg.match(/<linearGradient[\s\S]*?<\/linearGradient>/)?.[0];
if (!iconGradient) throw new Error("brand-kit: no gradient found in src/app/icon.svg");
const gradientId = iconGradient.match(/id="([^"]+)"/)[1];
const sizedIcon = (src) => src.replace("<svg ", '<svg width="1000" height="1000" ');

/** The hero sky (.hero-sky in globals.css): the dome ramp plus the two indigo corner glows. */
const skySvg = (w, h) => {
  const offsets = [0, 36, 44, 52, 60, 67, 75, 83, 90, 96, 100];
  const colours = [brand.sky.stops[0], ...brand.sky.stops];
  const ramp = offsets.map((o, i) => `<stop offset="${o}%" stop-color="${colours[i]}"/>`).join("");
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

/* ---------------------------------------------------------------- render (in parallel) */
/** Rasterise an SVG string at `width` px, crisp at any scale. */
const raster = (source, width) => {
  const base = Number(source.match(/width="(\d+)/)[1]);
  return sharp(Buffer.from(source), { density: 72 * (width / base) }).resize({ width });
};
const png = (source, width) =>
  raster(source, width).png({ compressionLevel: 9, effort: 8 }).toBuffer();

/** The site's film grain as a tile, faded to the site's strength. */
const grainTile = await (async (opacity = 0.36) => {
  const { data, info } = await sharp(sources["public/media/grain.png"])
    .ensureAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) data[i] = Math.round(data[i] * opacity);
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
})();
/** Backgrounds are photographic (grain), so high-quality JPEG: a fraction of the PNG size, no visible loss. */
const background = async (w, h) =>
  sharp(await raster(skySvg(w, h), w).png().toBuffer())
    .composite([{ input: grainTile, tile: true, blend: "over" }])
    .flatten({ background: WHITE })
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();

const LOCKUP_INK = { colour: [ELECTRIC, INK], white: [WHITE, WHITE], black: [BLACK, BLACK] };
const MARK_INK = { electric: ELECTRIC, white: WHITE, black: BLACK };
const PROFILE_TILE = {
  gradient: [
    `<defs>${iconGradient}</defs><rect width="1024" height="1024" fill="url(#${gradientId})"/>`,
    WHITE,
  ],
  electric: [`<rect width="1024" height="1024" fill="${ELECTRIC}"/>`, WHITE],
  white: [`<rect width="1024" height="1024" fill="${WHITE}"/>`, ELECTRIC],
  black: [`<rect width="1024" height="1024" fill="${BLACK}"/>`, WHITE],
};
const APP_ICON_SVG = { rounded: iconSvg, store: iconSvg.replace(/\srx="[\d.]+"/, "") };

/** kit path -> contents (string, Buffer, or a promise of one) */
const jobs = [];
const add = (p, data) =>
  jobs.push(Promise.resolve(data).then((d) => [p, Buffer.isBuffer(d) ? d : Buffer.from(d)]));

for (const v of LOCKUPS) {
  const s = lockupSvg(...LOCKUP_INK[v]);
  add(kitPath.lockup(v, "svg"), s);
  add(kitPath.lockup(v, "png"), png(s, 2400));
}
for (const v of MARKS) {
  const s = markSvg(MARK_INK[v]);
  add(kitPath.mark(v, "svg"), s);
  add(kitPath.mark(v, "png"), png(s, 1200));
}
for (const v of PROFILE_PICTURES)
  add(kitPath.profilePicture(v), png(tileSvg(1024, ...PROFILE_TILE[v]), 1024));
add(kitPath.appIconSvg(), iconSvg);
for (const v of APP_ICONS) add(kitPath.appIcon(v), png(sizedIcon(APP_ICON_SVG[v]), 1024));
for (const [ratio, [w, h]] of Object.entries(BACKGROUNDS))
  add(kitPath.background(ratio), background(w, h));

/* Colours: CSS variables, JSON, and Adobe Swatch Exchange for design tools. */
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
add(
  kitPath.colours("css"),
  `/* Clippable colours, from clippable.net */\n:root {\n` +
    brand.colours.map((c) => `  --clippable-${slug(c.name)}: ${c.hex}; /* ${c.use} */`).join("\n") +
    "\n}\n",
);
add(
  kitPath.colours("json"),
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
add(kitPath.colours("ase"), ase(brand.colours));

const sizes = Object.entries(BACKGROUNDS)
  .map(([r, [w, h]]) => `${r.replace("x", ":")} (${w} x ${h})`)
  .join(", ");
add(
  kitPath.readme(),
  [
    "Clippable brand kit",
    "===================",
    "",
    "01-logo/lockup        The mark and the word Clippable. Use it wherever the brand is introduced.",
    "                      colour: white and light backgrounds. white: dark backgrounds, photos, video.",
    "                      black: one-colour print.",
    "01-logo/mark          The mark on its own, for small spaces. Minimum 16 px on screen.",
    "02-profile-pictures   Square avatars for the team's social accounts. Platforms crop them to a circle.",
    "03-app-icon           rounded: ready to use. store: full-bleed for the App Store and Play Store.",
    "04-colours            .ase for Adobe and Figma plugins, .css and .json for code.",
    `05-backgrounds        The sky from the clippable.net hero, with its film grain: ${sizes}.`,
    "",
    "Type: Geist and Geist Mono, free on Google Fonts (fonts.google.com/specimen/Geist).",
    "",
    "Never redraw, recolour, stretch, rotate, outline or add effects to the logo.",
    "Keep clear space equal to the height of the mark on every side.",
    "",
    "The latest kit is always at clippable.net/brand.",
    "",
  ].join("\n"),
);

const files = new Map(await Promise.all(jobs));

/* ---------------------------------------------------------------- write */
await rm(OUT, { recursive: true, force: true });
await Promise.all(
  [...files].map(async ([p, data]) => {
    const full = path.join(OUT, p);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, data);
  }),
);
const tree = {};
const STORED = /\.(png|jpg)$/; // already compressed: store, don't deflate again
for (const [p, data] of [...files].sort(([a], [b]) => a.localeCompare(b)))
  tree[`${KIT_ROOT}/${p}`] = [new Uint8Array(data), { level: STORED.test(p) ? 0 : 9 }];
const zip = zipSync(tree, { mtime: new Date("2026-01-01T00:00:00Z") });
await writeFile(ZIP, zip);
await writeFile(STAMP, inputsHash);
console.log(
  `brand-kit: ${files.size} files, ZIP ${(zip.length / 1e6).toFixed(1)} MB, in ${Math.round(performance.now() - started)} ms`,
);

/* ---------------------------------------------------------------- helpers */
function rgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Adobe Swatch Exchange (.ase) v1: one global RGB swatch per colour. */
function ase(colours) {
  const blocks = colours.map((c) => {
    const name = `Clippable ${c.name}\0`;
    const body = Buffer.alloc(2 + name.length * 2 + 4 + 12 + 2);
    let o = body.writeUInt16BE(name.length, 0);
    for (const ch of name) o = body.writeUInt16BE(ch.charCodeAt(0), o);
    o += body.write("RGB ", o, "ascii");
    for (const v of rgb(c.hex)) o = body.writeFloatBE(v / 255, o);
    body.writeUInt16BE(0, o); // global colour
    const head = Buffer.alloc(6);
    head.writeUInt16BE(0x0001, 0); // colour entry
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
