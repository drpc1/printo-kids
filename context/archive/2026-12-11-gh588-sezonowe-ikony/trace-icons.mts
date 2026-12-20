// Traces the 16 seasonal icons (8 sezonowe + 8 ubrania) from sheets/*.jpg into vector layers (icons-traced.json) for the "Który nie pasuje" card.
// Each sheet is a 4 x 2 grid. Pixels are classified into a fill crayon of the icon's allowed list or the dark outline; the outline is
// absorbed by the fills on the outside and becomes a white gap inside (or ink for white bodies, see Spec). Layers are traced with potrace
// and rescaled into the 100 x 100 icon box; holes are holes of the colour mask (fill-rule evenodd). Not part of the product build.
// Needs potrace installed outside the repo: C:/Users/agapp/tmp-trace (npm i potrace).
// Usage (from the repo root): node --experimental-strip-types context/changes/gh588-sezonowe-ikony/trace-icons.mts [id ...]
import fs from "node:fs";
import nodePath from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";

const requireFrom = createRequire("C:/Users/agapp/tmp-trace/");
const potrace = requireFrom("potrace") as {
  trace: (file: string, options: Record<string, unknown>, done: (error: Error | null, svg: string) => void) => void;
};

const dir = import.meta.dirname;
const SHEETS = nodePath.join(dir, "sheets");
const TMP = "C:/Users/agapp/tmp-trace/out";
fs.mkdirSync(TMP, { recursive: true });

type Crayon = "red" | "green" | "yellow" | "blue" | "orange" | "purple" | "brown" | "gray";
type Category = "zwierzeta" | "jedzenie" | "przyroda" | "kosmos" | "budowle" | "ubrania";

const PALETTE: Record<Crayon, [number, number, number]> = {
  red: [216, 36, 36],
  green: [40, 150, 60],
  yellow: [255, 185, 0],
  blue: [35, 100, 185],
  orange: [255, 120, 0],
  purple: [120, 40, 190],
  brown: [120, 65, 25],
  gray: [110, 120, 135],
};
const COLORS = Object.keys(PALETTE) as Crayon[];

const S = 400; // working size of every icon in pixels

