// Checks the drawn dictation shapes (shapes-colored.json) against the product rules at every drawn level, plain and mirrored:
// a valid outline (one piece, no corner touch), the drawing fits the grid with a free ring, a valid dictation card within the
// command limit, and the mirror is another outline (the shape is not symmetric left to right), except the shapes in SYMMETRIC_OK.
// Usage (from the repo root): node --experimental-strip-types context/changes/gh555-dyktando-ksztalty/check-shapes.mts
// Writes mockup-measure.txt next to this file and exits non-zero on any FAIL. Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";
import { dictationCardFromSilhouette, dictationCardProblems } from "../../../src/lib/dictation/generate.ts";
import { DICTATION_LEVELS, type DictationLevelId } from "../../../src/lib/dictation/levels.ts";
import { outlineProblems } from "../../../src/lib/dictation/outline.ts";
import { shapeSilhouette, type DictationShape } from "../../../src/lib/dictation/shapes.ts";
import type { ObjectCategoryId } from "../../../src/lib/symmetry/templates.ts";

interface Drawn {
  name: string;
  categories: string[];
  levels: Partial<Record<DictationLevelId, { rows: string[] }>>;
}
const dir = import.meta.dirname;
const drawn = JSON.parse(fs.readFileSync(nodePath.join(dir, "shapes-colored.json"), "utf8")) as Record<string, Drawn>;
const lines: string[] = [];
const log = (line: string): void => {
  lines.push(line);
  console.log(line);
};
let failures = 0;
/** Shapes the user wants symmetric left to right: their outline must be valid, but the mirror may be the same outline. */
const SYMMETRIC_OK = ["rogalik"];

log("shape            level  size   commands plain/mirrored [limit]  result");
for (const [id, spec] of Object.entries(drawn)) {
  const byLevel: Partial<Record<DictationLevelId, readonly string[]>> = {};
  for (const level of DICTATION_LEVELS) {
    const rows = spec.levels[level.id]?.rows;
    if (rows !== undefined) byLevel[level.id] = rows;
  }
  const shape: DictationShape = {
    id,
    categories: spec.categories as ObjectCategoryId[],
    onCopyDrawing: true,
    byLevel,
  };
  for (const level of DICTATION_LEVELS) {
    const rows = byLevel[level.id];
    if (rows === undefined) {
      log(`${id.padEnd(16)} ${level.id}  not drawn`);
      continue;
    }
    const problems: string[] = [];
    const counts: number[] = [];
    const keys: string[] = [];
    let size = "";
    for (const mirrored of [false, true]) {
      const label = mirrored ? "mirrored" : "plain";
      let silhouette;
      try {
        silhouette = shapeSilhouette(shape, level.id, mirrored);
      } catch (error) {
        problems.push(`${label}: ${(error as Error).message}`);
        continue;
      }
      size = `${silhouette.width}x${silhouette.height}`;
      const outline = outlineProblems(silhouette);
      if (outline.length > 0) {
        problems.push(`${label}: ${outline.join(",")}`);
        continue;
      }
      if (silhouette.width > level.columns - 2 || silhouette.height > level.rows - 2) {
        problems.push(`${label}: ${size} does not fit ${level.columns}x${level.rows} with a free ring`);
        continue;
      }
      const card = dictationCardFromSilhouette(silhouette, level);
      if (card === null) {
        problems.push(`${label}: no card`);
        continue;
      }
      const cardProblems = dictationCardProblems(card);
      if (cardProblems.length > 0) problems.push(`${label}: ${cardProblems.join(",")}`);
      if (card.commands.length > level.maxCommands) {
        problems.push(`${label}: ${card.commands.length} commands, limit ${level.maxCommands}`);
      }
      counts.push(card.commands.length);
      keys.push(card.key);
    }
    if (keys.length === 2 && keys[0] === keys[1] && !SYMMETRIC_OK.includes(id)) problems.push("symmetric: the mirror is the same outline");
    const result = problems.length === 0 ? "PASS" : `FAIL ${problems.join("; ")}`;
    if (problems.length > 0) failures += 1;
    log(`${id.padEnd(16)} ${level.id}  ${size.padEnd(6)} ${counts.join("/").padEnd(8)} [${level.maxCommands}]  ${result}`);
  }
}
log("");
log(failures === 0 ? "RESULT: all drawn levels PASS" : `RESULT: ${failures} FAIL`);
fs.writeFileSync(nodePath.join(dir, "mockup-measure.txt"), `${lines.join("\n")}\n`);
process.exitCode = failures === 0 ? 0 : 1;
