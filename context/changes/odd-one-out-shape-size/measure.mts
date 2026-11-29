// Mierzy obwiednie kształtów SUDOKU_SHAPES_4 z sudokuShapePath (jednostka 100, środek 0,0). Z katalogu repo:
// node --experimental-strip-types context/changes/odd-one-out-shape-size/measure.mts
import { pathPolylines } from "../../../src/lib/shadows/raster.ts";
import { SUDOKU_SHAPE_NAMES, sudokuShapePath, type SudokuShapeId } from "../../../src/lib/sudoku/shapes.ts";

for (const id of Object.keys(SUDOKU_SHAPE_NAMES) as SudokuShapeId[]) {
  const points = pathPolylines(sudokuShapePath(id, 0, 0, 100)).flat();
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  console.log(id, width.toFixed(1), height.toFixed(1), "cy", ((Math.max(...ys) + Math.min(...ys)) / 2).toFixed(1));
}
