// Checks the szablony-przyroda-domy mockup (mockup-drawings.json) against the catalog rules and measures nonogram and
// dictation yield. Objects: symmetry card, one piece without a corner touch (outer outline; holes may touch by a
// corner), nonogram (easy, medium, hard), distinct dictation outlines, part counts and distinct pictures.
// Usage (from the repo root): node --experimental-strip-types context/changes/szablony-przyroda-domy/check-mockup.mts [mockup.json]
// Writes the measurement to mockup-measure.txt next to the mockup. Not part of the product build.
// Copied from context/archive/2026-11-22-seasons-objects-characters/check-mockup.mts (the dictation shapes are dropped).
import fs from "node:fs";
import nodePath from "node:path";
import { drawing } from "../../../src/lib/symmetry/template-format.ts";
import type { SymmetryTemplate } from "../../../src/lib/symmetry/template-format.ts";
import { composeSymmetryCard, symmetryCardProblems } from "../../../src/lib/symmetry/generate.ts";
import { SYMMETRY_LEVELS } from "../../../src/lib/symmetry/levels.ts";
import type { SymmetryLevelId } from "../../../src/lib/symmetry/levels.ts";
import { composeNonogramCard, nonogramCardProblems } from "../../../src/lib/nonogram/generate.ts";
import { composeSimpleNonogramCard, simpleNonogramProblems } from "../../../src/lib/nonogram/simple.ts";
import { NONOGRAM_SIZES } from "../../../src/lib/nonogram/sizes.ts";
import { dictationCardFor, dictationCardProblems } from "../../../src/lib/dictation/generate.ts";
import { DICTATION_LEVELS } from "../../../src/lib/dictation/levels.ts";

type SizeKey = "half4" | "half6" | "half9";
const LEVEL_OF: Record<SizeKey, SymmetryLevelId> = { half4: "lat4", half6: "lat5", half9: "lat7" };
const KNOWN_CATEGORIES = ["zwierzeta", "jedzenie", "przyroda", "kosmos", "budowle", "ksztalty", "boze-narodzenie", "zima"];

interface MockVariant {
  top?: number;
  left?: number;
  lines: string[];
}
interface MockObject {
  id: string;
  name: string;
  categories: string[];
  holeColor: string | null;
  sizes: Record<
    SizeKey,
    { width: number; height: number; base: string[]; parts: { id: string; variants: MockVariant[] }[] }
  >;
}
interface Mockup {
  objects?: MockObject[];
}

const args = process.argv.slice(2);
const mockPath = args.find((arg) => !arg.startsWith("--")) ?? "context/changes/szablony-przyroda-domy/mockup-drawings.json";
const mock = JSON.parse(fs.readFileSync(mockPath, "utf8")) as Mockup;
const out: string[] = [];
const log = (line: string): void => {
  out.push(line);
  console.log(line);
};
let errors = 0;
const fail = (message: string): void => {
  errors += 1;
  log(`  ERROR ${message}`);
};

function templateOf(object: MockObject, size: SizeKey): SymmetryTemplate {
  const spec = object.sizes[size];
  return {
    id: object.id,
    width: spec.width,
    height: spec.height,
    holeColor: object.holeColor as SymmetryTemplate["holeColor"],
    categories: object.categories as unknown as SymmetryTemplate["categories"],
    base: drawing(spec.base),
    parts: spec.parts.map((part) => ({
      id: part.id,
      variants: part.variants.map((variant) => drawing(variant.lines, variant.top ?? 0, variant.left ?? 0)),
    })),
  };
}

function combos(template: SymmetryTemplate): number[][] {
  let sets: number[][] = [[]];
  for (const part of template.parts) {
    sets = sets.flatMap((set) => part.variants.map((_, index) => [...set, index]));
  }
  return sets;
}

function silhouette(template: SymmetryTemplate, variants: readonly number[]): Set<string> {
  const cells = [...template.base, ...template.parts.flatMap((part, index) => part.variants[variants[index]])];
  const places = new Set<string>();
  for (const cell of cells) {
    places.add(`${cell.col},${cell.row}`);
    places.add(`${2 * template.width - 1 - cell.col},${cell.row}`);
  }
  return places;
}

/** One piece (4-neighbours) and no two cells touching only by a corner. */
function withHolesFilled(places: ReadonlySet<string>): Set<string> {
  const cols = [...places].map((place) => Number(place.split(",")[0]));
  const rows = [...places].map((place) => Number(place.split(",")[1]));
  const [left, right, top, bottom] = [
    Math.min(...cols) - 1,
    Math.max(...cols) + 1,
    Math.min(...rows) - 1,
    Math.max(...rows) + 1,
  ];
  const outside = new Set([`${left},${top}`]);
  const queue = [[left, top]];
  for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
    for (const [col, row] of [
      [next[0] + 1, next[1]],
      [next[0] - 1, next[1]],
      [next[0], next[1] + 1],
      [next[0], next[1] - 1],
    ]) {
      const key = `${col},${row}`;
      if (col >= left && col <= right && row >= top && row <= bottom && !places.has(key) && !outside.has(key)) {
        outside.add(key);
        queue.push([col, row]);
      }
    }
  }
  const filled = new Set(places);
  for (let row = top; row <= bottom; row += 1) {
    for (let col = left; col <= right; col += 1) {
      if (!outside.has(`${col},${row}`)) filled.add(`${col},${row}`);
    }
  }
  return filled;
}

