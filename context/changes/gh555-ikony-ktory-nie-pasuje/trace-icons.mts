// Traces the 25 candidate icons from sheets/*.jpg into vector layers (icons-traced.json) for the "Który nie pasuje" card.
// Every colour of an icon is classified from the pixels (nearest crayon of the icon's allowed list), cleaned up per
// icon (tuning table below), traced with potrace and rescaled into the 100 x 100 icon box. Holes (eyes, windows, seeds)
// are holes of the colour mask, so the paths are drawn with fill-rule evenodd. Not part of the product build.
// Needs `potrace` installed outside the repo: C:/Users/agapp/tmp-trace (npm i potrace).
// Usage (from the repo root): node --experimental-strip-types context/changes/gh555-ikony-ktory-nie-pasuje/trace-icons.mts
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
type Category = "zwierzeta" | "jedzenie" | "przyroda" | "kosmos" | "budowle";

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
    return COLORS.indexOf(color) + 1;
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
  /** Sheet file and 0-based column of 400 px, or a whole image with its crop. */
  src: { file: string; column?: number; crop?: { left: number; top: number; width: number; height: number } };
  allowed: Crayon[];
  /** Overrides the nearest-colour classification (null is empty). */
  classify?: Nearest;
  /** Pixel clean-up of the label grid before tracing (px at the 400 working size). */
  edit?: (g: Grid) => void;
  /** Smallest speck kept per colour, in pixels. */
  minArea?: number;
  /** Potrace curve tolerance. */
  tol?: number;
  /** Blur sigma before the mask is thresholded. */
  blur?: number;
  /** Potrace turdSize (area in px). */
  turd?: number;
}

