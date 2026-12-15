// Builds shapes.json (silhouettes, '#') and shapes-colored.json (GH 563, Lato dictation shapes): żaglówka, wiaderko z łopatką,
// flaming, krab. Run (then run build-drawings.mts, which copies shapes.json into mockup-drawings.json):
//   node --experimental-strip-types context/changes/gh563-lato/build-shapes.mts
// Rows are full-width pictures (8, 12 and 18 columns for lat5, lat6, lat7). A '.' inside the shape is a hole (detail left white).
// A shape must be asymmetric (the mirror is the second card), one piece without corner touches, and have no thin parts.
// The bucket is drawn only for lat6 and lat7 (in 8 columns a handle arc and a spade do not read); the sailboat, the flamingo and
// the crab for all three levels. Iteration 3 dropped the bicycle and the shell and redrew the bucket (a whole handle arc, a
// symmetric spade); the sailboat and the crab are unchanged since iteration 1, the flamingo since iteration 2.
// Adapted from context/changes/seasons-spring-more-objects/build-shapes.mts. Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

interface Shape {
  name: string;
  categories: string[];
  levels: Record<string, { rows: string[] }>;
}
const WIDTH: Record<string, number> = { lat5: 8, lat6: 12, lat7: 18 };
/** Rows of the dictation grid; a shape keeps a free ring, so it is at most 2 rows (and 2 columns) smaller. */
const HEIGHT: Record<string, number> = { lat5: 14, lat6: 17, lat7: 26 };

/** Doubles every cell (2 by 2); lat7 pictures that are simple enough are the lat5 drawing at twice the size. */
const scale2 = (rows: readonly string[]): string[] =>
  rows.flatMap((row) => {
    const wide = [...row].map((ch) => ch + ch).join("");
    return [wide, wide];
  });
/** One row of width w from segments [from, to, letter]. */
type Seg = [number, number, string];
const line =
  (w: number) =>
  (...segs: Seg[]): string => {
    const cells = Array.from({ length: w }, () => ".");
    for (const [from, to, letter] of segs) for (let col = from; col <= to; col += 1) cells[col] = letter;
    return cells.join("");
  };

// ---------- żaglówka: mast, one big sail to the right of it, hull ----------
const SAILBOAT_5 = [
  "...n....",
  "...nb...",
  "...nbb..",
  "...nbbb.",
  "...nbbbb",
  "...nbbbb",
  "rrrrrrrr",
  ".rrrrrr.",
  "..rrrr..",
];
/** Mast on column m, a sail that widens to `max` cells over `rows` rows, then a hull of the given spans. */
function sailboat(width: number, m: number, rows: number, max: number, hull: [number, number][]): string[] {
  const r = line(width);
  const out = [r([m, m, "n"])];
  for (let row = 1; row <= rows; row += 1) out.push(r([m, m, "n"], [m + 1, m + Math.min(max, Math.ceil((row * max) / (rows - 1))), "b"]));
  for (const [from, to] of hull) out.push(r([from, to, "r"]));
  return out;
}
const SAILBOAT_6 = sailboat(12, 3, 10, 8, [[0, 11], [1, 10], [2, 9], [3, 8]]);
const SAILBOAT_7 = sailboat(18, 5, 18, 12, [[0, 17], [1, 16], [3, 14], [5, 12]]);

// ---------- wiaderko z łopatką: a bucket narrowing to the bottom, its rim sticking out, a whole handle arc fixed to the rim on both
// sides, a spade standing beside it (vertical handle with a T grip, the blade symmetric about the handle) ----------
// The dictation child draws the outline with the holes filled: the inside of the handle fills in, and the outline keeps the whole
// arc on top of the rim, with the rim sticking out one cell on both sides of it.
const BUCKET_6 = [
  "...kkk..nnnn",
  "..kk.kk..nn.",
  "..k...k..nn.",
  "bbbbbbbbbnn.",
  ".yyyyyyy.nn.",
  ".rrrrrrryyyy",
  ".rrrrrrryyyy",
  "..rrrrr.yyyy",
  "..rrrrr.yyyy",
  "..rrrrr..yy.",
];
const BUCKET_7 = [
  "....kkkk..........",
  "...kkkkkk.........",
  "..kkk..kkk........",
  "..kk....kk..nnnn..",
  "..kk....kk...nn...",
  "bbbbbbbbbbbb.nn...",
  ".rrrrrrrrrr..nn...",
  ".yyyyyyyyyy..nn...",
  ".rrrrrrrrrryyyyyy.",
  ".rrrrrrrrrryyyyyy.",
  ".rrrrrrrrrryyyyyy.",
  "..rrrrrrrr.yyyyyy.",
  "..rrrrrrrr..yyyy..",
  "..rrrrrrrr...yy...",
  "..rrrrrrrr........",
];

