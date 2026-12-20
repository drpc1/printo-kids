// Mierzy obwiednie 9 kształtów sudoku (jednostka 100). Z korzenia repo: node --experimental-strip-types context/changes/gh555-ksztalty-ktory-nie-pasuje/measure.mts
import { pathPolylines } from "../../../src/lib/shadows/raster.ts";
import { SUDOKU_SHAPES, sudokuShapePath } from "../../../src/lib/sudoku/shapes.ts";
for (const id of SUDOKU_SHAPES) {
  const pts = pathPolylines(sudokuShapePath(id, 0, 0, 100)).flat();
  const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs); const h = Math.max(...ys) - Math.min(...ys);
  console.log(id.padEnd(9), "w", w.toFixed(1), "h", h.toFixed(1), "fill", (88 / Math.max(w, h)).toFixed(3), "cy", ((Math.max(...ys) + Math.min(...ys)) / 2).toFixed(1));
}
