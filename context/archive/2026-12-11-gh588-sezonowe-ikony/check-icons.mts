// Makieta historyczna sprzed zmiany replace-simple-icons; uruchomi się na kodzie z commitu 7b1ba72f, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Checks icons-traced.json: figure shape, path data, 100 box, allowed crayons, ids. Warns about parts that are too thin
// for ~15 mm (share of the black silhouette lost by an opening of radius 1.5 units) and about data size.
// Exits non-zero when a check (not a warning) fails. Not part of the product build.
// Usage (from the repo root): node --experimental-strip-types context/changes/gh588-sezonowe-ikony/check-icons.mts
import fs from "node:fs";
import nodePath from "node:path";
import sharp from "sharp";

const dir = import.meta.dirname;
const { ICONS, ICON_CATEGORIES, ICON_CRAYONS, ICON_BOX } = (await import("../../../src/lib/odd-one-out/icons.ts")) as {
  ICONS: readonly { id: string; category: string }[];
  ICON_CATEGORIES: readonly string[];
  ICON_CRAYONS: readonly string[];
  ICON_BOX: number;
};

interface Traced {
  id: string;
  name: string;
  category: string;
  figures: { kind: string; d: string; tone: string; crayon: string; [key: string]: unknown }[];
}
const icons = JSON.parse(fs.readFileSync(nodePath.join(dir, "icons-traced.json"), "utf8")) as Traced[];

// The crayons each icon may use (a guide from the sheets; every crayon must also be one of the card's crayons).
const ALLOWED: Record<string, string[]> = {
  tulipan: ["red", "green"],
  pisanka: ["yellow", "blue"],
  biedronka: ["red", "brown"],
  bocian: ["red", "brown"],
  balwanek: ["blue", "orange", "brown"],
  platek: ["blue"],
  pingwin: ["orange", "gray"],
  iglo: ["gray"],
  czapka: ["red", "gray"],
  rekawiczka: ["blue"],
  szalik: ["green"],
  but: ["brown"],
  kalosze: ["yellow", "blue"],
  kurtka: ["red", "yellow"],
  sukienka: ["purple"],
  skarpetka: ["orange", "gray"],
};
const ORDER = Object.keys(ALLOWED);

const failures: string[] = [];
const fail = (id: string, message: string): void => {
  failures.push(`${id}: ${message}`);
};

// Opening of radius r px on a binary raster (erosion then dilation with a disc).
function opening(bits: Uint8Array, size: number, r: number): Uint8Array {
  const offsets: [number, number][] = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) offsets.push([dx, dy]);
  const eroded = new Uint8Array(bits.length);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let all = bits[y * size + x] === 1;
      for (let i = 0; all && i < offsets.length; i++) {
        const xx = x + offsets[i][0];
        const yy = y + offsets[i][1];
        all = xx >= 0 && yy >= 0 && xx < size && yy < size && bits[yy * size + xx] === 1;
      }
      eroded[y * size + x] = all ? 1 : 0;
    }
  const out = new Uint8Array(bits.length);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (!eroded[y * size + x]) continue;
      for (const [dx, dy] of offsets) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < size && yy < size) out[yy * size + xx] = 1;
      }
    }
  return out;
}

