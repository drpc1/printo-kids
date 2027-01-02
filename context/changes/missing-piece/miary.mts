// @ts-nocheck — historia fazy 1. Miary karty są teraz w src/lib/missing-piece/measure.ts (te same wyniki, sprawdzone na
// wszystkich parach 460 rysunków 2027-01-01); tu nic nie zmieniać. Lista FAMILIES czyta dzisiejszy
// katalog, więc ma już rodzinę `zwierzeta-swiata`, której karta nie używa.
// Miary karty „Brakujący element”: kwadrat obrazka, skalowanie do 96×96 i reguły 3 oraz 5–8 z plan.md. Faza 2 przenosi je
// do src/lib/missing-piece/measure.ts bez zmiany wyników. Wszystko liczy się na liczbach całkowitych, a `sharp` tylko
// dekoduje PNG, więc wynik jest taki sam na każdym komputerze.
import { resolve } from "node:path";
import sharp from "sharp";
import { drawingBounds } from "../../../src/lib/drawings/bounds.ts";
import { cardDrawingById, CARD_FAMILIES } from "../../../src/lib/drawings/catalog.ts";

/** Rodziny z kreskówkowymi buzkami i pozami oraz z wadami wycięcia: nie wchodzą na tę kartę (decyzja 2026-12-31). */
export const EXCLUDED = new Set([
  "morskie-kawaii",
  "kraby",
  "zwierzatka",
  "autka",
  "astronauci",
  "pilkarze",
  "baletnice",
  "rycerze",
  "dziewczynki",
  "chlopcy",
  "roboty",
  "balwanki",
  "stracharze",
  "samoloty",
  "klucze",
  "lampki",
]);

/** Rysunki z wadą wycięcia, pomijane tylko na tej karcie (decyzje 2027-01-01, wyciecia.png i wyciecia-2.png). */
export const SKIPPED = new Set([
  "safari-5",
  "safari-8",
  "bajka-9",
  "parasole-7",
  "auta-8",
  "ryby-tropikalne-7",
  "sport-1",
  "sport-7",
  "szkola-2",
  "szkola-5",
  "instrumenty-3",
  "plaza-6",
]);

export const FAMILIES = CARD_FAMILIES.filter((family) => !EXCLUDED.has(family.id)).map((family) => ({
  ...family,
  pictures: family.pictures.filter((picture) => !SKIPPED.has(picture.id)),
}));
const familyIds = new Map(FAMILIES.flatMap((family) => family.pictures.map((p) => [p.id, family.id] as const)));
export function familyOf(pictureId: string): string {
  const family = familyIds.get(pictureId);
  if (family === undefined) throw new Error(`Rysunek ${pictureId} nie jest z dopuszczonej rodziny`);
  return family;
}

export type Grid = 3 | 4;
export interface Cell {
  col: number;
  row: number;
}
export interface PieceRef {
  pictureId: string;
  cell: Cell;
}
export type Origin = "own" | "kin";

export const cellsOf = (grid: Grid): Cell[] =>
  Array.from({ length: grid * grid }, (_, i) => ({ col: i % grid, row: Math.floor(i / grid) }));
export const sameCell = (a: Cell, b: Cell) => a.col === b.col && a.row === b.row;

export const LIMITS = {
  /** Reguła 3: tyle pola zajmuje rysunek. */
  ink: 0.25,
  /** Reguła 5: różnica między każdymi dwoma kawałkami. */
  diff: 0.12,
  /** Reguła 6: niezgodność brzegu przy tolerancji 3% boku i przewaga nad brzegiem dobrego kawałka przy 1%. */
  seam: { own: { misfit: 0.06, lead: 0.03 }, kin: { misfit: 0.1, lead: 0.06 } },
  /** Reguła 7: różnica od lustrzanego odbicia dobrego kawałka. */
  mirror: 0.12,
} as const;

// --- Kwadrat obrazka ----------------------------------------------------------------------------------------------
const PNG_SIZE = 400;
const PX = 4; // piksele PNG na jednostkę rysunku (100 jednostek na bok)
const MARGIN = 2;
/** Maska 64×64 gubi cienkie linie; te rysunki mają większy margines (w jednostkach), żeby kwadrat ich nie ucinał. */
export const WIDER_MARGIN: Readonly<Record<string, number>> = {
  "mysz-2": 8,
  "latarnia-2": 4,
  "pagoda-2": 4,
  "kukurydza-2": 3,
};

/** Kwadrat w jednostkach rysunku, zawsze na pełnych pikselach PNG. */
export function pictureSquare(id: string): { left: number; top: number; side: number } {
  const b = drawingBounds(id);
  if (b === null) throw new Error(`Rysunek ${id} nie ma obrysu`);
  const side = Math.round((Math.max(b.x1 - b.x0, b.y1 - b.y0) + 2 * (WIDER_MARGIN[id] ?? MARGIN)) * PX);
  return {
    left: Math.round(((b.x0 + b.x1) * PX - side) / 2) / PX,
    top: Math.round(((b.y0 + b.y1) * PX - side) / 2) / PX,
    side: side / PX,
  };
}

