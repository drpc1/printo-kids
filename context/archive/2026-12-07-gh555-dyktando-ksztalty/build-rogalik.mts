// Builds rogalik-mockup.json: the croissant ("rogalik", category jedzenie) as a symmetry template at the three half sizes
// (4 by 12, 6 by 15, 9 by 24 frames). GH 555. Based on the approved dictation drawing (shapes-colored.json, rogalik), an
// arch of orange with brown seams, but low and wide like the car and the bus: the half runs the full width of the grid.
// Usage (from the repo root): node --experimental-strip-types context/changes/gh555-dyktando-ksztalty/build-rogalik.mts
// Each line is a LEFT half (w cells, the last column touches the axis); the picture is the half and its mirror.
// A part is a list of variants; a variant lists the rows it touches ({row: line}). Cells of any variant of a part leave
// the base, so every variant of a part covers the cells the others draw. Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

type Rows = Record<number, string>;
interface SizeArt {
  height: number;
  base: string[];
  parts: Record<string, Rows[]>;
}
const rows = (from: number, ...lines: string[]): Rows => Object.fromEntries(lines.map((text, i) => [from + i, text]));
const flat = (height: number, at: Record<number, string>, w: number): string[] =>
  Array.from({ length: height }, (_, row) => at[row] ?? ".".repeat(w));

// Silhouette variants: `top` raises a bump on the axis (none, narrow, wide) and `tip` changes the hanging end (normal, long,
// short). The brown cells are the seams between the segments and the ends of the tips.
const half4: SizeArt = {
  height: 8,
  base: flat(8, { 1: "..oo", 2: ".ono", 3: "oooo", 4: "ono." }, 4),
  parts: {
    top: [rows(0, "...."), rows(0, "...o"), rows(0, "..oo")],
    tip: [rows(5, "oo..", ".n.."), rows(5, "oo..", "on..", ".n.."), rows(5, ".n..")],
  },
};
const half6: SizeArt = {
  height: 10,
  base: flat(10, { 1: "...ooo", 2: "..onoo", 3: ".oonoo", 4: "onoono", 5: "ooooo." }, 6),
  parts: {
    top: [rows(0, "......"), rows(0, ".....o"), rows(0, "....oo"), rows(0, "...ooo")],
    tip: [
      rows(6, "oooo..", "oooo..", ".onn.."),
      rows(6, "oooo..", "oooo..", ".ooo..", ".onn.."),
      rows(6, ".onn.."),
    ],
  },
};
/** Brown seams: turns the given [col, row] cells of a base into "n". */
const seams = (base: string[], cells: [number, number][]): string[] => {
  const grid = base.map((line) => [...line]);
  for (const [col, row] of cells) if (grid[row][col] === "o") grid[row][col] = "n";
  return grid.map((line) => line.join(""));
};
// The large half is a crescent: thick in the middle with a hump on the axis, thinner towards the ends, which curl inwards.
const half9: SizeArt = {
  height: 13,
  base: seams(
    flat(
      13,
      { 1: ".....oooo", 2: "...oooooo", 3: "..ooooooo", 4: ".oooooooo", 5: "ooooooooo", 6: "ooooooo..", 7: "oooooo...", 8: "ooooo...." },
      9,
    ),
    [[6, 2], [5, 3], [5, 4], [3, 4], [3, 5], [2, 6], [2, 7]],
  ),
  parts: {
    top: [rows(0, "........."), rows(0, ".......oo"), rows(0, "......ooo")],
    tip: [
      rows(9, ".oooo....", "..ooo....", "...nn...."),
      rows(9, ".oooo....", "..ooo....", "..ooo....", "...nn...."),
      rows(9, ".oooo....", ".onn....."),
    ],
  },
};

const ART = { half4, half6, half9 };
const DIMS = { half4: 4, half6: 6, half9: 9 } as const;
const object = {
  id: "rogalik",
  name: "rogalik",
  categories: ["jedzenie"],
  holeColor: null,
  sizes: Object.fromEntries(
    Object.entries(ART).map(([key, size]) => {
      const w = DIMS[key as keyof typeof DIMS];
      const h = size.height;
      size.base.forEach((text, row) => {
        if (text.length !== w) throw new Error(`${key} base row ${row}: "${text}" is not ${w} wide`);
      });
      const base = size.base.map((text) => [...text]);
      const parts = Object.entries(size.parts).map(([id, variants]) => {
        const grids = variants.map((variant, index) => {
          const grid = Array.from({ length: h }, () => ".".repeat(w));
          for (const [row, text] of Object.entries(variant)) {
            if (Number(row) >= h || text.length !== w) throw new Error(`${key} ${id}[${index}] row ${row}: "${text}"`);
            grid[Number(row)] = text;
          }
          return grid;
        });
        for (const grid of grids) {
          grid.forEach((text, row) => {
            [...text].forEach((ch, col) => {
              if (ch !== ".") base[row][col] = ".";
            });
          });
        }
        return { id, variants: grids.map((grid) => ({ lines: grid })) };
      });
      return [key, { width: w, height: h, base: base.map((cells) => cells.join("")), parts }];
    }),
  ),
};

fs.writeFileSync(
  nodePath.join(import.meta.dirname, "rogalik-mockup.json"),
  JSON.stringify({ approved: false, note: "GH 555 rogalik as a symmetry template, mockup for approval", objects: [object] }, null, 1),
);
console.log("written rogalik-mockup.json");
