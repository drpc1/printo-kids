// Makieta historyczna sprzed zmiany replace-simple-icons; uruchomi się na kodzie z commitu 7b1ba72f, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Renders the previews of the traced icons (icons-traced.json) for approval: preview-<kategoria>.png (today's icons on
// top, the new ones below, each in colour and in black) and preview-rzedy.png (category rows as on the card at 15 and
// 25 mm, in colour and in black). Black = every ink figure black on white. Not part of the product build.
// Usage (from the repo root): node --experimental-strip-types context/changes/gh588-sezonowe-ikony/render-preview.mts
import fs from "node:fs";
import nodePath from "node:path";
import sharp from "sharp";

const dir = import.meta.dirname;
const { ICONS, ICON_CATEGORIES: CATALOG_CATEGORIES, ICON_CATEGORY_NAMES: CATALOG_NAMES } = (await import("../../../src/lib/odd-one-out/icons.ts")) as {
  ICONS: readonly OldIcon[];
  ICON_CATEGORIES: readonly string[];
  ICON_CATEGORY_NAMES: Record<string, string>;
};

interface OldFigure {
  kind: string;
  tone: "ink" | "paper";
  crayon?: string;
  [key: string]: unknown;
}
interface OldIcon {
  id: string;
  category: string;
  figures: readonly OldFigure[];
}
interface NewIcon {
  id: string;
  name: string;
  category: string;
  figures: { d: string; crayon: string }[];
}

const ICON_CATEGORIES = [...CATALOG_CATEGORIES, "ubrania"];
const ICON_CATEGORY_NAMES: Record<string, string> = { ...CATALOG_NAMES, ubrania: "Ubrania" };

const CSS: Record<string, string> = {
  red: "#d62828",
  green: "#2e9a3c",
  yellow: "#f2b200",
  blue: "#2364b9",
  orange: "#f08000",
  purple: "#7828be",
  brown: "#78411a",
  gray: "#9a9a9a",
};

const traced = JSON.parse(fs.readFileSync(nodePath.join(dir, "icons-traced.json"), "utf8")) as NewIcon[];

/** SVG markup of an old icon (figure data of src/lib/odd-one-out/icons.ts) in the 100 box. */
function oldMarkup(icon: OldIcon, colors: boolean): string {
  return icon.figures
    .map((f) => {
      const fill = f.tone === "paper" ? "#fff" : colors && f.crayon ? CSS[f.crayon] : "#000";
      const n = (key: string): number => f[key] as number;
      switch (f.kind) {
        case "circle":
          return `<circle cx="${n("cx")}" cy="${n("cy")}" r="${n("r")}" fill="${fill}"/>`;
        case "ellipse":
          return `<ellipse cx="${n("cx")}" cy="${n("cy")}" rx="${n("rx")}" ry="${n("ry")}" fill="${fill}"${
            f.rotate === undefined ? "" : ` transform="rotate(${n("rotate")} ${n("cx")} ${n("cy")})"`
          }/>`;
        case "rect":
          return `<rect x="${n("x")}" y="${n("y")}" width="${n("width")}" height="${n("height")}" rx="${f.rx ?? 0}" fill="${fill}"${
            f.rotate === undefined ? "" : ` transform="rotate(${n("rotate")} ${n("x") + n("width") / 2} ${n("y") + n("height") / 2})"`
          }/>`;
        case "polygon":
          return `<polygon points="${(f.points as number[][]).map((p) => p.join(",")).join(" ")}" fill="${fill}"/>`;
        case "path":
          return f.strokeWidth === undefined
            ? `<path d="${f.d as string}" fill="${fill}"/>`
            : `<path d="${f.d as string}" fill="none" stroke="${fill}" stroke-width="${n("strokeWidth")}" stroke-linecap="round" stroke-linejoin="round"/>`;
        default:
          return `<line x1="${n("x1")}" y1="${n("y1")}" x2="${n("x2")}" y2="${n("y2")}" stroke="${fill}" stroke-width="${n("strokeWidth")}" stroke-linecap="round"/>`;
      }
    })
    .join("");
}

function newMarkup(icon: NewIcon, colors: boolean): string {
  return icon.figures
    .map((f) => `<path d="${f.d}" fill="${colors ? CSS[f.crayon] : "#000"}" fill-rule="evenodd"/>`)
    .join("");
}

interface Entry {
  id: string;
  category: string;
  isNew: boolean;
  markup: (colors: boolean) => string;
}
const entries: Entry[] = [
  ...ICONS.map((icon) => ({ id: icon.id, category: icon.category, isNew: false, markup: (c: boolean) => oldMarkup(icon, c) })),
  ...traced.map((icon) => ({ id: icon.id, category: icon.category, isNew: true, markup: (c: boolean) => newMarkup(icon, c) })),
];

