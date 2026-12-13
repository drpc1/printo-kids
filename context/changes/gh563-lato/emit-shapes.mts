// Adds the approved Lato dictation shapes (żaglówka, wiaderko z łopatką, flaming, krab) from shapes-colored.json to
// src/lib/dictation/shapes.ts, and Lato to the existing parasol, arbuz, rożek z lodami and łódka z masztem. Run once.
// Usage (repo root): node --experimental-strip-types context/changes/gh563-lato/emit-shapes.mts
// The rows keep the width of their own drawing (krab at lat7 is 16 wide), like the existing rożek z lodami; a level
// without a drawing in the mockup (wiaderko at lat5) stays out of byLevel.
import fs from "node:fs";

const colored = JSON.parse(fs.readFileSync("context/changes/gh563-lato/shapes-colored.json", "utf8")) as Record<
  string,
  { categories: string[]; levels: Record<string, { rows: string[] }> }
>;
const PICK = [
  ["zaglowka", "SAILBOAT"],
  ["wiaderko", "BUCKET"],
  ["flaming", "FLAMINGO"],
  ["krab", "CRAB"],
] as const;
/** Existing shapes that join Lato: only their categories change. */
const JOIN_LATO = [
  ["parasol", '["przyroda"]', '["przyroda", "lato"]'],
  ["arbuz", '["jedzenie"]', '["jedzenie", "lato"]'],
  ["rozek-z-lodami", '["jedzenie"]', '["jedzenie", "lato"]'],
  ["lodka-z-masztem", '["kosmos"]', '["kosmos", "lato"]'],
] as const;
const LEVELS = ["lat5", "lat6", "lat7"] as const;

const file = "src/lib/dictation/shapes.ts";
let source = fs.readFileSync(file, "utf8");
if (source.includes("const SAILBOAT")) throw new Error("already added");

for (const [id, before, after] of JOIN_LATO) {
  const from = `  id: ${JSON.stringify(id)},\n  categories: ${before},\n`;
  if (!source.includes(from)) throw new Error(`shape ${id} with categories ${before} not found`);
  source = source.replace(from, `  id: ${JSON.stringify(id)},\n  categories: ${after},\n`);
}

const blocks = PICK.map(([id, name]) => {
  const shape = colored[id];
  if (!shape) throw new Error(`no ${id} in shapes-colored.json`);
  const levels = LEVELS.filter((level) => shape.levels[level] !== undefined)
    .map((level) => {
      const { rows } = shape.levels[level];
      if (new Set(rows.map((row) => row.length)).size !== 1) throw new Error(`${id} ${level}: rows differ in length`);
      return `    ${level}: [\n${rows.map((row) => `      ${JSON.stringify(row)},`).join("\n")}\n    ],`;
    })
    .join("\n");
  return `/** Drawn for the approved Lato mockup (context/changes/gh563-lato/shapes-colored.json). */\nconst ${name}: DictationShape = {\n  id: ${JSON.stringify(id)},\n  categories: ${JSON.stringify(shape.categories).replaceAll(",", ", ")},\n  onCopyDrawing: true,\n  byLevel: {\n${levels}\n  },\n};\n`;
});
source = source.replace("export const DICTATION_SHAPES", () => `${blocks.join("\n")}\nexport const DICTATION_SHAPES`);
if (!source.includes("  CHICK,\n  BANANA,\n")) throw new Error("list anchor not found");
source = source.replace("  CHICK,\n  BANANA,\n", "  CHICK,\n  SAILBOAT,\n  BUCKET,\n  FLAMINGO,\n  CRAB,\n  BANANA,\n");
fs.writeFileSync(file, source);
console.log("added Lato shapes");
