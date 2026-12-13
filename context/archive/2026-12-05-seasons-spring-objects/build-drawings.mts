// Builds mockup-drawings.json (GH 562 spring objects) from hand-drawn full-width pictures.
// Usage (from the repo root): node --experimental-strip-types context/changes/seasons-spring-objects/build-drawings.mts
// Each size is drawn at full width so the symmetry is visible; the script checks the mirror and keeps the left half.
// A part is a list of variants; a variant lists only the rows it touches ({row: full-width line}). The cells of every
// variant of a part leave the base, so base and parts never share a cell. Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

type Rows = Record<number, string>;
interface SizeArt {
  base: string[];
  parts: Record<string, Rows[]>;
}
interface ObjectArt {
  id: string;
  name: string;
  categories: string[];
  holeColor: string | null;
  sizes: Partial<Record<"half4" | "half6" | "half9", SizeArt>>;
}

const DIMS = { half4: { w: 4, h: 12 }, half6: { w: 6, h: 15 }, half9: { w: 9, h: 24 } } as const;

// Lines are written as left halves (w cells, the last column touches the axis).
const rep = (n: number, line: string): string[] => Array.from({ length: n }, () => line);
/** Rows of a variant starting at `from`: rows(3, a, b) is {3: a, 4: b}. */
const rows = (from: number, ...lines: string[]): Rows => Object.fromEntries(lines.map((line, i) => [from + i, line]));
const join = (...parts: Rows[]): Rows => Object.assign({}, ...parts) as Rows;
const E4 = "....";
const E6 = "......";
const E9 = ".........";

