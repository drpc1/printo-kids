// Builds shapes.json (silhouettes, '#') and shapes-colored.json (GH 562, more spring dictation shapes): jaskółka, żaba na liściu, kurczak.
// Run: node --experimental-strip-types context/changes/seasons-spring-more-objects/build-shapes.mts
// Rows are full-width pictures (8, 12 and 18 columns for lat5, lat6, lat7); a row is built from segments [from, to, letter].
// A '.' inside the shape is a hole (detail left white). Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

interface Shape {
  name: string;
  categories: string[];
  levels: Record<string, { rows: string[] }>;
}
const WIDTH: Record<string, number> = { lat5: 8, lat6: 12, lat7: 18 };
type Seg = [number, number, string];
const r =
  (w: number) =>
  (...segs: Seg[]): string => {
    const cells = Array.from({ length: w }, () => ".");
    for (const [from, to, letter] of segs) for (let col = from; col <= to; col += 1) cells[col] = letter;
    return cells.join("");
  };
const rep = (n: number, text: string): string[] => Array.from({ length: n }, () => text);

const r8 = r(8);
const r12 = r(12);
const r18 = r(18);

const shapes: Record<string, Shape> = {
  // Swallow perched in profile, facing left: blue back, red throat, grey belly, long forked tail.
  jaskolka: {
    name: "jaskółka",
    categories: ["wiosna", "zwierzeta"],
    levels: {
      lat5: {
        rows: [
          r8([2, 4, "b"]),
          r8([0, 5, "b"]),
          r8([1, 2, "r"], [3, 6, "b"]),
          r8([1, 3, "r"], [4, 7, "b"]),
          r8([2, 3, "s"], [4, 7, "b"]),
          r8([2, 4, "s"], [5, 7, "b"]),
          r8([3, 4, "s"], [5, 7, "b"]),
          r8([4, 7, "b"]),
          r8([4, 5, "b"], [7, 7, "b"]),
          r8([4, 5, "b"], [7, 7, "b"]),
          r8([4, 4, "b"], [7, 7, "b"]),
        ],
      },
      lat6: {
        rows: [
          r12([3, 6, "b"]),
          r12([2, 8, "b"]),
          r12([2, 4, "b"], [5, 5, "."], [6, 8, "b"]),
          r12([0, 1, "k"], [2, 8, "b"]),
          r12([2, 4, "r"], [5, 9, "b"]),
          r12([2, 5, "r"], [6, 10, "b"]),
          r12([3, 5, "s"], [6, 11, "b"]),
          r12([3, 6, "s"], [7, 11, "b"]),
          r12([4, 6, "s"], [7, 11, "b"]),
          r12([5, 6, "s"], [7, 11, "b"]),
          r12([6, 11, "b"]),
          r12([6, 7, "b"], [10, 11, "b"]),
          r12([6, 7, "b"], [10, 11, "b"]),
          r12([6, 7, "b"], [11, 11, "b"]),
          r12([6, 6, "b"], [11, 11, "b"]),
        ],
      },
      lat7: {
        rows: [
          r18([4, 8, "b"]),
          r18([3, 10, "b"]),
          r18([2, 11, "b"]),
          r18([2, 5, "b"], [6, 6, "."], [7, 11, "b"]),
          r18([0, 1, "k"], [2, 12, "b"]),
          r18([1, 2, "k"], [3, 12, "b"]),
          r18([3, 8, "r"], [9, 14, "b"]),
          r18([3, 9, "r"], [10, 15, "b"]),
          r18([3, 8, "s"], [9, 16, "b"]),
          r18([3, 9, "s"], [10, 17, "b"]),
          r18([4, 9, "s"], [10, 17, "b"]),
          r18([4, 9, "s"], [10, 17, "b"]),
          r18([5, 9, "s"], [10, 17, "b"]),
          r18([6, 9, "s"], [10, 16, "b"]),
          r18([8, 16, "b"]),
          ...rep(3, r18([8, 10, "b"], [14, 16, "b"])),
          r18([8, 10, "b"], [15, 17, "b"]),
          ...rep(2, r18([8, 9, "b"], [16, 17, "b"])),
          r18([8, 8, "b"], [17, 17, "b"]),
        ],
      },
    },
  },
  // Frog sitting on a round leaf, seen from the front: two eye bumps, wide mouth, legs bent on the leaf.
  zaba: {
    name: "żaba na liściu",
    categories: ["wiosna", "zwierzeta"],
    levels: {
      lat5: {
        rows: [
          r8([1, 2, "g"], [5, 6, "g"]),
          r8([1, 6, "g"]),
          r8([0, 7, "g"]),
          r8([0, 0, "g"], [1, 6, "r"], [7, 7, "g"]),
          r8([1, 6, "g"]),
          r8([1, 6, "g"]),
          r8([0, 7, "g"]),
          r8([0, 1, "g"], [5, 7, "g"]),
          r8([0, 7, "y"]),
          r8([0, 5, "y"]),
        ],
      },
      lat6: {
        rows: [
          r12([2, 3, "g"], [8, 9, "g"]),
          r12([1, 4, "g"], [7, 10, "g"]),
          r12([1, 4, "g"], [7, 10, "g"]),
          r12([1, 10, "g"]),
          r12([0, 11, "g"]),
          r12([0, 0, "g"], [1, 10, "r"], [11, 11, "g"]),
          r12([1, 10, "g"]),
          r12([2, 9, "g"]),
          r12([1, 10, "g"]),
          r12([0, 11, "g"]),
          r12([0, 2, "g"], [8, 11, "g"]),
          r12([0, 11, "y"]),
          r12([0, 11, "y"]),
          r12([1, 10, "y"]),
          r12([1, 8, "y"]),
        ],
      },
      lat7: {
        rows: [
          r18([2, 5, "g"], [12, 15, "g"]),
          r18([1, 6, "g"], [11, 16, "g"]),
          r18([1, 3, "g"], [4, 5, "k"], [6, 6, "g"], [11, 11, "g"], [12, 13, "k"], [14, 16, "g"]),
          r18([1, 6, "g"], [11, 16, "g"]),
          r18([1, 16, "g"]),
          r18([0, 17, "g"]),
          r18([0, 17, "g"]),
          r18([0, 0, "g"], [1, 16, "r"], [17, 17, "g"]),
          r18([1, 16, "g"]),
          r18([1, 16, "g"]),
          r18([2, 15, "g"]),
          r18([2, 15, "g"]),
          r18([1, 16, "g"]),
          r18([0, 17, "g"]),
          r18([0, 3, "g"], [13, 17, "g"]),
          r18([0, 3, "g"], [13, 17, "g"]),
          r18([0, 17, "y"]),
          r18([0, 17, "y"]),
          r18([1, 16, "y"]),
          r18([2, 15, "y"]),
          r18([2, 12, "y"]),
        ],
      },
    },
  },
  // Chick in profile, facing left: round body, wing, beak and two thin legs.
  kurczak: {
    name: "kurczak",
    categories: ["wiosna", "zwierzeta"],
    levels: {
      lat5: {
        rows: [
          r8([2, 4, "y"]),
          r8([1, 5, "y"]),
          r8([0, 0, "o"], [1, 5, "y"]),
          r8([2, 7, "y"]),
          r8([1, 7, "y"]),
          r8([0, 7, "y"]),
          r8([0, 7, "y"]),
          r8([1, 6, "y"]),
          r8([2, 2, "o"], [5, 5, "o"]),
          r8([1, 2, "o"], [4, 5, "o"]),
        ],
      },
      lat6: {
        rows: [
          r12([3, 6, "y"]),
          r12([2, 7, "y"]),
          r12([2, 3, "y"], [4, 4, "."], [5, 7, "y"]),
          r12([0, 1, "o"], [2, 7, "y"]),
          r12([2, 8, "y"]),
          r12([2, 11, "y"]),
          r12([1, 11, "y"]),
          r12([1, 11, "y"]),
          r12([1, 10, "y"]),
          r12([2, 9, "y"]),
          r12([3, 8, "y"]),
          r12([4, 4, "o"], [7, 7, "o"]),
          r12([4, 4, "o"], [7, 7, "o"]),
          r12([3, 4, "o"], [7, 8, "o"]),
        ],
      },
      lat7: {
        rows: [
          r18([4, 9, "y"]),
          r18([3, 10, "y"]),
          r18([2, 11, "y"]),
          r18([2, 4, "y"], [5, 5, "."], [6, 11, "y"]),
          r18([0, 2, "o"], [3, 11, "y"]),
          r18([1, 2, "o"], [3, 11, "y"]),
          r18([2, 12, "y"]),
          r18([2, 17, "y"]),
          r18([1, 17, "y"]),
          r18([1, 17, "y"]),
          r18([0, 17, "y"]),
          r18([0, 16, "y"]),
          r18([1, 16, "y"]),
          r18([1, 15, "y"]),
          r18([2, 14, "y"]),
          r18([3, 13, "y"]),
          r18([5, 5, "o"], [11, 11, "o"]),
          r18([5, 5, "o"], [11, 11, "o"]),
          r18([5, 5, "o"], [11, 11, "o"]),
          r18([4, 5, "o"], [11, 12, "o"]),
          r18([3, 5, "o"], [11, 13, "o"]),
        ],
      },
    },
  },
};

for (const [id, shape] of Object.entries(shapes)) {
  for (const [level, { rows }] of Object.entries(shape.levels)) {
    rows.forEach((row, i) => {
      if (row.length !== WIDTH[level]) throw new Error(`${id} ${level} row ${i}: "${row}" is ${row.length}, expected ${WIDTH[level]}`);
    });
  }
}
fs.writeFileSync(nodePath.join(import.meta.dirname, "shapes-colored.json"), JSON.stringify(shapes, null, 1));
const mono = JSON.parse(JSON.stringify(shapes)) as Record<string, Shape>;
for (const shape of Object.values(mono)) {
  for (const level of Object.values(shape.levels)) level.rows = level.rows.map((row) => row.replace(/[^.]/g, "#"));
}
fs.writeFileSync(nodePath.join(import.meta.dirname, "shapes.json"), JSON.stringify(mono, null, 1));
console.log("written", Object.keys(shapes).length, "shapes");
