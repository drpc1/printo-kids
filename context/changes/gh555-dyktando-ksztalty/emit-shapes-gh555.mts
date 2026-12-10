// Adds the approved dictation shapes from shapes-colored.json to src/lib/dictation/shapes.ts (all but the croissant,
// which is a symmetry template). Run once.
// Usage (repo root): node --experimental-strip-types context/changes/gh555-dyktando-ksztalty/emit-shapes-gh555.mts
import fs from "node:fs";

const colored = JSON.parse(fs.readFileSync("context/changes/gh555-dyktando-ksztalty/shapes-colored.json", "utf8")) as Record<
  string,
  { categories: string[]; levels: Record<string, { rows: string[] }> }
>;
const PICK = [
  ["banan", "BANANA"],
  ["pizza", "PIZZA"],
  ["hot-dog", "HOT_DOG"],
  ["kukurydza", "CORN"],
  ["arbuz", "WATERMELON"],
  ["rozek-z-lodami", "ICE_CREAM_CONE"],
  ["blyskawica", "LIGHTNING"],
  ["strzalka", "ARROW"],
  ["puzzel", "PUZZLE_PIECE"],
  ["bumerang", "BOOMERANG"],
  ["dymek", "SPEECH_BUBBLE"],
  ["lisc", "LEAF"],
] as const;
const file = "src/lib/dictation/shapes.ts";
let source = fs.readFileSync(file, "utf8");
if (source.includes("const BANANA")) throw new Error("already added");
const blocks = PICK.map(([id, name]) => {
  const shape = colored[id];
  const levels = Object.entries(shape.levels)
    .map(([level, { rows }]) => `    ${level}: [\n${rows.map((row) => `      ${JSON.stringify(row)},`).join("\n")}\n    ],`)
    .join("\n");
  return `/** Drawn for the approved mockup (context/changes/gh555-dyktando-ksztalty/shapes-colored.json, 2026-12-08). */\nconst ${name}: DictationShape = {\n  id: ${JSON.stringify(id)},\n  categories: ${JSON.stringify(shape.categories)},\n  onCopyDrawing: true,\n  byLevel: {\n${levels}\n  },\n};\n`;
});
source = source.replace("export const DICTATION_SHAPES", () => `${blocks.join("\n")}\nexport const DICTATION_SHAPES`);
source = source.replace("  CHICK,\n];", () => `  CHICK,\n${PICK.map(([, name]) => `  ${name},`).join("\n")}\n];`);
fs.writeFileSync(file, source);
console.log("added shapes");
