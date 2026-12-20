// Builds mockup-drawings.json (GH 562, more spring objects): chick in a shell, bunny, daffodil, butterfly.
// Usage (from the repo root): node --experimental-strip-types context/changes/seasons-spring-more-objects/build-drawings.mts
// Each line is a LEFT half (w cells, the last column touches the axis); the picture is the half and its mirror.
// A part is a list of variants; a variant lists the rows it touches ({row: line}). Cells of any variant of a part leave the
// base, so every variant of a part must cover the cells that the others draw. Not part of the product build.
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
  sizes: Record<"half4" | "half6" | "half9", SizeArt>;
}
const DIMS = { half4: { w: 4, h: 12 }, half6: { w: 6, h: 15 }, half9: { w: 9, h: 24 } } as const;

type Seg = [number, number, string];
/** One left-half line of width w from segments [from col, to col, letter]. */
const line = (w: number, ...segs: Seg[]): string => {
  const cells = Array.from({ length: w }, () => ".");
  for (const [from, to, letter] of segs) for (let col = from; col <= to; col += 1) cells[col] = letter;
  return cells.join("");
};
/** A line whose filled cells are the last k columns. */
const tail = (w: number, k: number, letter: string): string => line(w, [w - k, w - 1, letter]);
const empty = (w: number): string => ".".repeat(w);
const rows = (from: number, ...lines: string[]): Rows => Object.fromEntries(lines.map((text, i) => [from + i, text]));
const join = (...parts: Rows[]): Rows => Object.assign({}, ...parts) as Rows;
const recolor = (variant: Rows, from: string, to: string): Rows =>
  Object.fromEntries(Object.entries(variant).map(([row, text]) => [row, text.replaceAll(from, to)]));
/** Turns the given [row, col] cells of a variant into holes. */
const punch = (variant: Rows, ...cells: [number, number][]): Rows => {
  const copy: Record<number, string[]> = Object.fromEntries(Object.entries(variant).map(([row, text]) => [row, [...text]]));
  for (const [row, col] of cells) copy[row][col] = ".";
  return Object.fromEntries(Object.entries(copy).map(([row, cells2]) => [row, cells2.join("")]));
};
/** Rows of spans: spans[i] = [from, to] on row start+i, drawn in one letter. */
const spans = (w: number, start: number, list: [number, number][], letter: string): Rows =>
  Object.fromEntries(list.map(([from, to], i) => [start + i, line(w, [from, to, letter])]));

// ---------- kurczak w skorupce ----------
const chick4: SizeArt = {
  base: [
    empty(4), "..yy", ".yyy", ".yyy", ".yyy", ".yyy", ".yyy", "ssss", "ssss", "ssss", ".sss", "..ss",
  ],
  parts: {
    tuft: [{}, { 0: "...y" }, { 0: "..yy" }],
    eyes: [rows(3, ".y.y", ".yy."), rows(3, ".yyy", ".y..")],
    beak: [rows(4, "...o", "...o", "...y"), rows(4, "...y", "...o", "...o")],
    shell: [
      rows(7, "ssss", "ssss", "ssss"),
      rows(7, "ssss", "s.ss", "ssss"),
      rows(7, "ssss", "ss.s", "ssss"),
      rows(7, "ssss", "ssss", "s.ss"),
    ],
  },
};
const chick6: SizeArt = {
  base: [
    empty(6), "....yy", "..yyyy", ".yyyyy", ".yyyyy", ".yyyyy", ".yyyyy", ".yyyyy", "..yyyy",
    "ssssss", "ssssss", "ssssss", ".sssss", "..ssss", "....ss",
  ],
  parts: {
    tuft: [{}, { 0: ".....y" }, { 0: "....yy" }],
    eyes: [rows(4, ".y.yyy", ".yyyy."), rows(4, ".yyyyy", ".yy.y.")],
    beak: [rows(5, ".....y", "....oo", ".....o"), rows(5, ".....o", "....yo", ".....o")],
    shell: [
      rows(9, "ssssss", "ssssss", "ssssss"),
      rows(9, "ssssss", "s.s.s.", "ssssss"),
      rows(9, "s.s.s.", "ssssss", "ssssss"),
      rows(9, "ssssss", "ssssss", "s.s.s."),
    ],
  },
};
const headW9 = (k: number): string => tail(9, k, "y");
const chick9: SizeArt = {
  base: [
    empty(9), headW9(4), headW9(6), headW9(7), headW9(8), headW9(8), headW9(8), headW9(8), headW9(8), headW9(8), headW9(8),
    headW9(7), headW9(7),
    ...Array.from({ length: 7 }, () => tail(9, 9, "s")), tail(9, 8, "s"), tail(9, 7, "s"), tail(9, 6, "s"), tail(9, 4, "s"),
  ],
  parts: {
    tuft: [{}, { 0: "........y" }, { 0: ".......yy" }],
    eyes: [
      rows(5, tail(9, 8, "y"), ".yy..yyyy", ".yy..yyyy", tail(9, 8, "y")),
      rows(5, tail(9, 8, "y"), tail(9, 8, "y"), ".yyyy..yy", ".yyyy..yy"),
    ],
    beak: [
      rows(9, ".......oo", ".......oo", ".......yo", "........y"),
      rows(9, ".......yy", ".......oo", ".......oo", "........o"),
    ],
    shell: [
      rows(13, ...Array.from({ length: 4 }, () => tail(9, 9, "s"))),
      rows(13, tail(9, 9, "s"), tail(9, 9, "s"), "s.s.s.s.s", tail(9, 9, "s")),
      rows(13, "s.s.s.s.s", tail(9, 9, "s"), tail(9, 9, "s"), tail(9, 9, "s")),
      rows(13, tail(9, 9, "s"), tail(9, 9, "s"), tail(9, 9, "s"), "s.s.s.s.s"),
    ],
  },
};