const ART: ObjectArt[] = [
  {
    id: "pisanka",
    name: "pisanka",
    categories: ["wiosna"],
    holeColor: null,
    sizes: {
      half4: {
        base: [E4, E4, E4, ".bbb", "bbbb", E4, E4, "bbbb", "bbbb", E4, E4, E4],
        parts: {
          top: [rows(1, "...b", "..bb"), rows(1, "..bb", ".bbb")],
          band: [rows(5, "rrrr", "rrrr"), rows(5, "yyyy", "yyyy"), rows(5, "gggg", "gggg")],
          bottom: [rows(9, ".bbb", "..bb"), rows(9, ".bbb", ".bbb")],
        },
      },
      half6: {
        base: [E6, E6, E6, E6, ".bbbbb", "bbbbbb", E6, E6, E6, E6, E6, E6, E6, E6, E6],
        parts: {
          top: [rows(1, "....bb", "...bbb", "..bbbb"), rows(1, "...bbb", "..bbbb", ".bbbbb")],
          band: [rows(6, "rrrrrr", "bbbbbb", "rrrrrr"), rows(6, "yyyyyy", "rrrrrr", "yyyyyy"), rows(6, "gggggg", "yyyyyy", "gggggg")],
          bottom: [
            rows(9, "bybyby", "bbbbbb", ".bbbbb", "..bbbb", "...bbb"),
            rows(9, "bbbbbb", "ybybyb", ".bbbbb", ".bbbbb", "..bbbb"),
            rows(9, "bybyby", "bbbbbb", ".bbbbb", ".bbbbb", "..bbbb"),
          ],
        },
      },
      half9: {
        base: [E9, E9, E9, E9, E9, E9, ".bbbbbbbb", ".bbbbbbbb", E9, E9, E9, E9, E9, E9, "bbbbbbbbb", "bbbbbbbbb", "bbbbbbbbb", E9, E9, E9, E9, E9, E9, E9],
        parts: {
          top: [
            rows(1, ".......bb", "....bbbbb", "...bbbbbb", "..bbbbbbb", ".bbbbbbbb"),
            rows(1, "......bbb", "...bbbbbb", "..bbbbbbb", ".bbbbbbbb", ".bbbbbbbb"),
          ],
          band: [
            rows(8, "rrrrrrrrr", "rrrrrrrrr", "yyyyyyyyy", "yyyyyyyyy", "rrrrrrrrr", "rrrrrrrrr"),
            rows(8, "ooooooooo", "ooooooooo", "bbbbbbbbb", "bbbbbbbbb", "ooooooooo", "ooooooooo"),
            rows(8, "ryryryryr", "yryryryry", "ryryryryr", "yryryryry", "ryryryryr", "yryryryry"),
          ],
          bottom: [
            rows(17, ".bbbbbbbb", ".bbbbbbbb", "..bbbbbbb", "...bbbbbb", "....bbbbb"),
            rows(17, ".bbbbbbbb", ".bbbbbbbb", ".bbbbbbbb", "..bbbbbbb", "....bbbbb"),
          ],
        },
      },
    },
  },
  {
    id: "krokus",
    name: "krokus",
    categories: ["wiosna"],
    holeColor: null,
    sizes: {
      half4: {
        base: [E4, E4, E4, E4, E4, "...g", "...g", "...g", "...g", "gggg", E4, E4],
        parts: {
          petals: [rows(1, "..bb", ".bb.", ".bb.", "..bb"), rows(1, "..bb", "bbb.", "bbb.", ".bbb")],
          stamen: [rows(2, "...o", "...o"), rows(2, "...y", "...o"), rows(2, "...y", "...y")],
          leaves: [rows(6, "g...", "g...", "gg.."), rows(6, ".g..", "gg..", "gg..")],
        },
      },
      half6: {
        base: [E6, E6, E6, E6, E6, E6, E6, ".....g", ".....g", ".....g", ".....g", ".....g", ".....g", "gggggg", E6],
        parts: {
          petals: [
            rows(1, "....bb", "..bbb.", ".bbbb.", ".bbbb.", ".bbbbb", "..bbbb"),
            rows(1, "...bbb", ".bbbb.", "bbbbb.", "bbbbb.", ".bbbbb", "..bbbb"),
          ],
          stamen: [rows(2, ".....o", ".....o", ".....o"), rows(2, ".....y", ".....o", ".....o"), rows(2, ".....y", ".....y", ".....y")],
          leaves: [rows(8, "g.....", "g.....", "gg....", "gg....", "ggggg."), rows(9, ".g....", ".g....", "gg....", "gggg..")],
        },
      },
      half9: {
        base: [
          E9, E9, E9, E9, E9, E9, E9, E9, E9, E9, E9, E9,
          "........g", "........g", "........g", "........g", "........g", "........g", "........g", "........g", "........g",
          "ggggggggg", E9, E9,
        ],
        parts: {
          petals: [
            rows(1, ".......bb", "....bbbbb", "...bbbbb.", "..bbbbbb.", "..bbbbbb.", "..bbbbbb.", "...bbbbb.", "....bbbb.", ".....bbbb", "......bbb", ".......bb"),
            rows(1, "......bbb", "...bbbbbb", "..bbbbbb.", ".bbbbbbb.", ".bbbbbbb.", ".bbbbbbb.", "..bbbbbb.", "...bbbbb.", ".....bbbb", "......bbb", ".......bb"),
          ],
          stamen: [
            rows(3, "........o", "........o", "........o", "........o", "........o", "........o"),
            rows(3, "........y", "........o", "........o", "........o", "........o", "........y"),
            rows(3, "........y", "........y", "........y", "........y", "........y", "........y"),
          ],
          leaves: [
            rows(13, "g........", "g........", "gg.......", "gg.......", "ggg......", "ggg......", "gggg.....", "ggggg...."),
            rows(14, ".g.......", ".g.......", "gg.......", "gg.......", "ggg......", "ggg......", "gggg....."),
          ],
        },
      },
    },
  },
  {
    id: "stokrotka",
    name: "stokrotka",
    categories: ["wiosna"],
    holeColor: null,
    sizes: {
      half4: {
        base: [E4, E4, "..yy", "..yy", E4, E4, "...g", "...g", "...g", "...g", "...g", E4],
        parts: {
          petals: [
            rows(0, "...s", ".sss", "ss..", "ss..", ".sss", "...s"),
            rows(0, "...s", "ssss", "ss..", "ss..", "ssss", "...s"),
          ],
          leaves: [rows(8, "g...", "ggg."), rows(8, ".g..", "ggg."), rows(8, "gg..", "ggg.")],
        },
      },
      half6: {
        base: [E6, E6, E6, E6, E6, E6, E6, E6, E6, ".....g", ".....g", ".....g", ".....g", ".....g", E6],
        parts: {
          petals: [
            rows(0, ".....s", "..ssss", ".sss..", "sss...", "sss...", "sss...", ".sss..", "..ssss", ".....s"),
            rows(0, "....ss", ".sssss", "ssss..", "sss...", "sss...", "sss...", "ssss..", ".sssss", "....ss"),
          ],
          center: [
            rows(2, "....yy", "...yyy", "...yyy", "...yyy", "....yy"),
            rows(2, "....yy", "...oyy", "...ooy", "...oyy", "....yy"),
          ],
          leaves: [rows(10, "g.....", "gg....", "ggggg."), rows(11, ".g....", "ggggg.")],
        },
      },
      half9: {
        base: [
          E9, E9, E9, E9, E9, E9, E9, E9, E9, E9, E9, E9, E9, E9, E9,
          "........g", "........g", "........g", "........g", "........g", "........g", "........g", "........g", E9,
        ],
        parts: {
          petals: [
            rows(0, "........s", "..sssssss", ".ssssssss", "sssss....", ...rep(7, "ssss....."), "sssss....", ".ssssssss", "..sssssss", "........s"),
            rows(0, "........s", "....sssss", "..sssssss", ".ssss....", ...rep(7, "ssss....."), ".ssss....", "..sssssss", "....sssss", "........s"),
          ],
          center: [
            rows(3, ".....yyyy", ...rep(7, "....yyyyy"), ".....yyyy"),
            rows(3, ".....yyyy", "....yyyyy", "....yyyyy", "....yoooo", "....yoooo", "....yoooo", "....yyyyy", "....yyyyy", ".....yyyy"),
          ],
          leaves: [
            rows(17, "..ggg....", "..gggg...", "...ggggg.", "....gggg."),
            rows(18, ".ggg.....", "..gggg...", "...ggggg."),
          ],
        },
      },
    },
  },
  {
    id: "ul",
    name: "ul",
    categories: ["wiosna"],
    holeColor: null,
    sizes: {
      half4: {
        base: [E4, E4, E4, ".yyy", E4, "yyyy", "yyyy", E4, "yy..", "yy..", "nnnn", E4],
        parts: {
          top: [rows(1, "...y", "..yy"), rows(1, "..yy", ".yyy")],
          bands: [join(rows(4, ".nnn"), rows(7, "nnnn")), join(rows(4, ".ooo"), rows(7, "oooo"))],
          entrance: [rows(8, "..yk", "..yk"), rows(8, "..kk", "..yk"), rows(8, "..yk", "..kk")],
        },
      },
      half6: {
        base: [E6, E6, E6, E6, "..yyyy", E6, ".yyyyy", ".yyyyy", ".yyyyy", E6, "yyyyyy", "yyy...", "yyy...", "nnnnnn", E6],
        parts: {
          top: [rows(1, ".....y", "....yy", "...yyy"), rows(1, "....yy", "...yyy", "..yyyy")],
          bands: [join(rows(5, "..nnnn"), rows(9, ".nnnnn")), join(rows(5, "..oooo"), rows(9, ".ooooo"))],
          entrance: [rows(11, "...ykk", "...ykk"), rows(11, "...kkk", "...kkk"), rows(11, "...yyk", "...ykk")],
        },
      },
      half9: {
        base: [
          E9, E9, E9, E9, E9, "....yyyyy", E9, "..yyyyyyy", "..yyyyyyy", "..yyyyyyy", "..yyyyyyy", E9,
          ".yyyyyyyy", ".yyyyyyyy", ".yyyyyyyy", ".yyyyyyyy", E9, "yyyyyyyyy", "yyyyyyyyy", "yyyyyy...", "yyyyyy...", "yyyyyy...", "nnnnnnnnn", E9,
        ],
        parts: {
          top: [
            rows(1, "........y", ".......yy", "......yyy", ".....yyyy"),
            rows(1, ".......yy", "......yyy", ".....yyyy", "....yyyyy"),
          ],
          bands: [
            join(rows(6, "...nnnnnn"), rows(11, "..nnnnnnn"), rows(16, ".nnnnnnnn")),
            join(rows(6, "...oooooo"), rows(11, "..ooooooo"), rows(16, ".oooooooo")),
          ],
          entrance: [
            rows(19, "......kkk", "......kkk", "......kkk"),
            rows(19, "......ykk", "......ykk", "......ykk"),
            rows(19, "......yyk", "......kkk", "......kkk"),
          ],
        },
      },
    },
  },
];

