// Pomiar do frame.md: ile kawałków rysunków nadaje się na dziurę i jak często błędny kawałek też „pasuje”.
// Nie jest kodem produktu. Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/missing-piece/pieces-check.mts [siatka 2, 3 albo 4] [katalog na podglądy]
// Podglądy powstają dla siatki 3×3. Siatki są niezależne, więc trzy procesy naraz kończą szybciej.
// Dwie miary, obie 0…1: `diff` porównuje błędny kawałek z dobrym, `seam` sprawdza, jak bardzo brzeg kawałka nie zgadza
// się z obrazkiem dookoła dziury (dobry kawałek ma ok. 0). Dziecko widzi dziurę, a nie dobry kawałek, więc liczy się też `seam`.
import { resolve } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { drawingBounds } from "../../../src/lib/drawings/bounds.ts";
import { CARD_FAMILIES } from "../../../src/lib/drawings/catalog.ts";

const GRIDS = process.argv[2] === undefined ? [2, 3, 4] : [Number(process.argv[2])];
const OUT = process.argv[3];
const N = 96; // bok obrazka w pikselach porównania (dzieli się przez 2, 3 i 4)
type Mode = "kolor" | "szarość" | "sylwetka";
const MODES: readonly Mode[] = ["kolor", "szarość", "sylwetka"];

interface Drawing {
  id: string;
  family: string;
  rgb: Record<Mode, Float32Array>;
}

const pngPath = (path: string) => resolve("public", path.slice(1));

/**
 * Kwadrat wokół rysunku, jak w makiecie: dłuższy bok + 4 jednostki, na białym tle. `black` daje czarną sylwetkę tego
 * samego kształtu (z przezroczystości rysunku, bo rysunki kart nie mają już osobnych czarnych plików).
 */
async function load(path: string, id: string, size: number, black = false): Promise<Buffer> {
  const b = drawingBounds(id);
  if (b === null) throw new Error(id);
  const px = 4; // PNG ma 400 px na 100 jednostek
  const side = Math.round((Math.max(b.x1 - b.x0, b.y1 - b.y0) + 4) * px);
  const left = Math.round(((b.x0 + b.x1) / 2) * px - side / 2);
  const top = Math.round(((b.y0 + b.y1) / 2) * px - side / 2);
  const pad = 100;
  const source = sharp(pngPath(path)).ensureAlpha();
  const drawing = await (black ? source.linear([0, 0, 0, 1], [17, 17, 17, 0]) : source).png().toBuffer();
  const padded = await sharp(drawing)
    .flatten({ background: "#fff" })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#fff" })
    .toBuffer();
  return sharp(padded)
    .extract({ left: left + pad, top: top + pad, width: side, height: side })
    .resize(size, size)
    .removeAlpha()
    .raw()
    .toBuffer();
}

const floats = async (path: string, id: string, black = false) =>
  Float32Array.from(await load(path, id, N, black), (v) => v / 255);
const drawings: Drawing[] = await Promise.all(
  CARD_FAMILIES.flatMap((family) =>
    family.pictures.flatMap(({ id, raster }) => {
      if (raster === undefined) return [];
      return [
        Promise.all([floats(raster.image, id), floats(raster.image, id, true)]).then(([color, black]) => {
          const gray = new Float32Array(color.length);
          for (let i = 0; i < color.length; i += 3)
            gray.fill(0.299 * color[i] + 0.587 * color[i + 1] + 0.114 * color[i + 2], i, i + 3);
          return { id, family: family.id, rgb: { kolor: color, szarość: gray, sylwetka: black } };
        }),
      ];
    }),
  ),
);

const pixelDiff = (a: Float32Array, i: number, b: Float32Array, j: number) =>
  (Math.abs(a[i] - b[j]) + Math.abs(a[i + 1] - b[j + 1]) + Math.abs(a[i + 2] - b[j + 2])) / 3;
const at = (x: number, y: number) => (y * N + x) * 3;

const inkCache = new Map<Float32Array, Map<number, number>>();
/** Część kawałka, która nie jest biała. */
function ink(a: Float32Array, grid: number, col: number, row: number): number {
  const known = inkCache.get(a) ?? new Map<number, number>();
  inkCache.set(a, known);
  const key = grid * 100 + row * 10 + col;
  const cached = known.get(key);
  if (cached !== undefined) return cached;
  const t = N / grid;
  let on = 0;
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++) {
      const i = at(col * t + x, row * t + y);
      if (a[i] + a[i + 1] + a[i + 2] < 2.75) on++;
    }
  known.set(key, on / (t * t));
  return on / (t * t);
}

function diff(a: Float32Array, [ac, ar]: Cell, b: Float32Array, [bc, br]: Cell, grid: number): number {
  const t = N / grid;
  let sum = 0;
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++) sum += pixelDiff(a, at(ac * t + x, ar * t + y), b, at(bc * t + x, br * t + y));
  return sum / (t * t);
}

type Cell = readonly [number, number];

