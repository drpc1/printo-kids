// Emits TypeScript for catalog objects from the approved mockup (mockup-drawings.json) and, with --into, inserts it into
// the objects file of their category. Reusable: Phase 2 (przyroda) and Phase 3 (budowle).
// Usage (repo root):
//   node --experimental-strip-types context/changes/szablony-przyroda-domy/emit-objects.mts slonecznik szyszka zolad
//   node --experimental-strip-types context/changes/szablony-przyroda-domy/emit-objects.mts --into slonecznik szyszka zolad
//   optional: --file <path> to insert into another file than src/lib/symmetry/objects/<category>.ts
// Without --into the blocks and the array entries are printed. In both modes the emitted code is first compiled in a
// temporary module and every cell of every object, size, base, part and variant is compared with the mockup.
import fs from "node:fs";
import os from "node:os";
import nodePath from "node:path";
import { pathToFileURL } from "node:url";
import { drawing, type SymmetryCell } from "../../../src/lib/symmetry/template-format.ts";

interface Variant {
  lines: string[];
}
interface Size {
  width: number;
  height: number;
  base: string[];
  parts: { id: string; variants: Variant[] }[];
}
interface MockObject {
  id: string;
  categories: string[];
  holeColor: string | null;
  sizes: Record<"half4" | "half6" | "half9", Size>;
}
interface Template {
  id: string;
  width: number;
  height: number;
  holeColor: string | null;
  categories: string[];
  base: SymmetryCell[];
  parts: { id: string; variants: SymmetryCell[][] }[];
}

const here = import.meta.dirname;
const mock = JSON.parse(fs.readFileSync(nodePath.join(here, "mockup-drawings.json"), "utf8")) as {
  approved: boolean;
  objects: MockObject[];
};
if (!mock.approved) throw new Error("mockup not approved");

const SIZES = [
  ["half4", "4"],
  ["half6", "6"],
  ["half9", "9"],
] as const;

/** Constant names in the style of the existing files (English); other ids fall back to the id in capitals. */
const CONST_NAMES: Record<string, string> = {
  slonecznik: "SUNFLOWER",
  szyszka: "PINECONE",
  zolad: "ACORN",
  kosciol: "CHURCH",
  "wieza-zegarowa": "CLOCK_TOWER",
  "brama-zamku": "CASTLE_GATE",
};
const constName = (id: string, size: string): string =>
  `${CONST_NAMES[id] ?? id.toUpperCase().replace(/[^A-Z]/g, "_")}_${size}`;

const args = process.argv.slice(2);
const into = args.includes("--into");
const fileIndex = args.indexOf("--file");
const fileArg = fileIndex >= 0 ? args[fileIndex + 1] : undefined;
const ids = args.filter((arg, index) => !arg.startsWith("--") && !(fileIndex >= 0 && index === fileIndex + 1));
if (ids.length === 0) throw new Error("give the object ids as arguments");
const objects = ids.map((id) => {
  const found = mock.objects.find((object) => object.id === id);
  if (found === undefined) throw new Error(`no object ${id} in mockup-drawings.json`);
  return found;
});
const categories = new Set(objects.map((object) => object.categories.join("+")));
if (categories.size !== 1) throw new Error(`the objects have different categories: ${[...categories].join(", ")}`);
const category = objects[0].categories[0];
const targetFile = fileArg ?? `src/lib/symmetry/objects/${category}.ts`;

/** A variant without empty rows and columns around it, placed back with the top and left offsets of its first cell. */
function drawingCall(lines: string[]): string {
  const filled = lines.flatMap((line, row) => [...line].flatMap((ch, col) => (ch === "." ? [] : [{ row, col }])));
  if (filled.length === 0) return `drawing(["."])`;
  const top = Math.min(...filled.map((cell) => cell.row));
  const bottom = Math.max(...filled.map((cell) => cell.row));
  const left = Math.min(...filled.map((cell) => cell.col));
  const right = Math.max(...filled.map((cell) => cell.col));
  const rows = lines.slice(top, bottom + 1).map((line) => line.slice(left, right + 1));
  const list = `[${rows.map((row) => JSON.stringify(row)).join(", ")}]`;
  if (left > 0) return `drawing(${list}, ${top}, ${left})`;
  return top > 0 ? `drawing(${list}, ${top})` : `drawing(${list})`;
}

/** The base with a comment per row naming the parts that put cells on it. */
function baseCall(spec: Size): string {
  const rows = spec.base.map((line, row) => {
    const touching = spec.parts.filter((part) => part.variants.some((variant) => /[^.]/.test(variant.lines[row])));
    const note =
      touching.length === 0
        ? ""
        : ` ${touching.map((part) => part.id).join(", ")} (${touching.length === 1 ? "part" : "parts"})`;
    return `    ${JSON.stringify(line)}, // ${row}${note}`;
  });
  return `drawing([\n${rows.join("\n")}\n  ])`;
}