/** A label grid: 0 is empty (white), 1.. index COLORS + 1. */
class Grid {
  readonly lab: Uint8Array;
  readonly w: number;
  readonly h: number;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.lab = new Uint8Array(w * h);
  }
  id(color: Crayon): number {
    return COLORS.indexOf(color) + 1; // the outline label of trace specs is 9 (LINE), set directly
  }
  mask(...colors: Crayon[]): Uint8Array {
    const ids = colors.map((c) => this.id(c));
    return this.lab.map((v) => (ids.includes(v) ? 1 : 0));
  }
  any(): Uint8Array {
    return this.lab.map((v) => (v > 0 ? 1 : 0));
  }
  /** Paints a colour where the mask is set; `only` limits it to pixels currently empty. */
  paint(m: Uint8Array, color: Crayon, only: "empty" | "any" = "any"): void {
    const id = this.id(color);
    for (let k = 0; k < m.length; k++) {
      if (m[k] && (only === "any" || this.lab[k] === 0)) this.lab[k] = id;
    }
  }
  erase(m: Uint8Array): void {
    for (let k = 0; k < m.length; k++) if (m[k]) this.lab[k] = 0;
  }
  box(x0: number, y0: number, x1: number, y1: number): Uint8Array {
    const m = new Uint8Array(this.w * this.h);
    for (let y = Math.max(0, y0); y < Math.min(this.h, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(this.w, x1); x++) m[y * this.w + x] = 1;
    return m;
  }
  and(a: Uint8Array, b: Uint8Array): Uint8Array {
    return a.map((v, k) => (v && b[k] ? 1 : 0));
  }
  or(a: Uint8Array, b: Uint8Array): Uint8Array {
    return a.map((v, k) => (v || b[k] ? 1 : 0));
  }
  minus(a: Uint8Array, b: Uint8Array): Uint8Array {
    return a.map((v, k) => (v && !b[k] ? 1 : 0));
  }
  /** Disc offsets of radius r. */
  private disc(r: number): [number, number][] {
    const out: [number, number][] = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 0.5) out.push([dx, dy]);
    return out;
  }
  dilate(m: Uint8Array, r: number): Uint8Array {
    const out = new Uint8Array(m.length);
    const offsets = this.disc(r);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (!m[y * this.w + x]) continue;
        for (const [dx, dy] of offsets) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < this.w && yy < this.h) out[yy * this.w + xx] = 1;
        }
      }
    return out;
  }
  erode(m: Uint8Array, r: number): Uint8Array {
    const inv = m.map((v) => (v ? 0 : 1));
    return this.minus(m, this.dilate(inv, r));
  }
  open(m: Uint8Array, r: number): Uint8Array {
    return this.dilate(this.erode(m, r), r);
  }
  close(m: Uint8Array, r: number): Uint8Array {
    return this.erode(this.dilate(m, r), r);
  }
  /** Fills the empty pockets of a mask that do not touch the border. */
  fillHoles(m: Uint8Array): Uint8Array {
    const reach = new Uint8Array(m.length);
    const stack: number[] = [];
    const push = (x: number, y: number): void => {
      const k = y * this.w + x;
      if (!m[k] && !reach[k]) {
        reach[k] = 1;
        stack.push(k);
      }
    };
    for (let x = 0; x < this.w; x++) {
      push(x, 0);
      push(x, this.h - 1);
    }
    for (let y = 0; y < this.h; y++) {
      push(0, y);
      push(this.w - 1, y);
    }
    for (let k = stack.pop(); k !== undefined; k = stack.pop()) {
      const x = k % this.w;
      const y = (k - x) / this.w;
      if (x > 0) push(x - 1, y);
      if (y > 0) push(x, y - 1);
      if (x < this.w - 1) push(x + 1, y);
      if (y < this.h - 1) push(x, y + 1);
    }
    return m.map((v, k) => (v || !reach[k] ? 1 : 0));
  }
  /** Connected components (4-neighbour) of a mask as lists of pixel indexes. */
  components(m: Uint8Array): number[][] {
    const seen = new Uint8Array(m.length);
    const out: number[][] = [];
    for (let s = 0; s < m.length; s++) {
      if (!m[s] || seen[s]) continue;
      const comp: number[] = [];
      const stack = [s];
      seen[s] = 1;
      for (let k = stack.pop(); k !== undefined; k = stack.pop()) {
        comp.push(k);
        const x = k % this.w;
        const y = (k - x) / this.w;
        for (const [nx, ny] of [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1],
        ]) {
          if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
          const nk = ny * this.w + nx;
          if (m[nk] && !seen[nk]) {
            seen[nk] = 1;
            stack.push(nk);
          }
        }
      }
      out.push(comp);
    }
    return out;
  }
  /** Keeps components of at least `min` pixels. */
  despeckle(m: Uint8Array, min: number): Uint8Array {
    const out = new Uint8Array(m.length);
    for (const comp of this.components(m)) if (comp.length >= min) for (const k of comp) out[k] = 1;
    return out;
  }
  largest(m: Uint8Array): Uint8Array {
    const out = new Uint8Array(m.length);
    let best: number[] = [];
    for (const comp of this.components(m)) if (comp.length > best.length) best = comp;
    for (const k of best) out[k] = 1;
    return out;
  }
  /** Removes `color` pixels within r px of any other coloured pixel of the `against` colours: leaves a white gap. */
  cut(color: Crayon, against: Crayon[], r: number): void {
    const near = this.dilate(this.mask(...against), r);
    const own = this.mask(color);
    this.erase(this.and(own, near));
  }
}

type Nearest = (r: number, g: number, b: number) => Crayon | null;

interface Spec {
  id: string;
  name: string;
  category: Category;
  /** Sheet file and cell 0..7 (4 columns x 2 rows, row by row). */
  sheet: string;
  cell: number;
  /** Fill crayons the pixels may be classified as (the dark outline is a separate label, see below). */
  allowed: Crayon[];
  /** Pixels darker than this luminance are the outline (default 85). */
  lineMax?: number;
  /** Dark pixels are this crayon instead of an outline (black parts: ladybug, penguin, stork). */
  darkAs?: Crayon;
  /** Cream / off-white parts (pompon, sock patches) are this crayon (the sheet draws them white). */
  creamAs?: Crayon;
  /** Everything that is not white is this crayon (snowflake). */
  solid?: Crayon;
  /** White regions enclosed by the outline are filled with this crayon (igloo). */
  fillInterior?: Crayon;
  /** The outline itself is ink of this crayon, grown by `ringGrow` px (white bodies: snowman, stork body). */
  lineAs?: Crayon;
  ringGrow?: number;
  /** White gap kept between the ring and other colours, px. */
  ringGap?: number;
  /** Extra white gap around inner outline lines, px (the line itself is about 5 px). */
  gap?: number;
  /** Pixel clean-up of the label grid after the outline is resolved (px at the 400 working size). */
  edit?: (g: Grid) => void;
  minArea?: number;
  tol?: number;
  blur?: number;
  turd?: number;
}

