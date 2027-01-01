// How "Brakujący element" measures pieces of one picture: is a piece almost empty, do two pieces differ, does a wrong
// piece fit the hole, is it a mirror image of the right one. Pure functions on pixels; `scripts/missing-piece-table.mjs`
// runs them on the PNG files and writes the answers to pieces.data.ts, which is all the card reads.
//
// Everything counts on integers, so every computer gets the same table. After a change here run
// `npm run missing-piece:table`.

/** Fields per side of the picture. */
export type Grid = 3 | 4;

export interface Cell {
  col: number;
  row: number;
}

export const sameCell = (a: Cell, b: Cell): boolean => a.col === b.col && a.row === b.row;

/** The fields of a grid, row by row. */
export const cellsOf = (grid: Grid): Cell[] =>
  Array.from({ length: grid * grid }, (_, index) => ({ col: index % grid, row: Math.floor(index / grid) }));

/** The approved limits (`context/changes/missing-piece/plan.md`, „Ustalenia z fazy 1”): a change of one is a decision, not a fix. */
export const LIMITS = {
  /** Least share of a field that the drawing takes. */
  ink: 0.25,
  /** Least difference of any two pieces of a puzzle. */
  difference: 0.12,
  /** Least mismatch of the edge of a wrong piece when it may slide by 3% of the picture. */
  misfit: 0.09,
  /** By how much that edge must be worse than the edge of the right piece when it may slide by 1%. */
  misfitLead: 0.045,
  /** Least difference of a wrong piece from the mirror image of the right one. */
  mirror: 0.12,
} as const;

/** Side of a measured picture in pixels; divisible by both grids. */
export const PICTURE_PIXELS = 96;
/** How far an edge may slide, in pixels of the measured picture: about 3% and 1% of its side. */
const WIDE_SLIDE = 3;
const NARROW_SLIDE = 1;
const N = PICTURE_PIXELS;
const CHANNELS = 3;
const MAX_GAP = 3 * 255;

/** In color, and in gray, which is what a black-and-white printer leaves. */
export type Mode = "color" | "gray";
const MODES: readonly Mode[] = ["color", "gray"];

/** A picture square scaled to 96×96, three bytes per pixel; `gray` repeats the brightness three times. */
export type PicturePixels = Readonly<Record<Mode, Uint8Array>>;

/** A square of a PNG, in its pixels; it may reach past the PNG. */
export interface PixelSquare {
  left: number;
  top: number;
  side: number;
}

/** Scales a square of an RGBA image (`width` pixels per side) on a white page to `size`×`size` by area averages. */
export function scaleSquare(rgba: Uint8Array, width: number, square: PixelSquare, size: number = N): Uint8Array {
  const { left, top, side } = square;
  const out = new Uint8Array(size * size * CHANNELS);
  // In units of 1/size of a source pixel, source pixel i covers [i·size, (i+1)·size) and result pixel j [j·side, (j+1)·side).
  const spans = Array.from({ length: size }, (_, j) => {
    const first = Math.floor((j * side) / size);
    const weights: number[] = [];
    for (let i = first; i * size < (j + 1) * side; i++) {
      weights.push(Math.min((i + 1) * size, (j + 1) * side) - Math.max(i * size, j * side));
    }
    return { first, weights };
  });
  // Rows first, then columns: the sums are whole numbers, so this equals a single pass.
  const rows = new Float64Array(side * size * CHANNELS);
  const line = new Float64Array(side * CHANNELS);
  for (let y = 0; y < side; y++) {
    const sourceY = y + top;
    for (let x = 0; x < side; x++) {
      const sourceX = x + left;
      const inside = sourceX >= 0 && sourceX < width && sourceY >= 0 && sourceY < width;
      const i = (sourceY * width + sourceX) * 4;
      for (let c = 0; c < CHANNELS; c++) {
        line[x * CHANNELS + c] = inside ? rgba[i + c] * rgba[i + 3] + 255 * (255 - rgba[i + 3]) : 255 * 255;
      }
    }
    for (let x = 0; x < size; x++) {
      const { first, weights } = spans[x];
      for (let c = 0; c < CHANNELS; c++) {
        let sum = 0;
        for (let k = 0; k < weights.length; k++) sum += weights[k] * line[(first + k) * CHANNELS + c];
        rows[(y * size + x) * CHANNELS + c] = sum;
      }
    }
  }
  const total = side * side * 255;
  for (let y = 0; y < size; y++) {
    const { first, weights } = spans[y];
    for (let i = 0; i < size * CHANNELS; i++) {
      let sum = 0;
      for (let k = 0; k < weights.length; k++) sum += rows[(first + k) * size * CHANNELS + i] * weights[k];
      out[y * size * CHANNELS + i] = Math.floor((2 * sum + total) / (2 * total));
    }
  }
  return out;
}

export function grayOf(color: Uint8Array): Uint8Array {
  const gray = new Uint8Array(color.length);
  for (let i = 0; i < color.length; i += CHANNELS) {
    const brightness = Math.floor((299 * color[i] + 587 * color[i + 1] + 114 * color[i + 2] + 500) / 1000);
    gray.fill(brightness, i, i + CHANNELS);
  }
  return gray;
}