/** Średnia różnica na brzegach dziury, które stykają się z resztą obrazka; toleruje przesunięcie o 1 px (ok. 1 mm). */
function seam(hole: Float32Array, [hc, hr]: Cell, piece: Float32Array, [pc, pr]: Cell, grid: number): number {
  const t = N / grid;
  let sum = 0;
  let count = 0;
  const side = (outside: (k: number) => number, inside: (k: number) => number) => {
    for (let k = 0; k < t; k++) {
      let best = 1;
      for (const s of [-1, 0, 1]) {
        if (k + s < 0 || k + s >= t) continue;
        best = Math.min(best, pixelDiff(hole, outside(k), piece, inside(k + s)));
      }
      sum += best;
      count++;
    }
  };
  if (hr > 0)
    side(
      (k) => at(hc * t + k, hr * t - 1),
      (k) => at(pc * t + k, pr * t),
    );
  if (hr < grid - 1)
    side(
      (k) => at(hc * t + k, (hr + 1) * t),
      (k) => at(pc * t + k, (pr + 1) * t - 1),
    );
  if (hc > 0)
    side(
      (k) => at(hc * t - 1, hr * t + k),
      (k) => at(pc * t, pr * t + k),
    );
  if (hc < grid - 1)
    side(
      (k) => at((hc + 1) * t, hr * t + k),
      (k) => at((pc + 1) * t - 1, pr * t + k),
    );
  return sum / count;
}

const cells = (grid: number): Cell[] =>
  Array.from({ length: grid * grid }, (_, i) => [i % grid, Math.floor(i / grid)] as const);
const pct = (part: number, all: number) => `${((100 * part) / all).toFixed(1)}%`;
const byFamily = Map.groupBy(drawings, (d) => d.family);

// Progi robocze, tylko do porównania wariantów; właściwe ustali plan i wydruk.
const MIN_INK = 0.25;
const MIN_DIFF = 0.12;
const MIN_SEAM = 0.06;

interface Pair {
  hole: Drawing;
  piece: Drawing;
  cell: Cell;
  from: Cell;
  diff: number;
  seam: number;
}
const samples: Pair[] = [];

console.log(`Rysunków: ${drawings.length}`);
for (const grid of GRIDS) {
  const all = cells(grid);
  let empty = 0;
  let poor = 0;
  for (const d of drawings)
    for (const [c, r] of all) {
      const v = ink(d.rgb.kolor, grid, c, r);
      if (v < 0.05) empty++;
      if (v < MIN_INK) poor++;
    }
  const total = drawings.length * all.length;
  console.log(`\nSiatka ${grid}×${grid}: puste (<5% rysunku) ${pct(empty, total)}, ubogie (<25%) ${pct(poor, total)}`);
  for (const mode of MODES) {
    const stat = { own: [0, 0, 0], kin: [0, 0, 0] };
    let good = 0;
    for (const d of drawings) {
      let holes = 0;
      for (const cell of all) {
        if (ink(d.rgb.kolor, grid, ...cell) < MIN_INK) continue;
        let own = 0;
        let kin = 0;
        const judge = (piece: Drawing, from: Cell, kind: "own" | "kin") => {
          if (ink(piece.rgb.kolor, grid, ...from) < MIN_INK) return;
          const a = d.rgb[mode];
          const b = piece.rgb[mode];
          const dd = diff(a, cell, b, from, grid);
          const ss = seam(a, cell, b, from, grid);
          const s = stat[kind];
          s[0]++;
          if (dd < MIN_DIFF) s[1]++;
          else if (ss < MIN_SEAM) s[2]++;
          else if (kind === "own") own++;
          else kin++;
          if (grid === 3 && mode === "kolor" && kind === "kin")
            samples.push({ hole: d, piece, cell, from, diff: dd, seam: ss });
        };
        for (const from of all) if (from !== cell) judge(d, from, "own");
        for (const other of byFamily.get(d.family) ?? []) if (other !== d) judge(other, cell, "kin");
        if (own + kin >= 3) holes++;
      }
      if (holes > 0) good++;
    }
    const line = (s: number[]) => `za podobne ${pct(s[1], s[0])}, inne, ale brzeg pasuje ${pct(s[2], s[0])}`;
    console.log(
      `  ${mode.padEnd(8)} | ten sam rysunek: ${line(stat.own)} | ta sama rodzina: ${line(stat.kin)} | rysunki z dobrą dziurą: ${good}/${drawings.length}`,
    );
  }
}

// Łatwy poziom: trzy błędne kawałki z tego samego rysunku, wszystkie różne i z niepasującym brzegiem, w kolorze i szarości.
for (const grid of GRIDS) {
  let holes = 0;
  const perDrawing: number[] = [];
  for (const d of drawings) {
    const full = cells(grid).filter((cell) => ink(d.rgb.kolor, grid, ...cell) >= MIN_INK);
    let mine = 0;
    for (const cell of full) {
      const chosen: Cell[] = [];
      for (const from of full) {
        if (from === cell || chosen.length === 3) continue;
        const ok = (["kolor", "szarość"] as const).every(
          (mode) =>
            [cell, ...chosen].every((x) => diff(d.rgb[mode], x, d.rgb[mode], from, grid) >= MIN_DIFF) &&
            seam(d.rgb[mode], cell, d.rgb[mode], from, grid) >= MIN_SEAM,
        );
        if (ok) chosen.push(from);
      }
      if (chosen.length === 3) mine++;
    }
    holes += mine;
    perDrawing.push(mine);
  }
  console.log(
    `Siatka ${grid}×${grid}, błędne kawałki tylko z tego samego rysunku: rysunków z dobrą dziurą ${perDrawing.filter((n) => n > 0).length}/${drawings.length}, dziur ${holes}`,
  );
}