function nearestIn(allowed: Crayon[]): Nearest {
  return (r, g, b) => {
    let best: Crayon | null = null;
    let bestDistance = (255 - r) ** 2 + (255 - g) ** 2 + (255 - b) ** 2; // white
    // Slightly generous white: light halos and soft shadows of the sheets are empty.
    bestDistance *= 0.8;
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
// Tuning table. Coordinates are px of the 400 x 400 working square of the icon (sheet column or fitted crop).
// ---------------------------------------------------------------------------------------------------------------------
const SPECS: Spec[] = [
  // Zwierzęta
  {
    id: "kaczka",
    name: "kaczka",
    category: "zwierzeta",
    src: { file: "zwierzeta.jpg", column: 0 },
    allowed: ["yellow", "orange"],
    edit: (g) => g.cut("orange", ["yellow"], 2),
  },
  { id: "pies", name: "pies", category: "zwierzeta", src: { file: "zwierzeta.jpg", column: 1 }, allowed: ["brown"] },
  {
    id: "krowa",
    name: "krowa",
    category: "zwierzeta",
    src: { file: "krowa.jpg", crop: { left: 150, top: 350, width: 1650, height: 1300 } },
    allowed: ["brown", "orange", "gray"],
    classify: (r, g, b) => {
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (r > 220 && g > 130 && g < 190 && b > 100 && b < 160) return "orange"; // pink muzzle
      if (r < 160 && g < 100) return "brown"; // patches, ears
      if (spread < 12 && r < 212) return "gray"; // far legs: part of the white body
      if (r > 232 && r - b >= 3) return "gray"; // warm off-white body (the sheet draws it on white)
      return null;
    },
    edit: (g) => {
      // One brown silhouette; the white body is cut out as holes inset from the edge, the eye too, the muzzle is orange.
      // The sheet draws the body white on white, so the torso and the forehead are added to the silhouette as a polygon
      // (corners read off the 1932 px preview of krowa.jpg, mapped into the crop).
      const corners = [
        [395, 425], [595, 412], [715, 490], [750, 640], [900, 658], [1300, 662], [1432, 668], [1560, 715], [1640, 820],
        [1664, 1000], [1650, 1300], [1440, 1330], [960, 1370], [560, 1260], [470, 1040], [490, 950], [330, 720], [330, 540],
      ];
      const scale = 400 / 1650;
      const padTop = (400 - 1300 * scale) / 2;
      const points = corners.map(([x, y]) => [(x * 1.0352 - 150) * scale, (y * 1.0352 - 350) * scale + padTop]);
      const poly = new Uint8Array(S * S);
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          let inside = false;
          for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
            const [xi, yi] = points[i];
            const [xj, yj] = points[j];
            if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
          }
          if (inside) poly[y * S + x] = 1;
        }
      const orange = g.mask("orange");
      const brown = g.mask("brown");
      const all = g.or(g.or(g.mask("gray"), brown), g.or(orange, poly));
      const sil = g.largest(g.fillHoles(g.close(all, 4)));
      const white = g.minus(g.minus(sil, brown), g.dilate(orange, 3));
      const eyes = g.components(white).filter((c) => c.length > 80 && c.length < 700);
      const eyeMask = new Uint8Array(S * S);
      for (const c of eyes) for (const k of c) eyeMask[k] = 1;
      const holes = g.or(g.open(g.erode(white, 12), 9), g.dilate(eyeMask, 2));
      g.lab.fill(0);
      g.paint(g.minus(sil, g.dilate(orange, 3)), "brown");
      g.erase(holes);
      g.paint(orange, "orange");
    },
  },
  { id: "slon", name: "słoń", category: "zwierzeta", src: { file: "zwierzeta.jpg", column: 3 }, allowed: ["gray"] },
  {
    id: "pszczola",
    name: "pszczoła",
    category: "zwierzeta",
    src: { file: "zwierzeta.jpg", column: 4 },
    allowed: ["yellow", "brown", "gray"],
    edit: (g) => {
      // Wings: the enclosed interiors above the body become gray without outline; yellow gets a white gap to the stripes.
      const wings = g.and(g.box(80, 50, 320, 205), g.minus(g.minus(g.fillHoles(g.mask("brown")), g.mask("brown")), g.mask("yellow")));
      const wing = g.despeckle(g.open(wings, 2), 300);
      g.erase(g.and(g.mask("brown"), g.and(g.box(80, 50, 320, 196), g.dilate(wing, 16))));
      g.paint(wing, "gray");
      g.cut("yellow", ["brown"], 3);
    },
  },
  // Jedzenie
  {
    id: "truskawka",
    name: "truskawka",
    category: "jedzenie",
    src: { file: "jedzenie.jpg", column: 0 },
    allowed: ["red", "green"],
  },
  {
    id: "arbuz",
    name: "arbuz",
    category: "jedzenie",
    src: { file: "jedzenie.jpg", column: 1 },
    allowed: ["red", "green", "brown"],
    edit: (g) => g.cut("brown", ["red"], 2),
  },
  { id: "ser", name: "ser", category: "jedzenie", src: { file: "jedzenie.jpg", column: 2 }, allowed: ["yellow"] },
  {
    id: "babeczka",
    name: "babeczka",
    category: "jedzenie",
    src: { file: "jedzenie.jpg", column: 3 },
    allowed: ["red", "brown"],
    edit: (g) => {
      // Two thick paper stripes instead of three thin ones.
      g.paint(g.box(185, 225, 228, 335), "brown", "empty");
      const brown = g.mask("brown");
      const stripes = g.despeckle(g.minus(g.fillHoles(brown), brown), 30);
      g.erase(g.and(g.dilate(stripes, 3), brown));
    },
  },
  {
    id: "pizza",
    name: "pizza",
    category: "jedzenie",
    src: { file: "pizza.jpg", crop: { left: 250, top: 200, width: 1500, height: 1500 } },
    allowed: ["yellow", "orange", "red", "green"],
    edit: (g) => {
      // Green rings are plain rings; yellow cheese leaves a white gap to the crust, the pepperoni and the rings.
      g.erase(g.minus(g.fillHoles(g.mask("green")), g.mask("green")));
      g.cut("yellow", ["orange", "red", "green"], 5);
    },
  },
  // Przyroda
  {
    id: "szyszka",
    name: "szyszka",
    category: "przyroda",
    src: { file: "przyroda.jpg", column: 0 },
    allowed: ["brown"],
  },
  {
    id: "zoladz",
    name: "żołądź",
    category: "przyroda",
    src: { file: "przyroda.jpg", column: 1 },
    allowed: ["brown", "orange"],
  },
  {
    id: "slonecznik",
    name: "słonecznik",
    category: "przyroda",
    src: { file: "przyroda.jpg", column: 2 },
    allowed: ["yellow", "brown"],
    edit: (g) => {
      // Plain brown centre: the seeds are too small to survive 15 mm.
      const centre = g.fillHoles(g.mask("brown"));
      g.paint(centre, "brown");
    },
  },
  {
    id: "stokrotka",
    name: "stokrotka",
    category: "przyroda",
    src: { file: "przyroda.jpg", column: 3 },
    allowed: ["gray", "yellow"],
    edit: (g) => {
      // The sheet draws white petals with an outline. Fill the petals (the enclosed interiors), leave the outline as gaps.
      const gray = g.mask("gray");
      const yellow = g.mask("yellow");
      const interiors = g.minus(g.minus(g.fillHoles(g.or(gray, yellow)), gray), yellow);
      const petals = g.despeckle(g.open(interiors, 3), 300);
      g.erase(gray);
      g.paint(g.minus(g.dilate(petals, 7), yellow), "gray", "empty");
      g.cut("gray", ["yellow"], 5);
    },
  },
  { id: "chmura", name: "chmura", category: "przyroda", src: { file: "przyroda.jpg", column: 4 }, allowed: ["gray"] },
  // Kosmos i maszyny
  {
    id: "traktor",
    name: "traktor",
    category: "kosmos",
    src: { file: "kosmos.jpg", column: 0 },
    allowed: ["red", "gray"],
    edit: (g) => {
      // Thicken the chimney (thin stalk and cap).
      const chimney = g.and(g.box(235, 90, 310, 185), g.mask("red"));
      g.paint(g.dilate(chimney, 5), "red", "empty");
    },
  },
  {
    id: "ciezarowka",
    name: "ciężarówka",
    category: "kosmos",
    src: { file: "kosmos.jpg", column: 1 },
    allowed: ["blue", "gray"],
  },
  { id: "rower", name: "rower", category: "kosmos", src: { file: "kosmos.jpg", column: 2 },
    allowed: ["red", "gray"],
    edit: (g) => {
      // Thicken the frame, the handlebar and the saddle (everything red) so they survive 15 mm.
      g.paint(g.dilate(g.mask("red"), 3), "red", "empty");
    },
  },
  {
    id: "planeta",
    name: "planeta",
    category: "kosmos",
    src: { file: "kosmos.jpg", column: 3 },
    allowed: ["orange", "purple"],
  },
  {
    id: "autobus",
    name: "autobus",
    category: "kosmos",
    src: { file: "kosmos.jpg", column: 4 },
    allowed: ["yellow", "gray"],
  },
  // Domy i budowle
  {
    id: "kosciol",
    name: "kościół",
    category: "budowle",
    src: { file: "budowle.jpg", column: 0 },
    allowed: ["red", "gray"],
  },
  {
    id: "wiatrak",
    name: "wiatrak",
    category: "budowle",
    src: { file: "budowle.jpg", column: 1 },
    allowed: ["brown", "gray"],
    edit: (g) => {
      // Simpler hub: blades closed into one cross, small hub details dropped.
      const gray = g.open(g.close(g.mask("gray"), 9), 8);
      g.erase(g.mask("gray"));
      g.paint(gray, "gray", "empty");
    },
  },
  { id: "zamek", name: "zamek", category: "budowle", src: { file: "budowle.jpg", column: 2 }, allowed: ["gray"] },
  {
    id: "pagoda",
    name: "pagoda",
    category: "budowle",
    src: { file: "budowle.jpg", column: 3 },
    allowed: ["red", "orange"],
    edit: (g) => {
      // Bigger windows; a white gap between the roofs and the floors.
      const red = g.mask("red");
      const windows = g.minus(g.fillHoles(red), red);
      g.erase(g.dilate(g.despeckle(windows, 20), 3));
      g.cut("orange", ["red"], 5);
    },
  },
  { id: "blok", name: "blok", category: "budowle", src: { file: "budowle.jpg", column: 4 }, allowed: ["gray"] },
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

async function loadPixels(spec: Spec): Promise<Buffer> {
  const file = nodePath.join(SHEETS, spec.src.file);
  const meta = await sharp(file).metadata();
  let region = spec.src.crop;
  if (!region) {
    const left = (spec.src.column ?? 0) * 400;
    region = { left, top: 0, width: Math.min(400, (meta.width ?? 0) - left), height: meta.height ?? 400 };
  }
  return sharp(file)
    .extract(region)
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

async function traceSpec(spec: Spec): Promise<{ id: string; name: string; category: Category; figures: Figure[] }> {
  const data = await loadPixels(spec);
  const g = new Grid(S, S);
  const classify = spec.classify ?? nearestIn(spec.allowed);
  for (let k = 0; k < S * S; k++) {
    const c = classify(data[k * 3], data[k * 3 + 1], data[k * 3 + 2]);
    g.lab[k] = c === null ? 0 : g.id(c);
  }
  // Specks of every colour go first so edits work on clean masks.
  for (const c of spec.allowed) {
    const m = g.mask(c);
    const kept = g.despeckle(m, spec.minArea ?? 40);
    g.erase(g.minus(m, kept));
  }
  spec.edit?.(g);

  // Bounding box of everything left, fitted into the 100 box with a margin of 3 (curve control points that still overshoot are clamped into the box).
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