const blocks: string[] = [];
for (const object of objects) {
  for (const [key, size] of SIZES) {
    const spec = object.sizes[key];
    const parts = spec.parts
      .map((part) => {
        const variants = part.variants.map((variant) => drawingCall(variant.lines));
        return `    {\n      id: ${JSON.stringify(part.id)},\n      variants: [\n${variants.map((v) => `        ${v},`).join("\n")}\n      ],\n    },`;
      })
      .join("\n");
    blocks.push(
      `const ${constName(object.id, size)}: SymmetryTemplate = {\n  id: ${JSON.stringify(object.id)},\n  width: ${spec.width},\n  height: ${spec.height},\n  holeColor: ${JSON.stringify(object.holeColor)},\n  categories: ${JSON.stringify(object.categories)},\n  base: ${baseCall(spec)},\n  parts: [\n${parts}\n  ],\n};`,
    );
  }
}
const code = blocks.join("\n\n");
const listOf = (size: string): string => objects.map((object) => constName(object.id, size)).join(", ");

// Verification: compile the emitted code in a temporary module and compare every cell with the mockup.
const key = (cell: SymmetryCell): string => `${cell.col},${cell.row},${cell.color}`;
const same = (a: readonly SymmetryCell[], b: readonly SymmetryCell[]): boolean =>
  a.length === b.length && JSON.stringify(a.map(key).sort()) === JSON.stringify(b.map(key).sort());
const formatUrl = pathToFileURL(nodePath.resolve("src/lib/symmetry/template-format.ts")).href;
const tmpDir = fs.mkdtempSync(nodePath.join(os.tmpdir(), "emit-objects-"));
const tmpFile = nodePath.join(tmpDir, "emitted.ts");
fs.writeFileSync(
  tmpFile,
  `import { drawing, type SymmetryTemplate } from ${JSON.stringify(formatUrl)};\n\n${code}\n\nexport const EMITTED: Record<string, SymmetryTemplate[]> = {\n${SIZES.map(([k, s]) => `  ${k}: [${listOf(s)}],`).join("\n")}\n};\n`,
);
const emitted = (await import(pathToFileURL(tmpFile).href)) as { EMITTED: Record<string, Template[]> };
let compared = 0;
for (const [sizeKey] of SIZES) {
  objects.forEach((object, index) => {
    const spec = object.sizes[sizeKey];
    const template = emitted.EMITTED[sizeKey][index];
    const where = `${object.id} ${sizeKey}`;
    if (template.id !== object.id || template.width !== spec.width || template.height !== spec.height)
      throw new Error(`${where}: id or frame differs`);
    if (template.holeColor !== object.holeColor || template.categories.join() !== object.categories.join())
      throw new Error(`${where}: holeColor or categories differ`);
    if (!same(template.base, drawing(spec.base))) throw new Error(`${where}: base differs`);
    if (template.parts.length !== spec.parts.length) throw new Error(`${where}: parts count differs`);
    spec.parts.forEach((part, partIndex) => {
      const built = template.parts[partIndex];
      if (built.id !== part.id || built.variants.length !== part.variants.length)
        throw new Error(`${where} ${part.id}: part id or variant count differs`);
      part.variants.forEach((variant, variantIndex) => {
        if (!same(built.variants[variantIndex], drawing(variant.lines)))
          throw new Error(`${where} ${part.id}[${variantIndex}]: cells differ`);
        compared += 1;
      });
    });
  });
}
fs.rmSync(tmpDir, { recursive: true, force: true });
console.error(`verified: ${compared} variants (plus bases) of ${ids.join(", ")} give the same cells as the mockup`);

if (!into) {
  console.log(code);
  for (const [k, s] of SIZES) console.log(`  ${k}: [..., ${listOf(s)}],`);
} else {
  let source = fs.readFileSync(targetFile, "utf8");
  for (const [, s] of SIZES)
    for (const object of objects)
      if (source.includes(`const ${constName(object.id, s)}:`))
        throw new Error(`${targetFile} already has ${constName(object.id, s)}`);
  const exportMatch = /export const (\w+): SymmetryObjectSizes = \{/.exec(source);
  if (exportMatch === null) throw new Error(`${targetFile}: no exported SymmetryObjectSizes`);
  source = source.replace(exportMatch[0], () => `${code}\n\n${exportMatch[0]}`);
  for (const [k, s] of SIZES) {
    const re = new RegExp(`(  ${k}: \\[[^\\]]*?)\\],`);
    if (!re.test(source)) throw new Error(`${targetFile}: no ${k} array`);
    source = source.replace(re, (_match, head: string) => `${head}, ${listOf(s)}],`);
  }
  fs.writeFileSync(targetFile, source);
  console.error(`inserted ${objects.length} objects into ${targetFile} (run prettier on it)`);
}