function cleanOutline(places: ReadonlySet<string>): boolean {
  const filled = (col: number, row: number): boolean => places.has(`${col},${row}`);
  for (const place of places) {
    const [col, row] = place.split(",").map(Number);
    for (const side of [-1, 1]) {
      if (filled(col + side, row + 1) && !filled(col + side, row) && !filled(col, row + 1)) {
        return false;
      }
    }
  }
  const [first] = places;
  const reached = new Set([first]);
  const queue = [first];
  for (let place = queue.pop(); place !== undefined; place = queue.pop()) {
    const [col, row] = place.split(",").map(Number);
    for (const next of [`${col + 1},${row}`, `${col - 1},${row}`, `${col},${row + 1}`, `${col},${row - 1}`]) {
      if (places.has(next) && !reached.has(next)) {
        reached.add(next);
        queue.push(next);
      }
    }
  }
  return reached.size === places.size;
}

/** Cells of the drawing that sit outside the frame or on top of another cell (base and parts share no cell). */
function frameProblems(template: SymmetryTemplate, set: readonly number[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const cells = [...template.base, ...template.parts.flatMap((part, index) => part.variants[set[index]])];
  for (const cell of cells) {
    const key = `${cell.col},${cell.row}`;
    if (cell.col < 0 || cell.col >= template.width || cell.row < 0 || cell.row >= template.height) {
      problems.push(`cell ${key} outside the ${template.width}x${template.height} frame`);
    }
    if (seen.has(key)) {
      problems.push(`cell ${key} drawn twice`);
    }
    seen.add(key);
  }
  return problems;
}

log(`Mockup: ${mockPath}`);
log("Objects: sets = part combinations; clean = one piece without a corner touch; nonogram = sets with one solution");
log("without guessing (easy: chip rules); dictation = distinct outlines within the command limit.");

for (const object of mock.objects ?? []) {
  if (object.categories.length === 0 || object.categories.some((id) => !KNOWN_CATEGORIES.includes(id))) {
    fail(`${object.id}: categories ${JSON.stringify(object.categories)}`);
  }
  if (object.categories.length !== 1 || !["przyroda", "budowle"].includes(object.categories[0])) {
    fail(`${object.id}: expected exactly przyroda or budowle, got ${JSON.stringify(object.categories)}`);
  }
}

for (const size of ["half4", "half6", "half9"] as const) {
  const levelId = LEVEL_OF[size];
  const symLevel = SYMMETRY_LEVELS.find((level) => level.id === levelId)!;
  const nonoSize = NONOGRAM_SIZES.find((candidate) => candidate.templateLevel === levelId)!;
  const dictLevels = DICTATION_LEVELS.filter((level) =>
    levelId === "lat5"
      ? level.templateLevel === "lat5" || level.templateLevel === "lat6"
      : level.templateLevel === levelId,
  );
  log("");
  log(
    `== ${size} (symmetry ${levelId}), nonogram ${nonoSize.id}, dictation ${dictLevels.map((level) => level.id).join("+")}`,
  );
  for (const object of (mock.objects ?? []).filter((candidate) => candidate.sizes[size] !== undefined)) {
    const template = templateOf(object, size);
    const sets = combos(template);
    // templates.test.ts / generate.test.ts: width and height per size, 2-3 parts at 4x12 and 6x15 (3 or more at 9x24), two variants per part.
    const dims = { half4: [4, 12], half6: [6, 15], half9: [9, 24] }[size];
    if (template.width !== dims[0] || template.height > dims[1])
      fail(`${object.id} ${size}: frame ${template.width}x${template.height}, expected ${dims[0]}x<=${dims[1]}`);
    if (size === "half9" ? template.parts.length < 3 : template.parts.length < 2 || template.parts.length > 3)
      fail(`${object.id} ${size}: ${template.parts.length} parts`);
    for (const part of template.parts)
      if (part.variants.length < 2) fail(`${object.id} ${size} ${part.id}: fewer than two variants`);
    const frame = sets.flatMap((set) => frameProblems(template, set));
    if (frame.length > 0) fail(`${object.id} ${size}: ${[...new Set(frame)].join("; ")}`);
    // User rule (zolad): no waist. Below the cap's lowest row the full-silhouette row width never grows again.
    if (object.id === "zolad") {
      const capColor = drawing(["n"])[0].color;
      let waist = 0;
      for (const set of sets) {
        const cells = [...template.base, ...template.parts.flatMap((part, index) => part.variants[set[index]])];
        const capBottom = Math.max(...cells.filter((cell) => cell.color === capColor).map((cell) => cell.row));
        const widthOf = new Map<number, Set<string>>();
        for (const place of silhouette(template, set)) {
          const [col, row] = place.split(",").map(Number);
          if (!widthOf.has(row)) widthOf.set(row, new Set());
          widthOf.get(row)!.add(String(col));
        }
        let previous = Infinity;
        for (let row = capBottom + 1; row < template.height; row++) {
          const width = widthOf.get(row)?.size ?? 0;
          if (width > previous) {
            waist += 1;
            log(`  waist: ${size} set ${set.join("-")} row ${row} width ${width} > ${previous}`);
            break;
          }
          previous = width;
        }
      }
      if (waist > 0) fail(`zolad ${size}: ${waist} sets narrow and then widen below the cap`);
    }
    // Symmetry: a valid card for every set at offset 0, and every set a different picture.
    const pictures = new Set<string>();
    let symmetryBad = 0;
    const seenProblems = new Set<string>();
    for (const set of sets) {
      const card = composeSymmetryCard(template, set, 0, symLevel);
      const found = symmetryCardProblems(card);
      if (found.length > 0) {
        found.forEach((problem) => seenProblems.add(problem));
        symmetryBad += 1;
      }
      pictures.add(
        [...silhouette(template, set)].sort().join("|") +
          JSON.stringify(template.parts.map((part, index) => part.variants[set[index]].map((cell) => cell.color))),
      );
    }
    if (symmetryBad > 0)
      fail(`${object.id} ${size}: ${symmetryBad} sets give an invalid symmetry card (${[...seenProblems].join(", ")})`);
    const cellPictures = new Set(sets.map((set) => [...silhouette(template, set)].sort().join("|")));
    if (cellPictures.size < sets.length)
      fail(`${object.id} ${size}: only ${cellPictures.size} different cell pictures (ignoring color) in ${sets.length} sets`);
    if (pictures.size < sets.length)
      fail(`${object.id} ${size}: only ${pictures.size} different pictures in ${sets.length} sets`);
    if (size === "half4") {
      // Poziom 1 shows 3 hint cells, picked from the pattern cells on the axis (pickHints), base and parts alike.
      const fewest = Math.min(
        ...sets.map(
          (set) =>
            [...template.base, ...template.parts.flatMap((part, index) => part.variants[set[index]])].filter(
              (cell) => cell.col === template.width - 1,
            ).length,
        ),
      );
      if (fewest < 3) fail(`${object.id} half4: a set has only ${fewest} cells on the axis`);
    }
    // templates.test.ts: some set is one piece without a corner touch, holes included. Every set: the outer outline
    // (holes filled, as the dictation traces it) is one piece without a corner touch; a corner touch between two
    // cells around a hole (a zigzag of holes) is allowed, since no card draws it as a line.
    const clean = sets.filter((set) => cleanOutline(silhouette(template, set))).length;
    if (clean === 0) fail(`${object.id} ${size}: no set is one piece without a corner touch`);
    const outlined = sets.filter((set) => cleanOutline(withHolesFilled(silhouette(template, set)))).length;
    if (outlined < sets.length)
      fail(
        `${object.id} ${size}: ${sets.length - outlined} sets have an outer outline in pieces or touching by a corner`,
      );
    // Nonogram.
    let nonoPass = 0;
    const nonoFails = new Map<string, number>();
    for (const set of sets) {
      const problems =
        nonoSize.kind === "znaczki"
          ? simpleNonogramProblems(composeSimpleNonogramCard(template, set, nonoSize))
          : nonogramCardProblems(composeNonogramCard(template, set, nonoSize));
      if (problems.length === 0) nonoPass += 1;
      else nonoFails.set(problems.join(","), (nonoFails.get(problems.join(",")) ?? 0) + 1);
    }
    if (nonoSize.kind === "znaczki" && nonoPass < sets.length)
      fail(`${object.id} ${size}: easy nonogram only ${nonoPass}/${sets.length} sets valid (${[...nonoFails].join("; ")})`);
    if (nonoSize.kind === "liczby" && nonoPass === 0)
      fail(`${object.id} ${size}: no set passes the ${nonoSize.id} nonogram`);
    // Dictation: distinct outlines per level.
    const dict = dictLevels.map((level) => {
      const keys = new Set<string>();
      let longest = 0;
      for (const set of sets) {
        const card = dictationCardFor(template, set, level);
        if (card !== null && card.commands.length <= level.maxCommands && dictationCardProblems(card).length === 0) {
          keys.add(card.key);
          longest = Math.max(longest, card.commands.length);
        }
      }
      if (keys.size < 2) fail(`${object.id} ${size}: fewer than 2 distinct dictation outlines at ${level.id} (${keys.size})`);
      return `${level.id}:${keys.size} (max ${longest} commands)`;
    });
    log(
      `${object.id.padEnd(9)} sets ${String(sets.length).padStart(3)} clean ${String(clean).padStart(3)} | nonogram ${nonoSize.id} ${nonoPass}/${sets.length} | dictation outlines ${dict.join(" ")}`,
    );
  }
}

log("");
log(errors === 0 ? "RESULT: 0 errors" : `RESULT: ${errors} errors`);
fs.writeFileSync(nodePath.join(nodePath.dirname(mockPath), "mockup-measure.txt"), `${out.join("\n")}\n`);
process.exitCode = errors === 0 ? 0 : 1;