// ---------- zajączek (z przodu) ----------
// Ears, head, body with an egg on the belly, two feet with a gap on the axis.
const bunny4: SizeArt = {
  base: [
    "sss.", "sss.", "sss.", "ssss", "ssss", "ssss", ".sss", ".sss", ".sss", ".sss", ".sss", "sss.",
  ],
  parts: {
    ears: [
      rows(0, ".ss.", "sss.", "sss."),
      rows(0, "sss.", "s.s.", "s.s."),
      rows(0, "ss..", "ss..", "sss."),
    ],
    face: [rows(4, "s.ss", "sssr"), rows(4, "ssss", "s.sr"), rows(4, "s.ss", "ssss")],
    egg: [
      rows(8, ".sss", ".sss"),
      rows(8, ".s..", ".s.."),
      rows(8, ".srr", ".srr"),
      rows(8, ".sbb", ".sbb"),
    ],
  },
};
const bunny6: SizeArt = {
  base: [
    ".ssss.", ".ssss.", ".ssss.", ".ssss.", ".ssss.", ".ssss.", "ssssss", "ssssss", "ssssss", "ssssss", ".sssss",
    "..ssss", "..ssss", "..ssss", ".ssss.",
  ],
  parts: {
    ears: [
      rows(0, "..ss..", ".ssss.", ".ssss.", ".ssss.", ".ssss.", ".ssss."),
      rows(0, ".ssss.", ".ssss.", ".s..s.", ".s..s.", ".ssss.", ".ssss."),
      rows(0, "......", "..ss..", ".ssss.", ".s.ss.", ".s.ss.", ".ssss."),
    ],
    face: [
      rows(7, "ss.sss", "sssss" + "r", "sssss" + "s"),
      rows(7, "sss.ss", "sssssr", "sssssr"),
      rows(7, "ssssss", "ss.ssr", "ss.sss"),
    ],
    egg: [
      rows(11, "..ssss", "..ssss", "..ssss"),
      rows(11, "..ssss", "..sss.", "..ssss"),
      rows(11, "..srrr", "..srrr", "..srrr"),
      rows(11, "..sbbb", "..sbbb", "..sbbb"),
    ],
  },
};
const bunny9: SizeArt = {
  base: [
    ...Array.from({ length: 10 }, () => "..ssssss."),
    ".ssssssss", ...Array.from({ length: 7 }, () => "sssssssss"),
    ...Array.from({ length: 4 }, () => "..sssssss"), ".sssssss.", ".sssssss.",
  ],
  parts: {
    ears: [
      join(rows(0, "....ssss.", "...sssss."), rows(2, ...Array.from({ length: 8 }, () => "..ssssss."))),
      join(rows(0, "..ssssss.", "..ssssss."), rows(2, "..ssssss.", "..ssssss."), rows(4, ...Array.from({ length: 5 }, () => "..ss..ss.")), rows(9, "..ssssss.")),
      join(rows(0, empty(9), "....ssss."), rows(2, "...sssss.", "..ssssss."), rows(4, ...Array.from({ length: 5 }, () => "..ss.sss.")), rows(9, "..ssssss.")),
    ],
    face: [
      rows(12, "sssssssss", "sss..ssss", "sss..ssss", "ssssssrrr", "sssssssrr"),
      rows(12, "sssssssss", "sssssssss", "ss..sssss", "ss..ssrrr", "sssssssrr"),
      rows(12, "sssssssss", "sss..ssss", "sss..ssss", "sssssssrr", "ssssssrrr"),
    ],
    egg: [
      rows(19, "..sssssss", "..sssssss"),
      rows(19, "..sss....", "..sss...."),
      rows(19, "..ssrrrrr", "..ssrrrrr"),
      rows(19, "..ssbbbbb", "..ssbbbbb"),
    ],
  },
};

