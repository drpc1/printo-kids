import { pick, shuffle } from "../sequence/random.ts";
import type { CountSize } from "./levels.ts";

/** Top left corner of a picture's box, mm, relative to its field. */
export interface CountSpot {
  x: number;
  y: number;
}

/** Moves tried per picture. The grid start alone looks like a table, so this must not drop to zero. */
const SWEEPS = 200;

/** Whether two boxes keep at least `gap` between them, side by side or one above the other. */
export function keepsGap(a: CountSpot & CountSize, b: CountSpot & CountSize, gap: number): boolean {
  const slack = gap - 1e-9;
  return (
    a.x + a.width + slack <= b.x ||
    b.x + b.width + slack <= a.x ||
    a.y + a.height + slack <= b.y ||
    b.y + b.height + slack <= a.y
  );
}

/**
 * Scatters the pictures over the field so that no two are closer than `gap`. They start in random cells of a grid,
 * which is legal by construction, and then each tries many small moves (every fourth a jump anywhere); a move stays
 * only when the box is still inside the field and keeps the gap. So the drawing can never fail by bad luck. Throws
 * only when the grid has fewer cells than there are pictures, which is a mistake in the level table.
 */
export function placeSpots(
  random: () => number,
  sizes: readonly CountSize[],
  field: CountSize,
  gap: number,
): CountSpot[] {
  const side = Math.max(...sizes.map((size) => Math.max(size.width, size.height)));
  const columns = Math.floor((field.width + gap) / (side + gap));
  const rows = Math.floor((field.height + gap) / (side + gap));
  if (columns * rows < sizes.length) {
    throw new Error(`count: ${sizes.length} pictures do not fit ${columns} × ${rows} cells`);
  }
  const cells = shuffle(
    random,
    Array.from({ length: columns * rows }, (_, index) => index),
  );
  const columnStep = (field.width - side) / Math.max(columns - 1, 1);
  const rowStep = (field.height - side) / Math.max(rows - 1, 1);
  const boxes = sizes.map((size, index) => ({
    ...size,
    x: (cells[index] % columns) * columnStep + (side - size.width) / 2,
    y: Math.floor(cells[index] / columns) * rowStep + (side - size.height) / 2,
  }));
  for (let sweep = 0; sweep < SWEEPS; sweep += 1) {
    for (let index = 0; index < boxes.length; index += 1) {
      const box = boxes[index];
      const jump = pick(random, 4) === 0;
      const x = jump ? random() * (field.width - box.width) : box.x + (random() - 0.5) * side;
      const y = jump ? random() * (field.height - box.height) : box.y + (random() - 0.5) * side;
      if (x < 0 || y < 0 || x + box.width > field.width || y + box.height > field.height) continue;
      const next = { ...box, x, y };
      if (boxes.every((other, at) => at === index || keepsGap(next, other, gap))) boxes[index] = next;
    }
  }
  return boxes.map(({ x, y }) => ({ x, y }));
}