// A line of exactly w cells is already the left half (used for the big 9×24 size, where full lines are long).
function leftHalf(line: string, w: number, where: string): string {
  if (line.length === w) return line;
  if (line.length !== 2 * w) throw new Error(`${where}: line "${line}" is not ${w} or ${2 * w} wide`);
  const left = line.slice(0, w);
  const right = line.slice(w);
  if ([...left].reverse().join("") !== right) throw new Error(`${where}: line "${line}" is not symmetric`);
  return left;
}

// Pisanka: one part "egg" holds every combination of outline (top and bottom shape) and paint scheme, so each variant
// repaints the whole egg. Schemes are functions of the row and the column counted from the outer edge.
type Paint = (r: number, c: number) => string;
const EGG_SCHEMES: Paint[] = [
  (r) => (Math.floor(r / 2) % 2 === 0 ? "r" : "y"), // red with yellow stripes
  (r, c) => (r % 2 === 0 && c % 2 === 0 ? "o" : "b"), // blue with orange dots
  (r, c) => ((r % 4 === 1 && c % 2 === 0) || (r % 4 === 2 && c % 2 === 1) ? "y" : "g"), // green with a yellow zigzag
  (r, c) => (r % 6 === 2 ? "r" : r % 6 === 4 && c % 2 === 0 ? "b" : "y"), // yellow with a red band and blue dots
  (r, c) => (r % 6 === 2 ? "b" : r % 6 === 4 && c % 2 === 0 ? "y" : "o"), // orange with a blue band and yellow dots
  (r, c) => (r % 6 === 2 ? "y" : r % 6 === 4 && c % 2 === 0 ? "g" : "r"), // red with a yellow band and green dots
  (r, c) => (r % 6 === 2 ? "r" : r % 6 === 4 && c % 2 === 0 ? "y" : "g"), // green with a red band and yellow dots
  (r, c) => (r % 6 === 2 ? "y" : r % 6 === 4 && c % 2 === 0 ? "r" : "b"), // blue with a yellow band and red dots
  (r, c) => (r % 6 === 2 ? "r" : r % 6 === 4 ? (c % 2 === 0 ? "g" : "y") : r % 6 === 0 && c % 2 === 1 ? "b" : "y"), // yellow with a red band, green dashes and blue dots
  (r, c) => ((r + c) % 4 === 0 || (r - c + 8) % 4 === 0 ? "y" : "o"), // orange with a yellow lattice
];
function eggArt(size: SizeArt, height: number): SizeArt {
  const width = size.base[0].length;
  const masks: string[][] = [];
  for (const top of size.parts.top) {
    for (const bottom of size.parts.bottom) {
      const grid = size.base.map((line) => [...line]);
      for (const variant of [top, bottom, size.parts.band[0]]) {
        for (const [row, line] of Object.entries(variant)) {
          [...line].forEach((ch, col) => {
            if (ch !== ".") grid[Number(row)][col] = "x";
          });
        }
      }
      const mask = grid.map((line) => line.join(""));
      if (!masks.some((known) => known.join() === mask.join())) masks.push(mask);
    }
  }
  const variants = EGG_SCHEMES.flatMap((paint) =>
    masks.map((mask) =>
      Object.fromEntries(mask.map((line, r) => [r, [...line].map((ch, c) => (ch === "." ? "." : paint(r, c))).join("")])),
    ),
  );
  return { base: Array.from({ length: height }, () => ".".repeat(width)), parts: { egg: variants } };
}
const egg = ART.find((art) => art.id === "pisanka");
if (egg) {
  for (const key of Object.keys(egg.sizes) as (keyof typeof DIMS)[]) {
    const size = egg.sizes[key];
    if (size) egg.sizes[key] = eggArt(size, DIMS[key].h);
  }
}