// ---------- żonkil ----------
const dafBase4: string[] = [
  "...y", ".yyy", "yyoo", "yyo.", ".yyy", "..yy", "...g", "...g", "...g", "...g", "...g", "gggg",
];
const daf4: SizeArt = {
  base: dafBase4,
  parts: {
    cup: [
      rows(2, "yyoo", "yyo."),
      rows(2, "yyyy", "yyy."),
      rows(2, "yyoo", "yyoo"),
    ],
    leaves: [
      rows(8, "g...", "gg..", "gg.g"),
      rows(9, ".g..", "gg.g"),
      rows(8, "gg..", "gg..", "gg.g"),
    ],
  },
};
const daf6: SizeArt = {
  base: [
    ".....y", "..yyyy", ".yyyoo", "yyyyo.", "yyyyo.", ".yyyoo", "..yyyy", ".....y",
    ".....g", ".....g", ".....g", ".....g", ".....g", ".....g", "gggggg",
  ],
  parts: {
    cup: [
      rows(2, ".yyyoo", "yyyyo.", "yyyyo.", ".yyyoo"),
      rows(2, ".yyyyy", "yyyyy.", "yyyyy.", ".yyyyy"),
      rows(2, ".yyyoo", "yyyyoo", "yyyyoo", ".yyyoo"),
    ],
    leaves: [
      rows(9, "g.....", "gg....", "ggg...", "gggg..", "ggggg."),
      rows(10, ".g....", "gg....", "ggg...", "gggg.."),
      rows(8, "g.....", "g.....", "gg....", "ggg...", "ggg...", "gggg.."),
    ],
  },
};
const daf9: SizeArt = {
  base: [
    ".......yy", "....yyyyy", "..yyyyyyy", ".yyyyoooo", ".yyyyoooo",
    "yyyyyoo..", "yyyyyoo..", "yyyyyoo..", "yyyyyoo..",
    ".yyyyoooo", ".yyyyoooo", "..yyyyyyy", "....yyyyy", ".......yy",
    ...Array.from({ length: 9 }, () => "........g"), "ggggggggg",
  ],
  parts: {
    cup: [
      rows(3, ".yyyyoooo", ".yyyyoooo", "yyyyyoo..", "yyyyyoo..", "yyyyyoo..", "yyyyyoo..", ".yyyyoooo", ".yyyyoooo"),
      rows(3, ".yyyyoooo", ".yyyyoooo", "yyyyyoooo", "yyyyyoo..", "yyyyyoo..", "yyyyyoooo", ".yyyyoooo", ".yyyyoooo"),
      rows(3, ".yyyyyyyy", ".yyyyyyyy", "yyyyyyy..", "yyyyyyy..", "yyyyyyy..", "yyyyyyy..", ".yyyyyyyy", ".yyyyyyyy"),
      rows(3, ".yyyyoooo", ".yyyyoooo", "yyyyyoooo", "yyyyyoooo", "yyyyyoooo", "yyyyyoooo", ".yyyyoooo", ".yyyyoooo"),
    ],
    leaves: [
      rows(16, "g........", "g........", "gg.......", "ggg......", "gggg.....", "ggggg....", "gggggg..."),
      rows(17, ".g.......", ".g.......", "gg.......", "ggg......", "gggg.....", "ggggg...."),
      rows(15, "g........", "g........", "gg.......", "gg.......", "ggg......", "ggg......", "gggg.....", "ggggg...."),
    ],
  },
};

