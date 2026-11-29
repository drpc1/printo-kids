// Rysuje rząd kształtów przed i po wyrównaniu (duże i małe, poziom trudny, 0,72) do compare.svg.
// Z katalogu repo: node --experimental-strip-types context/changes/odd-one-out-shape-size/compare.mts
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { shapeDrawSize } from "../../../src/lib/odd-one-out/layout.ts";
import { SUDOKU_SHAPES_4, sudokuShapePath } from "../../../src/lib/sudoku/shapes.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const UNIT = 40;
const SMALL = 0.72;
const parts: string[] = [];
for (const [row, fixed] of [
  [0, false],
  [1, true],
] as const) {
  parts.push(
    `<text x="4" y="${row * 60 + 12}" font-family="Arial" font-size="8">${fixed ? "po" : "przed"}</text>`,
  );
  const shapes = [...SUDOKU_SHAPES_4, "cross"] as const;
  shapes.forEach((shape, index) => {
    const small = index === shapes.length - 1;
    const unit = UNIT * (small ? SMALL : 1);
    const size = fixed ? shapeDrawSize(shape, unit) : unit;
    parts.push(
      `<path d="${sudokuShapePath(shape, 30 + index * 45, row * 60 + 35, size)}" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/>`,
    );
  });
}
writeFileSync(
  resolve(OUT, "compare.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" width="330" height="125" viewBox="0 0 330 125"><rect width="330" height="125" fill="#fff"/>${parts.join("")}</svg>`,
);