const LINE = 9;

function nearestIn(allowed: Crayon[]): Nearest {
  return (r, g, b) => {
    let best: Crayon | null = null;
    let bestDistance = ((255 - r) ** 2 + (255 - g) ** 2 + (255 - b) ** 2) * 0.8; // slightly generous white
    for (const c of allowed) {
      const [pr, pg, pb] = PALETTE[c];
      const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
      if (d < bestDistance) {
        bestDistance = d;
        best = c;
      }
    }
    return best;
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Tuning table. Coordinates are px of the 400 x 400 working square of the icon (the cell, cropped to its content).
// ---------------------------------------------------------------------------------------------------------------------
const SPECS: Spec[] = [
  // Sezonowe
  { id: "tulipan", name: "tulipan", category: "przyroda", sheet: "sezonowe.jpg", cell: 0, allowed: ["red", "green"] },
  { id: "pisanka", name: "pisanka", category: "jedzenie", sheet: "sezonowe.jpg", cell: 1, allowed: ["yellow", "blue"], gap: 2 },
  {
    id: "biedronka",
    name: "biedronka",
    category: "zwierzeta",
    sheet: "sezonowe.jpg",
    cell: 2,
    allowed: ["red"],
    darkAs: "brown",
    lineMax: 110,
    edit: (g) => {
      g.paint(g.dilate(g.mask("brown"), 2), "brown", "empty");
      g.cut("red", ["brown"], 4);
    },
  },
  {
    id: "bocian",
    name: "bocian",
    category: "zwierzeta",
    sheet: "sezonowe.jpg",
    cell: 3,
    allowed: ["red"],
    darkAs: "brown",
    lineMax: 110,
    edit: (g) => {
      g.paint(g.dilate(g.mask("brown"), 3), "brown", "empty");
      g.paint(g.dilate(g.mask("red"), 5), "red", "empty");
    },
  },
  {
    id: "balwanek",
    name: "bałwanek",
    category: "przyroda",
    sheet: "sezonowe.jpg",
    cell: 4,
    allowed: ["blue", "orange"],
    lineAs: "brown",
    ringGrow: 3,
    ringGap: 4,
  },
  { id: "platek", name: "płatek śniegu", category: "przyroda", sheet: "sezonowe.jpg", cell: 5, allowed: ["blue"], solid: "blue" },
  {
    id: "pingwin",
    name: "pingwin",
    category: "zwierzeta",
    sheet: "sezonowe.jpg",
    cell: 6,
    allowed: ["orange"],
    darkAs: "gray",
    lineMax: 110,
  },
  {
    id: "iglo",
    name: "iglo",
    category: "budowle",
    sheet: "sezonowe.jpg",
    cell: 7,
    allowed: [],
    fillInterior: "gray",
    gap: 1,
    tol: 1.6,
    blur: 2,
    turd: 60,
  },
  // Ubrania
  { id: "czapka", name: "czapka", category: "ubrania", sheet: "ubrania.jpg", cell: 0, allowed: ["red"], creamAs: "gray", gap: 1 },
  { id: "rekawiczka", name: "rękawiczka", category: "ubrania", sheet: "ubrania.jpg", cell: 1, allowed: ["blue"], gap: 1 },
  { id: "szalik", name: "szalik", category: "ubrania", sheet: "ubrania.jpg", cell: 2, allowed: ["green"], gap: 1 },
  { id: "but", name: "but", category: "ubrania", sheet: "ubrania.jpg", cell: 3, allowed: ["brown"], gap: 2 },
  { id: "kalosze", name: "kalosze", category: "ubrania", sheet: "ubrania.jpg", cell: 4, allowed: ["yellow", "blue"], gap: 1 },
  { id: "kurtka", name: "kurtka", category: "ubrania", sheet: "ubrania.jpg", cell: 5, allowed: ["red", "yellow"], gap: 1 },
  { id: "sukienka", name: "sukienka", category: "ubrania", sheet: "ubrania.jpg", cell: 6, allowed: ["purple"], gap: 1 },
  { id: "skarpetka", name: "skarpetka", category: "ubrania", sheet: "ubrania.jpg", cell: 7, allowed: ["orange"], creamAs: "orange", gap: 1 },
];

// ---------------------------------------------------------------------------------------------------------------------

let sequence = 0;
function potraceFile(png: Buffer, options: Record<string, unknown>): Promise<string> {
  return new Promise((resolve, reject) => {
    const file = `${TMP}/m${sequence++}.png`;
    fs.writeFileSync(file, png);
    potrace.trace(file, options, (error, svg) => {
      if (error) reject(error);
      else resolve(svg.replace(/[\s\S]*? d="/, "").replace(/" stroke[\s\S]*/, ""));
    });
  });
}

/** The cell of the sheet, cropped to its non-white content and fitted into the S x S working square. */
async function loadPixels(spec: Spec): Promise<Buffer> {
  const file = nodePath.join(SHEETS, spec.sheet);
  const meta = await sharp(file).metadata();
  const cw = Math.floor((meta.width ?? 0) / 4);
  const ch = Math.floor((meta.height ?? 0) / 2);
  const cell = { left: (spec.cell % 4) * cw, top: Math.floor(spec.cell / 4) * ch, width: cw, height: ch };
  const raw = await sharp(file).extract(cell).removeAlpha().raw().toBuffer();
  let x0 = cw;
  let y0 = ch;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const k = (y * cw + x) * 3;
      if (Math.min(raw[k], raw[k + 1], raw[k + 2]) < 225) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
  const pad = 10;
  const left = Math.max(0, x0 - pad);
  const top = Math.max(0, y0 - pad);
  const width = Math.min(cw, x1 + pad) - left;
  const height = Math.min(ch, y1 + pad) - top;
  return sharp(file)
    .extract({ left: cell.left + left, top: cell.top + top, width, height })
    .resize(S, S, { fit: "contain", background: "#ffffff" })
    .removeAlpha()
    .raw()
    .toBuffer();
}

function format(value: number): string {
  const s = Math.min(100, Math.max(0, value)).toFixed(1);
  return s.endsWith(".0") ? s.slice(0, -2) : s;
}

interface Figure {
  kind: "path";
  d: string;
  tone: "ink";
  crayon: Crayon;
}

/** Turns the outline label into ink or gaps; see the Spec fields. */
function resolveLine(g: Grid, spec: Spec): void {
  const line = g.lab.map((v) => (v === LINE ? 1 : 0));
  if (spec.fillInterior) {
    const interior = g.minus(g.fillHoles(g.or(line, g.mask(...COLORS))), g.or(line, g.mask(...COLORS)));
    g.paint(g.despeckle(interior, 60), spec.fillInterior, "empty");
  }
  const clearLine = (): void => {
    for (let k = 0; k < g.lab.length; k++) if (g.lab[k] === LINE) g.lab[k] = 0;
  };
  if (spec.lineAs) {
    const ring = g.dilate(line, spec.ringGrow ?? 0);
    clearLine();
    g.paint(ring, spec.lineAs, "any");
    for (const c of spec.allowed) g.cut(c, [spec.lineAs], spec.ringGap ?? 3);
    return;
  }
  // Outer outline: absorbed by the nearest fill, so the silhouette keeps its size. Inner outline: a white gap.
  const emptyMask = g.lab.map((v) => (v === 0 ? 1 : 0));
  const outside = new Uint8Array(g.w * g.h);
  const stack: number[] = [];
  const seed = (x: number, y: number): void => {
    const k = y * g.w + x;
    if (emptyMask[k] && !outside[k]) {
      outside[k] = 1;
      stack.push(k);
    }
  };
  for (let x = 0; x < g.w; x++) {
    seed(x, 0);
    seed(x, g.h - 1);
  }
  for (let y = 0; y < g.h; y++) {
    seed(0, y);
    seed(g.w - 1, y);
  }
  for (let k = stack.pop(); k !== undefined; k = stack.pop()) {
    const x = k % g.w;
    const y = (k - x) / g.w;
    if (x > 0) seed(x - 1, y);
    if (y > 0) seed(x, y - 1);
    if (x < g.w - 1) seed(x + 1, y);
    if (y < g.h - 1) seed(x, y + 1);
  }
  const outerLine = g.and(line, g.dilate(outside, 11));
  const inner = g.minus(line, outerLine);
  for (let pass = 0; pass < 14; pass++) {
    const next = g.lab.slice();
    for (let y = 0; y < g.h; y++)
      for (let x = 0; x < g.w; x++) {
        const k = y * g.w + x;
        if (g.lab[k] !== LINE || !outerLine[k]) continue;
        for (const [nx, ny] of [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1],
        ]) {
          if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
          const v = g.lab[ny * g.w + nx];
          if (v > 0 && v !== LINE) {
            next[k] = v;
            break;
          }
        }
      }
    g.lab.set(next);
  }
  clearLine();
  if (spec.gap) g.erase(g.and(g.dilate(inner, spec.gap), g.mask(...COLORS)));
}

async function traceSpec(spec: Spec): Promise<{ id: string; name: string; category: Category; figures: Figure[] }> {
  const data = await loadPixels(spec);
  const g = new Grid(S, S);
  const near = nearestIn(spec.allowed);
  const lineMax = spec.lineMax ?? 85;
  for (let k = 0; k < S * S; k++) {
    const r = data[k * 3];
    const gr = data[k * 3 + 1];
    const b = data[k * 3 + 2];
    const lum = 0.3 * r + 0.59 * gr + 0.11 * b;
    let label = 0;
    if (spec.solid) {
      if (Math.max(255 - r, 255 - gr, 255 - b) > 25) label = g.id(spec.solid);
    } else if (lum < lineMax) {
      label = spec.darkAs ? g.id(spec.darkAs) : LINE;
    } else if (spec.creamAs && r > 222 && gr > 212 && b > 170 && b < 238 && r - b > 14) {
      label = g.id(spec.creamAs);
    } else {
      const c = near(r, gr, b);
      label = c === null ? 0 : g.id(c);
    }
    g.lab[k] = label;
  }
  // Specks go first so edits work on clean masks.
  for (let id = 1; id <= LINE; id++) {
    const m = g.lab.map((v) => (v === id ? 1 : 0));
    const kept = g.despeckle(m, id === LINE ? 15 : (spec.minArea ?? 40));
    for (let k = 0; k < m.length; k++) if (m[k] && !kept[k]) g.lab[k] = 0;
  }
  resolveLine(g, spec);
  spec.edit?.(g);

  // Bounding box of everything left, fitted into the 100 box with a margin of 3.
  let minX = S;
  let minY = S;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
      if (g.lab[y * S + x]) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const scale = 94 / Math.max(bw, bh);
  const ox = 3 + (94 - bw * scale) / 2;
  const oy = 3 + (94 - bh * scale) / 2;

  const figures: Figure[] = [];
  for (const color of COLORS) {
    const m = g.mask(color);
    let n = 0;
    for (const v of m) n += v;
    if (n < 100) continue;
    const raw = Buffer.alloc(S * S);
    for (let k = 0; k < S * S; k++) raw[k] = m[k] ? 0 : 255;
    const png = await sharp(raw, { raw: { width: S, height: S, channels: 1 } })
      .blur(spec.blur ?? 1.2)
      .threshold(128)
      .png()
      .toBuffer();
    const traced = await potraceFile(png, {
      turdSize: spec.turd ?? 30,
      optTolerance: spec.tol ?? 0.8,
      alphaMax: 1,
      turnPolicy: "minority",
    });
    const d = traced
      .replace(/,/g, " ")
      .replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) =>
        `${format(ox + (parseFloat(x) - minX) * scale)} ${format(oy + (parseFloat(y) - minY) * scale)}`,
      )
      .replace(/\s+/g, " ")
      .trim();
    if (d.length > 0) figures.push({ kind: "path", d, tone: "ink", crayon: color });
  }
  return { id: spec.id, name: spec.name, category: spec.category, figures };
}

const only = process.argv.slice(2);
const result = [];
for (const spec of SPECS) {
  if (only.length > 0 && !only.includes(spec.id)) continue;
  const icon = await traceSpec(spec);
  const bytes = icon.figures.reduce((sum, f) => sum + f.d.length, 0);
  console.log(`${spec.id.padEnd(12)} ${icon.figures.map((f) => f.crayon).join(",").padEnd(24)} ${bytes} B`);
  result.push(icon);
}
if (only.length === 0) {
  fs.writeFileSync(nodePath.join(dir, "icons-traced.json"), `${JSON.stringify(result, null, 1)}\n`);
  console.log(`wrote icons-traced.json (${result.length} icons)`);
} else {
  fs.writeFileSync(nodePath.join(TMP, "partial.json"), JSON.stringify(result));
}
