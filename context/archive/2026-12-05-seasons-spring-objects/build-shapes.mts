// Builds shapes.json (silhouettes, '#') and shapes-colored.json (GH 562 spring dictation shapes).
// Run: node --experimental-strip-types context/changes/seasons-spring-objects/build-shapes.mts
// Rows are full-width pictures (8, 12 and 18 columns for lat5, lat6, lat7). Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

interface Shape {
  name: string;
  categories: string[];
  levels: Record<string, { rows: string[] }>;
}

const rep = (n: number, line: string): string[] => Array.from({ length: n }, () => line);

const shapes: Record<string, Shape> = {
  bocian: {
    name: "bocian",
    categories: ["wiosna", "zwierzeta"],
    levels: {
      lat5: {
        rows: [".....ssr", ".....s..", ".....s..", "..sssss.", "kkssss..", "kkssss..", "....r...", "....r...", "....r...", "....r...", "...rrr.."],
      },
      lat6: {
        rows: [
          ".......ssrrr",
          ".......ss...",
          ".......ss...",
          ".......ss...",
          "....ssssss..",
          "..sssssssss.",
          "kkssssssss..",
          ".kkkssssss..",
          "....ssss....",
          ...rep(5, "......r....."),
          ".....rrrr...",
        ],
      },
      lat7: {
        rows: [
          "............ssrrrr",
          "...........ssss...",
          ...rep(5, "............ss...."),
          "........ssssssss..",
          "....sssssssssssss.",
          "..ssssssssssssss..",
          "kkkkkssssssss.....",
          ".kkkkkksssssss....",
          "..kkkkkssssss.....",
          "......sssssss.....",
          ...rep(6, ".........rr......."),
          ".......rrrrr......",
        ],
      },
    },
  },
  // A classic watering can: arched handle on top, long spout rising to a wide rose.
  konewka: {
    name: "konewka",
    categories: ["wiosna"],
    levels: {
      lat5: {
        rows: ["....ssss", ".....bb.", "bbbb.bb.", "b..b.bb.", "bbbb.bb.", "bbbbbbb.", "bbbbbbb.", "bbbb....", "bbbb....", "oooo...."],
      },
      lat6: {
        rows: [
          "........ssss",
          ".........bb.",
          ".........bb.",
          "...bbbb..bb.",
          "..bb..bb.bb.",
          "..bb..bb.bb.",
          "..bbbbbb.bb.",
          "..bbbbbbbb..",
          "..bbbbbbbb..",
          ...rep(4, "..bbbbbb...."),
          "..oooooo....",
        ],
      },
      lat7: {
        rows: [
          "..............ssss",
          "..............ssss",
          "...............bb.",
          "...............bb.",
          ".....bbbb......bb.",
          "....bb..bb.....bb.",
          "....bb..bb.....bb.",
          "....bb..bb.....bb.",
          "...bbbbbbbb....bb.",
          "...bbbbbbbb...bb..",
          "...bbbbbbbb...bb..",
          "...bbbbbbbb..bb...",
          "...bbbbbbbb..bb...",
          "...bbbbbbbb.bb....",
          "...bbbbbbbb.bb....",
          "...bbbbbbbbbb.....",
          "...bbbbbbbbbb.....",
          ...rep(2, "...bbbbbbbb......."),
          ...rep(2, "...oooooooo......."),
        ],
      },
    },
  },
};

for (const [id, shape] of Object.entries(shapes)) {
  for (const [level, { rows }] of Object.entries(shape.levels)) {
    const width = ({ lat5: 8, lat6: 12, lat7: 18 } as Record<string, number>)[level];
    rows.forEach((row, i) => {
      if (row.length !== width) throw new Error(`${id} ${level} row ${i}: "${row}" is ${row.length}, expected ${width}`);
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
