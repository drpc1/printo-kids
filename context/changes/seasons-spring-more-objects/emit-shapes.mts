// Adds the approved dictation shapes (jaskółka, kurczak) from shapes-colored.json to src/lib/dictation/shapes.ts. Run once.
// Usage (repo root): node --experimental-strip-types context/changes/seasons-spring-more-objects/emit-shapes.mts
import fs from "node:fs";

const colored = JSON.parse(fs.readFileSync("context/changes/seasons-spring-more-objects/shapes-colored.json", "utf8")) as Record<
  string,
  { categories: string[]; levels: Record<string, { rows: string[] }> }
>;
const PICK = [
  ["jaskolka", "SWALLOW"],
  ["kurczak", "CHICK"],
] as const;
const file = "src/lib/dictation/shapes.ts";
let source = fs.readFileSync(file, "utf8");
if (source.includes("const SWALLOW")) throw new Error("already added");
const blocks = PICK.map(([id, name]) => {
  const shape = colored[id];
  const levels = Object.entries(shape.levels)
    .map(([level, { rows }]) => `    ${level}: [\n${rows.map((row) => `      ${JSON.stringify(row)},`).join("\n")}\n    ],`)
    .join("\n");
  return `/** Drawn for the approved mockup (context/changes/seasons-spring-more-objects/shapes-colored.json, 2026-12-06). */\nconst ${name}: DictationShape = {\n  id: ${JSON.stringify(id)},\n  categories: ${JSON.stringify(shape.categories)},\n  onCopyDrawing: true,\n  byLevel: {\n${levels}\n  },\n};\n`;
});
source = source.replace("export const DICTATION_SHAPES", () => `${blocks.join("\n")}\nexport const DICTATION_SHAPES`);
source = source.replace("  WATERING_CAN,\n];", "  WATERING_CAN,\n  SWALLOW,\n  CHICK,\n];");
fs.writeFileSync(file, source);
console.log("added shapes");