// Dziury z trudnymi kawałkami: to samo miejsce w innych rysunkach rodziny, różne od dobrego i od siebie nawzajem, a brzeg
// nie pasuje, i to zarówno w kolorze, jak i w szarości.
for (const grid of GRIDS) {
  const holes = [0, 0, 0, 0];
  const families = new Map<string, number>();
  let usable = 0;
  for (const d of drawings)
    for (const cell of cells(grid)) {
      if (ink(d.rgb.kolor, grid, ...cell) < MIN_INK) continue;
      usable++;
      const chosen: Drawing[] = [];
      for (const other of byFamily.get(d.family) ?? []) {
        if (other === d || ink(other.rgb.kolor, grid, ...cell) < MIN_INK) continue;
        const ok = (["kolor", "szarość"] as const).every(
          (mode) =>
            [d, ...chosen].every((x) => diff(x.rgb[mode], cell, other.rgb[mode], cell, grid) >= MIN_DIFF) &&
            seam(d.rgb[mode], cell, other.rgb[mode], cell, grid) >= MIN_SEAM,
        );
        if (ok) chosen.push(other);
        if (chosen.length === 3) break;
      }
      holes[chosen.length]++;
      if (chosen.length === 3) families.set(d.family, (families.get(d.family) ?? 0) + 1);
    }
  const rich = [...families.values()].filter((n) => n >= 9).length;
  console.log(
    `\nSiatka ${grid}×${grid}, błędne kawałki tylko z rodziny: dziur ${usable}; mają 0/1/2/3 dobre błędne kawałki: ${holes.map((h) => pct(h, usable)).join(" / ")}; rodzin z co najmniej 9 takimi dziurami: ${rich}`,
  );
}

if (OUT !== undefined) {
  // Podglądy: obrazek z dziurą, dobry kawałek, błędny kawałek z tej samej rodziny; od najtrudniejszych do łatwych.
  const S = 150;
  const pathOf = new Map(CARD_FAMILIES.flatMap((f) => f.pictures.map((p) => [p.id, p.raster?.image ?? ""] as const)));
  const sheetOf = async (name: string, pairs: Pair[]) => {
    const parts: OverlayOptions[] = [];
    for (const [i, p] of pairs.entries()) {
      const x = (i % 3) * 400 + 10;
      const y = Math.floor(i / 3) * 190 + 10;
      const raw = { raw: { width: S, height: S, channels: 3 as const } };
      const hole = await load(pathOf.get(p.hole.id) ?? "", p.hole.id, S);
      const other = await load(pathOf.get(p.piece.id) ?? "", p.piece.id, S);
      const t = S / 3;
      const cut = (b: Buffer, [c, r]: Cell) =>
        sharp(b, raw)
          .extract({ left: c * t, top: r * t, width: t, height: t })
          .resize(100, 100)
          .png()
          .toBuffer();
      parts.push(
        { input: await sharp(hole, raw).png().toBuffer(), left: x, top: y },
        {
          input: { create: { width: t, height: t, channels: 3, background: "#d0d0d0" } },
          left: x + p.cell[0] * t,
          top: y + p.cell[1] * t,
        },
        { input: await cut(hole, p.cell), left: x + 160, top: y },
        { input: await cut(other, p.from), left: x + 270, top: y },
        {
          input: Buffer.from(
            `<svg width="220" height="40"><text y="14" font-size="13" font-family="sans-serif">${p.piece.id} d=${p.diff.toFixed(2)} s=${p.seam.toFixed(2)}</text></svg>`,
          ),
          left: x + 160,
          top: y + 110,
        },
      );
    }
    await sharp({ create: { width: 1200, height: 1160, channels: 3, background: "#fff" } })
      .composite(parts)
      .png()
      .toFile(resolve(OUT, `${name}.png`));
  };
  const spread = (list: Pair[]) =>
    list.filter((_, i) => i % Math.max(1, Math.floor(list.length / 18)) === 0).slice(0, 18);
  await sheetOf("za-podobne", spread(samples.filter((p) => p.diff < MIN_DIFF)));
  await sheetOf("brzeg-pasuje", spread(samples.filter((p) => p.diff >= MIN_DIFF && p.seam < MIN_SEAM)));
  await sheetOf(
    "tuz-nad-progiem",
    spread(samples.filter((p) => p.diff >= MIN_DIFF && p.seam >= MIN_SEAM && p.seam < 0.1)),
  );
  await sheetOf("wyrazne", spread(samples.filter((p) => p.seam >= 0.15)));
}