// ---------- flaming: standing on one leg, the other folded into a "4"; S-shaped neck, head with a bent beak ----------
const FLAMINGO_5 = [
  "...rrr..",
  "...rkryy",
  "...rr..k",
  "..rr....",
  "..rr....",
  "...rr...",
  ".rrrrrr.",
  "rrrrrrr.",
  ".rrrrr..",
  "....rr..",
  "....rr..",
  "...rrrr.",
];
const FLAMINGO_6 = [
  ".....rrr....",
  "....rrkryy..",
  "....rr...kk.",
  "...rr.......",
  "...rr.......",
  "....rr......",
  ".....rr.....",
  "...rrrrrr...",
  "rrrrrrrrrr..",
  ".rrrrrrrrr..",
  "...rrrrrr...",
  "...rr.rr....",
  "....rrrr....",
  "......rr....",
  "......rrrr..",
];
const FLAMINGO_7 = [
  ".........rrrr.....",
  "........rrkrryyy..",
  "........rrrr..kk..",
  ".......rrr....kk..",
  "......rrr.........",
  "......rrr.........",
  "......rrr.........",
  ".......rrr........",
  "........rrr.......",
  ".........rrr......",
  "......rrrrrrr.....",
  "...rrrrrrrrrrr....",
  "rrrrrrrrrrrrrr....",
  ".rrrrrrrrrrrrr....",
  "...rrrrrrrrrr.....",
  ".....rrrrrrr......",
  ".....rr..rr.......",
  "......rr.rr.......",
  ".......rrrr.......",
  "........rrr.......",
  ".........rr.......",
  ".........rr.......",
  ".........rr.......",
  ".........rrrrr....",
];

// ---------- krab: front view, big claw raised on the left, small one on the right, six legs ----------
const CRAB_5 = [
  "r.r.....",
  "rrr...r.",
  ".r....r.",
  ".rrrrrr.",
  "rrrrrrrr",
  "rrrrrrrr",
  "r.r..r.r",
  "r.r..r.r",
];
const CRAB_6 = [
  "rr.rr.......",
  "rrrrr....r.r",
  ".rrr.....rrr",
  "..r......r..",
  ".rrrrrrrrrr.",
  "rrrrrrrrrrrr",
  "rrrrrrrrrrrr",
  "r.r.r..r.r.r",
  "r.r.r..r.r.r",
];

const shapes: Record<string, Shape> = {
  zaglowka: { name: "żaglówka", categories: ["lato", "kosmos"], levels: { lat5: { rows: SAILBOAT_5 }, lat6: { rows: SAILBOAT_6 }, lat7: { rows: SAILBOAT_7 } } },
  wiaderko: { name: "wiaderko z łopatką", categories: ["lato"], levels: { lat6: { rows: BUCKET_6 }, lat7: { rows: BUCKET_7 } } },
  flaming: { name: "flaming", categories: ["lato", "zwierzeta"], levels: { lat5: { rows: FLAMINGO_5 }, lat6: { rows: FLAMINGO_6 }, lat7: { rows: FLAMINGO_7 } } },
  krab: { name: "krab", categories: ["lato", "zwierzeta"], levels: { lat5: { rows: CRAB_5 }, lat6: { rows: CRAB_6 }, lat7: { rows: scale2(CRAB_5) } } },
};

for (const [id, shape] of Object.entries(shapes)) {
  for (const [level, { rows }] of Object.entries(shape.levels)) {
    if (rows.length > HEIGHT[level] - 2) throw new Error(`${id} ${level}: ${rows.length} rows, at most ${HEIGHT[level] - 2}`);
    rows.forEach((row, i) => {
      if (row.length > WIDTH[level]) throw new Error(`${id} ${level} row ${i}: "${row}" is ${row.length} wide, at most ${WIDTH[level]}`);
    });
    // Pad every row to the level width (the drawing is left-aligned in its own bounding box in the checks and previews).
    shape.levels[level].rows = rows.map((row) => row.padEnd(Math.max(...rows.map((text) => text.length)), "."));
  }
}
fs.writeFileSync(nodePath.join(import.meta.dirname, "shapes-colored.json"), JSON.stringify(shapes, null, 1));
const mono = JSON.parse(JSON.stringify(shapes)) as Record<string, Shape>;
for (const shape of Object.values(mono)) {
  for (const level of Object.values(shape.levels)) level.rows = level.rows.map((row) => row.replace(/[^.]/g, "#"));
}
fs.writeFileSync(nodePath.join(import.meta.dirname, "shapes.json"), JSON.stringify(mono, null, 1));
console.log("written", Object.keys(shapes).length, "shapes");