// ---------- motyl (pionowo, ciało na osi) ----------
function butterfly(w: number, h: number): SizeArt {
  if (w === 4) {
    const upper = spans(4, 2, [[1, 2], [0, 2], [0, 2], [0, 2]], "r");
    const lower = spans(4, 6, [[1, 2], [0, 2], [1, 2], [2, 2]], "y");
    return {
      base: Array.from({ length: h }, (_, row) => (row >= 1 ? line(4, [3, 3, "k"]) : empty(4))),
      parts: {
        antenna: [rows(0, "..k.", "..k."), rows(0, ".k..", ".kk.")],
        upper: [upper, punch(upper, [4, 1]), punch(upper, [3, 1]), recolor(upper, "r", "b"), recolor(punch(upper, [4, 1]), "r", "b")],
        lower: [lower, punch(lower, [7, 1]), recolor(lower, "y", "o"), recolor(punch(lower, [7, 1]), "y", "o")],
      },
    };
  }
  if (w === 6) {
    const upper = spans(6, 3, [[2, 4], [0, 4], [0, 4], [0, 4], [0, 4], [1, 4]], "r");
    const lower = spans(6, 9, [[1, 4], [0, 4], [0, 4], [0, 4], [2, 4]], "y");
    return {
      base: Array.from({ length: h }, (_, row) =>
        row === 2 ? line(6, [4, 5, "k"]) : row >= 2 ? line(6, [5, 5, "k"]) : empty(6),
      ),
      parts: {
        antenna: [rows(0, "....k.", "....k."), rows(0, "...k..", "...kk.")],
        upper: [upper, punch(upper, [5, 2]), punch(upper, [5, 1], [6, 1]), recolor(upper, "r", "b"), recolor(punch(upper, [5, 2]), "r", "b")],
        lower: [lower, punch(lower, [11, 2]), punch(lower, [10, 2], [11, 2]), recolor(lower, "y", "o"), recolor(punch(lower, [11, 2]), "y", "o")],
      },
    };
  }
  const upper = spans(9, 5, [[4, 7], [2, 7], [1, 7], [0, 7], [0, 7], [0, 7], [1, 7], [2, 7], [3, 7]], "r");
  const lower = spans(9, 14, [[2, 7], [1, 7], [0, 7], [0, 7], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7]], "y");
  return {
    base: Array.from({ length: h }, (_, row) => (row === 3 || row === 4 ? line(9, [6, 8, "k"]) : row >= 5 ? line(9, [8, 8, "k"]) : empty(9))),
    parts: {
      antenna: [
        rows(0, "......k..", "......k..", "......k.."),
        rows(0, ".....kk..", "......k..", "......k.."),
        rows(0, "....kk...", ".....kk..", "......k.."),
      ],
      upper: [
        upper,
        punch(upper, [8, 2], [8, 3], [9, 2], [9, 3]),
        punch(upper, [7, 3], [7, 4], [11, 4]),
        recolor(upper, "r", "b"),
        recolor(punch(upper, [8, 2], [8, 3], [9, 2], [9, 3]), "r", "b"),
      ],
      lower: [
        lower,
        punch(lower, [17, 3], [17, 4], [18, 3], [18, 4]),
        recolor(lower, "y", "o"),
        recolor(punch(lower, [17, 3], [17, 4], [18, 3], [18, 4]), "y", "o"),
      ],
    },
  };
}

const ART: ObjectArt[] = [
  { id: "kurczak-w-skorupce", name: "kurczak w skorupce", categories: ["wiosna", "zwierzeta"], holeColor: null, sizes: { half4: chick4, half6: chick6, half9: chick9 } },
  { id: "zajaczek", name: "zajączek", categories: ["wiosna", "zwierzeta"], holeColor: null, sizes: { half4: bunny4, half6: bunny6, half9: bunny9 } },
  { id: "zonkil", name: "żonkil", categories: ["wiosna"], holeColor: null, sizes: { half4: daf4, half6: daf6, half9: daf9 } },
  { id: "motyl", name: "motyl", categories: ["wiosna", "zwierzeta"], holeColor: null, sizes: { half4: butterfly(4, 12), half6: butterfly(6, 15), half9: butterfly(9, 24) } },
];

const objects = ART.map((art) => ({
  id: art.id,
  name: art.name,
  categories: art.categories,
  holeColor: art.holeColor,
  sizes: Object.fromEntries(
    Object.entries(art.sizes).map(([key, size]) => {
      const { w, h } = DIMS[key as keyof typeof DIMS];
      if (size.base.length !== h) throw new Error(`${art.id} ${key}: ${size.base.length} base rows, expected ${h}`);
      size.base.forEach((text, row) => {
        if (text.length !== w) throw new Error(`${art.id} ${key} base row ${row}: "${text}" is not ${w} wide`);
      });
      const base = size.base.map((text) => [...text]);
      const parts = Object.entries(size.parts).map(([id, variants]) => {
        const grids = variants.map((variant, index) => {
          const grid = Array.from({ length: h }, () => ".".repeat(w));
          for (const [row, text] of Object.entries(variant)) {
            if (Number(row) >= h || text.length !== w) throw new Error(`${art.id} ${key} ${id}[${index}] row ${row}: "${text}"`);
            grid[Number(row)] = text;
          }
          return grid;
        });
        for (const grid of grids)
          grid.forEach((text, row) => {
            [...text].forEach((ch, col) => {
              if (ch !== ".") base[row][col] = ".";
            });
          });
        return { id, variants: grids.map((grid) => ({ lines: grid })) };
      });
      return [key, { width: w, height: h, base: base.map((cells) => cells.join("")), parts }];
    }),
  ),
}));

const here = import.meta.dirname;
const shapesPath = nodePath.join(here, "shapes.json");
const shapes = fs.existsSync(shapesPath) ? (JSON.parse(fs.readFileSync(shapesPath, "utf8")) as object) : {};
fs.writeFileSync(
  nodePath.join(here, "mockup-drawings.json"),
  JSON.stringify({ approved: false, note: "GH 562 more spring objects, mockup for approval", objects, shapes }, null, 1),
);
console.log("written", objects.length, "objects");
