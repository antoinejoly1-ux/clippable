/**
 * The brand kit's file layout: the one place that names its folders and files.
 * Imported by scripts/brand-kit.mjs (which writes the files) and by /brand (which links to them),
 * so a renamed file can never leave a dead download link.
 *
 * Plain JavaScript so Node can run the build script without a TypeScript step.
 */

/** Public URL of the kit folder; files are written to public/brand/kit. */
export const KIT_BASE = "/brand/kit";
/** Public URL of the full kit download; written to public/brand/clippable-brand-kit.zip. */
export const KIT_ZIP = "/brand/clippable-brand-kit.zip";
/** Root folder inside the ZIP. */
export const KIT_ROOT = "clippable-brand-kit";

/** Logo colourways: colour for light backgrounds, white for dark ones, black for one-colour print. */
export const LOCKUPS = /** @type {const} */ (["colour", "white", "black"]);
export const MARKS = /** @type {const} */ (["electric", "white", "black"]);
export const PROFILE_PICTURES = /** @type {const} */ (["gradient", "electric", "white", "black"]);
/** App icon: rounded is ready to use; store is full-bleed (the App Store and Play Store round it). */
export const APP_ICONS = /** @type {const} */ (["rounded", "store"]);
export const COLOUR_FORMATS = /** @type {const} */ (["ase", "css", "json"]);
/** Sky backgrounds by aspect ratio, with their pixel sizes. */
export const BACKGROUNDS = /** @type {const} */ ({
  "16x9": [3840, 2160],
  "4x5": [1080, 1350],
  "9x16": [1080, 1920],
});

/**
 * Each file's path inside the kit (no leading slash). Prefix with KIT_BASE for its URL,
 * or KIT_ROOT for its place in the ZIP. Folders are numbered in the order the page reads.
 */
export const kitPath = {
  /** @param {(typeof LOCKUPS)[number]} v @param {"svg" | "png"} ext */
  lockup: (v, ext) => `01-logo/lockup/clippable-lockup-${v}.${ext}`,
  /** @param {(typeof MARKS)[number]} v @param {"svg" | "png"} ext */
  mark: (v, ext) => `01-logo/mark/clippable-mark-${v}.${ext}`,
  /** @param {(typeof PROFILE_PICTURES)[number]} v */
  profilePicture: (v) => `02-profile-pictures/clippable-profile-${v}.png`,
  /** @param {(typeof APP_ICONS)[number]} v */
  appIcon: (v) => `03-app-icon/clippable-app-icon-${v}-1024.png`,
  appIconSvg: () => "03-app-icon/clippable-app-icon.svg",
  /** @param {(typeof COLOUR_FORMATS)[number]} ext */
  colours: (ext) => `04-colours/clippable-colours.${ext}`,
  /** @param {keyof typeof BACKGROUNDS} ratio */
  background: (ratio) => `05-backgrounds/clippable-sky-${ratio}.jpg`,
  readme: () => "README.txt",
};

/** @param {string} p A path from kitPath. @returns {string} Its public URL. */
export const kitUrl = (p) => `${KIT_BASE}/${p}`;

/**
 * What each folder holds, listed on /brand. (README.txt, written by the script, adds how to use each.)
 * [folder, contents, formats]
 */
export const KIT_FOLDERS = /** @type {const} */ ([
  ["01-logo/lockup", "Colour, white and black lockups", "SVG, PNG"],
  ["01-logo/mark", "Electric, white and black marks", "SVG, PNG"],
  ["02-profile-pictures", "Four profile pictures, 1024 px", "PNG"],
  ["03-app-icon", "Rounded, store and vector app icons", "PNG, SVG"],
  ["04-colours", "Every colour, for design tools and code", "ASE, CSS, JSON"],
  ["05-backgrounds", "The sky at 16:9, 4:5 and 9:16", "JPG"],
]);