/** A nested svg placing an entry at (x, y) with side `size`. */
const place = (entry: Entry, colors: boolean, x: number, y: number, size: number): string =>
  `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">${entry.markup(colors)}</svg>`;

const text = (s: string, x: number, y: number, size = 14, weight = "normal", anchor = "start"): string =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="#222">${s}</text>`;

async function write(name: string, width: number, height: number, body: string): Promise<void> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#fff"/>${body}</svg>`;
  const file = nodePath.join(dir, name);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(file);
  console.log(`${name} ${width}x${height} ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}

// (a) One sheet per category: old icons on top, new below; each cell colour over black.
const CELL = 250;
const BIG = 220;
for (const category of ICON_CATEGORIES) {
  const old = entries.filter((e) => e.category === category && !e.isNew);
  const fresh = entries.filter((e) => e.category === category && e.isNew);
  const columns = Math.max(old.length, fresh.length);
  const rowHeight = 2 * BIG + 60;
  let body = text(ICON_CATEGORY_NAMES[category], 10, 24, 20, "bold");
  [
    ["dziś", old],
    ["nowe", fresh],
  ].forEach(([label, list], row) => {
    const top = 40 + row * (rowHeight + 20);
    body += `<rect x="0" y="${top - 6}" width="${columns * CELL + 20}" height="${rowHeight}" fill="${row === 0 ? "#f1f1f1" : "#e6f0e6"}"/>`;
    body += text(label as string, 10, top + 10, 14, "bold");
    (list as Entry[]).forEach((entry, i) => {
      const x = 10 + i * CELL;
      body += place(entry, true, x, top + 20, BIG);
      body += place(entry, false, x, top + 20 + BIG + 10, BIG);
      body += text(entry.id, x + BIG / 2, top + rowHeight - 20, 14, "normal", "middle");
    });
  });
  await write(`preview-${category}.png`, columns * CELL + 20, 40 + 2 * (rowHeight + 20), body);
}

// (b) Category rows as on the card: 4 icons of the category (new and old mixed) and 1 of another, at 15 and 25 mm.
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = mulberry32(555);
const shuffle = <T,>(list: T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const SMALL = 57; // 15 mm at 96 dpi
const LARGE = 95; // 25 mm
const GAP = 8;
const rowWidth = (size: number): number => 5 * size + 4 * GAP;
const rowsOf = (category: string): number => (category === "ubrania" ? 6 : 4);
const blockWidth = [LARGE, LARGE, SMALL, SMALL].reduce((sum, s) => sum + rowWidth(s) + 30, 0);
let body = text("rzędy kategorii: kolor 25 mm | czerń 25 mm | kolor 15 mm | czerń 15 mm (podkreślony: odstający; w pierwszym rzędzie każdej kategorii odstaje ubranie)", 10, 20, 16, "bold");
let y = 36;
for (const category of ICON_CATEGORIES) {
  body += text(ICON_CATEGORY_NAMES[category], 10, y + 16, 16, "bold");
  y += 24;
  for (let r = 0; r < rowsOf(category); r++) {
    const own = shuffle(entries.filter((e) => e.category === category));
    // Every row holds at least one new icon, so the new ones are what we look at.
    const fresh = own.filter((e) => e.isNew);
    const first = fresh.length > 0 ? fresh[r % fresh.length] : own[0];
    const four = shuffle([first, ...own.filter((e) => e !== first).slice(0, 3)]);
    // Row 0 of every other category has an Ubrania icon as the odd one out (Ubrania as the outlier), Ubrania rows take any other category.
    const outliers = entries.filter((e) => e.category !== category && (category === "ubrania" || r !== 0 || e.category === "ubrania"));
    const other = shuffle(outliers)[0];
    const items = [...four];
    const odd = Math.floor(random() * 5);
    items.splice(odd, 0, other);
    let x = 10;
    for (const [size, colors] of [
      [LARGE, true],
      [LARGE, false],
      [SMALL, true],
      [SMALL, false],
    ] as [number, boolean][]) {
      items.forEach((entry, i) => {
        body += place(entry, colors, x + i * (size + GAP), y + (LARGE - size) / 2, size);
      });
      body += `<rect x="${x + odd * (size + GAP)}" y="${y + (LARGE - size) / 2 + size + 1}" width="${size}" height="2" fill="#999"/>`;
      x += rowWidth(size) + 30;
    }
    y += LARGE + 14;
  }
  y += 10;
}
await write("preview-rzedy.png", blockWidth, y + 10, body);