// --- Obrazek 96×96 ------------------------------------------------------------------------------------------------
export const N = 96;
export type Mode = "color" | "gray";
export const MODES: readonly Mode[] = ["color", "gray"];
export interface Pixels {
  id: string;
  color: Uint8Array;
  gray: Uint8Array;
}

export async function decode(id: string): Promise<Uint8Array> {
  const image = cardDrawingById(id)?.raster?.image;
  if (image === undefined) throw new Error(`Rysunek ${id} nie ma pliku PNG`);
  const { data, info } = await sharp(resolve("public", image.slice(1)))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== PNG_SIZE || info.height !== PNG_SIZE || info.channels !== 4)
    throw new Error(`Rysunek ${id}: spodziewany PNG 400×400 RGBA`);
  return data;
}

/** Średnia pól ważona powierzchnią: kwadrat `side`×`side` pikseli PNG na białym tle do 96×96 (96×96×3, 0…255). */
export function scaleSquare(rgba: Uint8Array, left: number, top: number, side: number, size = N, png = PNG_SIZE) {
  const out = new Uint8Array(size * size * 3);
  // Piksel źródła i zajmuje [i·size, (i+1)·size), a piksel wyniku j zajmuje [j·side, (j+1)·side).
  const spans = Array.from({ length: size }, (_, j) => {
    const list: [number, number][] = [];
    for (let i = Math.floor((j * side) / size); i * size < (j + 1) * side; i++)
      list.push([i, Math.min((i + 1) * size, (j + 1) * side) - Math.max(i * size, j * side)]);
    return list;
  });
  // Najpierw wiersze, potem kolumny: sumy są całkowite, więc wynik jest ten sam co przy jednym przejściu.
  const rows = new Float64Array(side * size * 3);
  for (let y = 0; y < side; y++) {
    const py = y + top;
    for (let x = 0; x < size; x++)
      for (const [sx, wx] of spans[x]) {
        const px = sx + left;
        const inside = px >= 0 && px < png && py >= 0 && py < png;
        const i = (py * png + px) * 4;
        for (let c = 0; c < 3; c++)
          rows[(y * size + x) * 3 + c] +=
            wx * (inside ? rgba[i + c] * rgba[i + 3] + 255 * (255 - rgba[i + 3]) : 255 * 255);
      }
  }
  const total = side * side * 255;
  for (let y = 0; y < size; y++)
    for (let i = 0; i < size * 3; i++) {
      let sum = 0;
      for (const [sy, wy] of spans[y]) sum += rows[sy * size * 3 + i] * wy;
      out[y * size * 3 + i] = Math.floor((2 * sum + total) / (2 * total));
    }
  return out;
}

export function grayOf(color: Uint8Array): Uint8Array {
  const gray = new Uint8Array(color.length);
  for (let i = 0; i < color.length; i += 3)
    gray.fill(Math.floor((299 * color[i] + 587 * color[i + 1] + 114 * color[i + 2] + 500) / 1000), i, i + 3);
  return gray;
}

const loaded = new Map<string, Promise<Pixels>>();
export function pixelsOf(id: string): Promise<Pixels> {
  let pixels = loaded.get(id);
  if (pixels === undefined) {
    pixels = decode(id).then((rgba) => {
      const { left, top, side } = pictureSquare(id);
      const color = scaleSquare(rgba, left * PX, top * PX, side * PX);
      return { id, color, gray: grayOf(color) };
    });
    loaded.set(id, pixels);
  }
  return pixels;
}

/** Ile pikseli rysunku (krycie co najmniej 25%, ciemniejszych niż prawie biały) leży poza kwadratem. */
export async function inkOutside(id: string): Promise<number> {
  const rgba = await decode(id);
  const { left, top, side } = pictureSquare(id);
  let count = 0;
  for (let y = 0; y < PNG_SIZE; y++)
    for (let x = 0; x < PNG_SIZE; x++) {
      if (x >= left * PX && x < (left + side) * PX && y >= top * PX && y < (top + side) * PX) continue;
      const i = (y * PNG_SIZE + x) * 4;
      if (rgba[i + 3] >= 64 && Math.min(rgba[i], rgba[i + 1], rgba[i + 2]) < 230) count++;
    }
  return count;
}

// --- Miary, wszystkie 0…1 ------------------------------------------------------------------------------------------
const at = (x: number, y: number) => (y * N + x) * 3;
const gap = (a: Uint8Array, i: number, b: Uint8Array, j: number) =>
  Math.abs(a[i] - b[j]) + Math.abs(a[i + 1] - b[j + 1]) + Math.abs(a[i + 2] - b[j + 2]);