const objects = ART.map((art) => ({
  id: art.id,
  name: art.name,
  categories: art.categories,
  holeColor: art.holeColor,
  sizes: Object.fromEntries(
    Object.entries(art.sizes).map(([key, size]) => {
      const { w, h } = DIMS[key as keyof typeof DIMS];
      if (size.base.length !== h) throw new Error(`${art.id} ${key}: ${size.base.length} rows, expected ${h}`);
      const base = size.base.map((line, row) => [...leftHalf(line, w, `${art.id} ${key} base row ${row}`)]);
      const parts = Object.entries(size.parts).map(([id, variants]) => {
        const lines = variants.map((rows, index) => {
          const grid = Array.from({ length: h }, () => ".".repeat(w));
          for (const [row, line] of Object.entries(rows)) {
            grid[Number(row)] = leftHalf(line, w, `${art.id} ${key} ${id}[${index}] row ${row}`);
          }
          return grid;
        });
        for (const grid of lines)
          grid.forEach((line, row) => {
            [...line].forEach((ch, col) => {
              if (ch !== ".") base[row][col] = ".";
            });
          });
        return { id, variants: lines.map((grid) => ({ lines: grid })) };
      });
      return [key, { width: w, height: h, base: base.map((row) => row.join("")), parts }];
    }),
  ),
}));

const here = import.meta.dirname;
const shapesPath = nodePath.join(here, "shapes.json");
const shapes = fs.existsSync(shapesPath) ? (JSON.parse(fs.readFileSync(shapesPath, "utf8")) as object) : {};
fs.writeFileSync(
  nodePath.join(here, "mockup-drawings.json"),
  JSON.stringify({ approved: true, note: "GH 562 spring mockup, hand-drawn in build-drawings.mts, draft for approval", objects, shapes }, null, 1),
);
console.log("written", objects.length, "objects");