const at = (x: number, y: number): number => (y * N + x) * CHANNELS;

const gapBetween = (pixels: Uint8Array, i: number, j: number): number =>
  Math.abs(pixels[i] - pixels[j]) + Math.abs(pixels[i + 1] - pixels[j + 1]) + Math.abs(pixels[i + 2] - pixels[j + 2]);

/** Share of the field taken by the drawing, 0…1; almost white pixels are page. */
export function inkShare(picture: PicturePixels, grid: Grid, cell: Cell): number {
  const t = N / grid;
  const { color } = picture;
  let inked = 0;
  for (let y = 0; y < t; y++) {
    for (let x = 0; x < t; x++) {
      const i = at(cell.col * t + x, cell.row * t + y);
      if (color[i] + color[i + 1] + color[i + 2] <= 701) inked++;
    }
  }
  return inked / (t * t);
}

function meanDifference(picture: PicturePixels, grid: Grid, a: Cell, b: Cell, mode: Mode, mirrored: boolean): number {
  const t = N / grid;
  const pixels = picture[mode];
  let sum = 0;
  for (let y = 0; y < t; y++) {
    for (let x = 0; x < t; x++) {
      const other = mirrored ? t - 1 - x : x;
      sum += gapBetween(pixels, at(a.col * t + x, a.row * t + y), at(b.col * t + other, b.row * t + y));
    }
  }
  return sum / (t * t * MAX_GAP);
}

/** Mean difference of two pieces, 0…1. */
export const pieceDifference = (picture: PicturePixels, grid: Grid, a: Cell, b: Cell, mode: Mode): number =>
  meanDifference(picture, grid, a, b, mode, false);

/** Mean difference of one piece and the mirror image of the other, 0…1; the order does not matter. */
export const mirrorDifference = (picture: PicturePixels, grid: Grid, a: Cell, b: Cell, mode: Mode): number =>
  meanDifference(picture, grid, a, b, mode, true);

/**
 * How badly the edge of a piece continues the picture around a hole, 0…1, over the sides where the hole touches the
 * picture. Each pixel next to the hole is compared with the best pixel of the piece's edge within `slide` pixels.
 */
export function edgeMisfit(
  picture: PicturePixels,
  grid: Grid,
  hole: Cell,
  piece: Cell,
  mode: Mode,
  slide: number,
): number {
  const t = N / grid;
  const pixels = picture[mode];
  const [holeX, holeY, pieceX, pieceY] = [hole.col * t, hole.row * t, piece.col * t, piece.row * t];
  let sum = 0;
  let sides = 0;
  /** From the first pixel outside the hole and the first of the piece's edge, `step` apart along the side. */
  const addSide = (outside: number, inside: number, step: number): void => {
    for (let k = 0; k < t; k++) {
      let best = MAX_GAP;
      const last = Math.min(t - 1, k + slide);
      for (let m = Math.max(0, k - slide); m <= last; m++) {
        best = Math.min(best, gapBetween(pixels, outside + k * step, inside + m * step));
      }
      sum += best;
    }
    sides++;
  };
  const [along, down] = [at(1, 0), at(0, 1)];
  if (hole.row > 0) addSide(at(holeX, holeY - 1), at(pieceX, pieceY), along);
  if (hole.row < grid - 1) addSide(at(holeX, holeY + t), at(pieceX, pieceY + t - 1), along);
  if (hole.col > 0) addSide(at(holeX - 1, holeY), at(pieceX, pieceY), down);
  if (hole.col < grid - 1) addSide(at(holeX + t, holeY), at(pieceX + t - 1, pieceY), down);
  return sum / (sides * t * MAX_GAP);
}

/** Rule 3: the drawing takes enough of the field. */
export const isInked = (picture: PicturePixels, grid: Grid, cell: Cell): boolean =>
  inkShare(picture, grid, cell) >= LIMITS.ink;

/** Rule 5: two pieces differ enough, in color and in gray. */
export const piecesDiffer = (picture: PicturePixels, grid: Grid, a: Cell, b: Cell): boolean =>
  MODES.every((mode) => pieceDifference(picture, grid, a, b, mode) >= LIMITS.difference);

/** Rule 6: the edge of the piece does not continue the picture around the hole, in color and in gray. */
export const edgeMismatches = (picture: PicturePixels, grid: Grid, hole: Cell, piece: Cell): boolean =>
  MODES.every(
    (mode) =>
      edgeMisfit(picture, grid, hole, piece, mode, WIDE_SLIDE) >= LIMITS.misfit &&
      edgeMisfit(picture, grid, hole, piece, mode, NARROW_SLIDE) -
        edgeMisfit(picture, grid, hole, hole, mode, NARROW_SLIDE) >=
        LIMITS.misfitLead,
  );

/** Rule 7: neither piece is almost the mirror image of the other, in color and in gray. */
export const differsFromMirror = (picture: PicturePixels, grid: Grid, a: Cell, b: Cell): boolean =>
  MODES.every((mode) => mirrorDifference(picture, grid, a, b, mode) >= LIMITS.mirror);