/** Część pola, którą zajmuje rysunek. */
export function ink(picture: Pixels, cell: Cell, grid: Grid): number {
  const t = N / grid;
  let on = 0;
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++) {
      const i = at(cell.col * t + x, cell.row * t + y);
      if (picture.color[i] + picture.color[i + 1] + picture.color[i + 2] <= 701) on++;
    }
  return on / (t * t);
}

/** Średnia różnica dwóch kawałków; `mirrored` odbija drugi w poziomie. */
export function diff(a: Pixels, ca: Cell, b: Pixels, cb: Cell, grid: Grid, mode: Mode, mirrored = false): number {
  const t = N / grid;
  let sum = 0;
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++)
      sum += gap(
        a[mode],
        at(ca.col * t + x, ca.row * t + y),
        b[mode],
        at(cb.col * t + (mirrored ? t - 1 - x : x), cb.row * t + y),
      );
  return sum / (t * t * 765);
}

/** Niezgodność brzegu kawałka z obrazkiem wokół dziury, na bokach, które stykają się z obrazkiem. */
export function seam(
  hole: Pixels,
  ch: Cell,
  piece: Pixels,
  cp: Cell,
  grid: Grid,
  mode: Mode,
  tolerance: number, // przesunięcie w pikselach 96×96: 1 px to ok. 1% boku, 3 px to ok. 3%
): number {
  const t = N / grid;
  const [x0, y0, px, py] = [ch.col * t, ch.row * t, cp.col * t, cp.row * t];
  let sum = 0;
  let count = 0;
  const side = (outside: (k: number) => number, inside: (k: number) => number) => {
    for (let k = 0; k < t; k++) {
      let best = 765;
      for (let s = Math.max(-tolerance, -k); s <= Math.min(tolerance, t - 1 - k); s++)
        best = Math.min(best, gap(hole[mode], outside(k), piece[mode], inside(k + s)));
      sum += best;
      count++;
    }
  };
  if (ch.row > 0)
    side(
      (k) => at(x0 + k, y0 - 1),
      (k) => at(px + k, py),
    );
  if (ch.row < grid - 1)
    side(
      (k) => at(x0 + k, y0 + t),
      (k) => at(px + k, py + t - 1),
    );
  if (ch.col > 0)
    side(
      (k) => at(x0 - 1, y0 + k),
      (k) => at(px, py + k),
    );
  if (ch.col < grid - 1)
    side(
      (k) => at(x0 + t, y0 + k),
      (k) => at(px + t - 1, py + k),
    );
  return sum / (count * 765);
}

// --- Reguły -------------------------------------------------------------------------------------------------------
/** Reguły 3, 5, 6 i 7 dla jednego błędnego kawałka. */
export function isAllowedWrong(hole: Pixels, cell: Cell, piece: Pixels, from: Cell, grid: Grid, origin: Origin) {
  if (ink(piece, from, grid) < LIMITS.ink) return false;
  const limit = LIMITS.seam[origin];
  return MODES.every(
    (mode) =>
      diff(hole, cell, piece, from, grid, mode) >= LIMITS.diff &&
      (origin === "kin" || diff(hole, cell, piece, from, grid, mode, true) >= LIMITS.mirror) &&
      seam(hole, cell, piece, from, grid, mode, 3) >= limit.misfit &&
      seam(hole, cell, piece, from, grid, mode, 1) - seam(hole, cell, hole, cell, grid, mode, 1) >= limit.lead,
  );
}

export const areDistinct = (a: Pixels, ca: Cell, b: Pixels, cb: Cell, grid: Grid) =>
  MODES.every((mode) => diff(a, ca, b, cb, grid, mode) >= LIMITS.diff);

/** Dozwolone błędne kawałki z tego samego obrazka; pusta lista, gdy dziura jest uboga. */
export function ownWrong(picture: Pixels, hole: Cell, grid: Grid): Cell[] {
  if (ink(picture, hole, grid) < LIMITS.ink) return [];
  return cellsOf(grid).filter((c) => !sameCell(c, hole) && isAllowedWrong(picture, hole, picture, c, grid, "own"));
}

/** Wszystkie trójki parami różnych elementów. */
export function triples<T>(list: readonly T[], distinct: (a: T, b: T) => boolean): [T, T, T][] {
  const found: [T, T, T][] = [];
  list.forEach((a, i) => {
    list.forEach((b, j) => {
      if (j <= i || !distinct(a, b)) return;
      list.forEach((c, k) => {
        if (k > j && distinct(a, c) && distinct(b, c)) found.push([a, b, c]);
      });
    });
  });
  return found;
}