async function thinLoss(icon: Traced): Promise<number> {
  const px = 400;
  const paths = icon.figures.map((f) => `<path d="${f.d}" fill="#000" fill-rule="evenodd"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>${paths}</svg>`;
  const { data } = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer({ resolveWithObject: true });
  const bits = Uint8Array.from(data, (v) => (v < 128 ? 1 : 0));
  const opened = opening(bits, px, Math.round(1.5 * (px / ICON_BOX)));
  let ink = 0;
  let kept = 0;
  for (let k = 0; k < bits.length; k++) {
    ink += bits[k];
    kept += opened[k];
  }
  return ink === 0 ? 0 : ((ink - kept) / ink) * 100;
}

// The catalog before this change (ICONS holds only the old icons until Phase 2), plus the new category.
const existing = new Set(ICONS.map((icon) => icon.id));
const CATEGORIES = [...ICON_CATEGORIES, "ubrania"];
const MIN_PER_CATEGORY = 5; // itemCount 6 of the hardest level needs n-1 icons of the main category
const catalogCount = new Map<string, number>();
for (const icon of ICONS) catalogCount.set(icon.category, (catalogCount.get(icon.category) ?? 0) + 1);
const seen = new Set<string>();
const rows: string[] = [];
const warnings: string[] = [];

if (icons.length !== 16) fail("*", `expected 16 icons, found ${icons.length}`);
icons.forEach((icon, index) => {
  if (ORDER[index] !== icon.id) fail(icon.id, `order: expected ${ORDER[index]} at position ${index}`);
});
const perCategory = new Map<string, number>();

for (const icon of icons) {
  perCategory.set(icon.category, (perCategory.get(icon.category) ?? 0) + 1);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(icon.id)) fail(icon.id, "id is not ASCII lowercase kebab");
  if (seen.has(icon.id)) fail(icon.id, "duplicate id");
  seen.add(icon.id);
  if (existing.has(icon.id)) fail(icon.id, "id clashes with an existing icon");
  if (!CATEGORIES.includes(icon.category)) fail(icon.id, `unknown category ${icon.category}`);
  if (typeof icon.name !== "string" || icon.name.length === 0) fail(icon.id, "missing name");
  const allowed = ALLOWED[icon.id] ?? [];
  let ink = 0;
  let bytes = 0;
  for (const [i, f] of icon.figures.entries()) {
    const where = `figure ${i}`;
    if (f.kind !== "path") fail(icon.id, `${where}: kind ${f.kind}`);
    if (f.tone !== "ink") fail(icon.id, `${where}: tone ${f.tone}`);
    if ("strokeWidth" in f) fail(icon.id, `${where}: strokeWidth is not allowed`);
    if (typeof f.d !== "string" || f.d.length === 0) {
      fail(icon.id, `${where}: empty d`);
      continue;
    }
    bytes += f.d.length;
    if (f.tone === "ink") {
      ink += 1;
      if (!ICON_CRAYONS.includes(f.crayon)) fail(icon.id, `${where}: crayon ${f.crayon} is not a card crayon`);
      else if (!allowed.includes(f.crayon)) fail(icon.id, `${where}: crayon ${f.crayon} not in the allowed list`);
    }
    if (/NaN|Infinity|[<>]/.test(f.d)) fail(icon.id, `${where}: NaN or markup in d`);
    if (/[^MLCZ0-9.\s-]/.test(f.d)) fail(icon.id, `${where}: d has a command other than M, L, C, Z`);
    if (/\d\.\d\d/.test(f.d)) fail(icon.id, `${where}: more than one decimal`);
    const numbers = (f.d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (numbers.length === 0 || numbers.some((n) => !Number.isFinite(n) || n < 0 || n > ICON_BOX)) {
      fail(icon.id, `${where}: coordinates outside 0..${ICON_BOX}`);
    }
  }
  if (ink < 1) fail(icon.id, "no ink figure");
  const loss = await thinLoss(icon);
  const flags: string[] = [];
  if (loss > 3) flags.push("THIN");
  if (bytes > 6000) flags.push("BIG");
  if (bytes > 8000) fail(icon.id, `path data of ${(bytes / 1024).toFixed(1)} KB is over the 8000 B limit`);
  if (flags.length > 0) warnings.push(`${icon.id}: ${flags.join(", ")} (thin loss ${loss.toFixed(1)} %, ${(bytes / 1024).toFixed(1)} KB)`);
  rows.push(
    `${icon.id.padEnd(12)} ${icon.category.padEnd(9)} figures ${String(icon.figures.length).padEnd(2)} ${(bytes / 1024).toFixed(1).padStart(4)} KB  thin loss ${loss.toFixed(1).padStart(5)} %  ${flags.join(" ")}`,
  );
}
for (const category of CATEGORIES) {
  const total = (catalogCount.get(category) ?? 0) + (perCategory.get(category) ?? 0);
  if (total < MIN_PER_CATEGORY) fail(category, `only ${total} icons (catalog + new), need at least ${MIN_PER_CATEGORY}`);
  console.log(`category ${category.padEnd(9)} catalog ${catalogCount.get(category) ?? 0} + new ${perCategory.get(category) ?? 0} = ${total}`);
}
if ((perCategory.get("ubrania") ?? 0) !== 8) fail("ubrania", `expected 8 new icons, found ${perCategory.get("ubrania") ?? 0}`);

console.log(rows.join("\n"));
if (warnings.length > 0) console.log(`\nWARNINGS (${warnings.length}):\n${warnings.join("\n")}`);
if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length}):\n${failures.join("\n")}`);
  process.exit(1);
}
console.log("\nall checks passed");
