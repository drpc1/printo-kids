// Adds the approved croissant (rogalik) template to src/lib/symmetry/objects/jedzenie.ts from rogalik-mockup.json. Run once.
// Usage (repo root): node --experimental-strip-types context/changes/gh555-dyktando-ksztalty/emit-rogalik.mts
// Note: the regex that registers ROGALIK_4/6/9 in the JEDZENIE lists did not match; they were added by hand (sed).
import fs from "node:fs";

interface Size {
  width: number;
  height: number;
  base: string[];
  parts: { id: string; variants: { lines: string[] }[] }[];
}
interface MockObject {
  id: string;
  categories: string[];
  holeColor: string | null;
  sizes: Record<"half4" | "half6" | "half9", Size>;
}

const mock = JSON.parse(
  fs.readFileSync("context/changes/gh555-dyktando-ksztalty/rogalik-mockup.json", "utf8"),
) as { objects: MockObject[] };
const object = mock.objects.find((candidate) => candidate.id === "rogalik");
if (object === undefined) throw new Error("no rogalik in the mockup");

const SIZES = [
  ["half4", "4"],
  ["half6", "6"],
  ["half9", "9"],
] as const;

/** Only the rows with cells, and the top offset of the first one. */
function trimmed(lines: string[]): { rows: string[]; top: number } {
  const used = lines.map((line, row) => (/[^.]/.test(line) ? row : -1)).filter((row) => row >= 0);
  if (used.length === 0) return { rows: [], top: 0 };
  return { rows: lines.slice(used[0], used[used.length - 1] + 1), top: used[0] };
}

function drawingCall(lines: string[]): string {
  const { rows, top } = trimmed(lines);
  const list = `[${rows.map((row) => JSON.stringify(row)).join(", ")}]`;
  return top === 0 ? `drawing(${list})` : `drawing(${list}, ${top})`;
}

const blocks: string[] = [];
for (const [key, size] of SIZES) {
  const spec = object.sizes[key];
  const parts = spec.parts
    .map(
      (part) =>
        `    {\n      id: ${JSON.stringify(part.id)},\n      variants: [\n${part.variants
          .map((variant) => `        ${drawingCall(variant.lines)},`)
          .join("\n")}\n      ],\n    },`,
    )
    .join("\n");
  blocks.push(
    `const ROGALIK_${size}: SymmetryTemplate = {\n  id: "rogalik",\n  width: ${spec.width},\n  height: ${spec.height},\n  holeColor: ${JSON.stringify(object.holeColor)},\n  categories: ${JSON.stringify(object.categories)},\n  base: ${drawingCall(spec.base)},\n  parts: [\n${parts}\n  ],\n};`,
  );
}

const file = "src/lib/symmetry/objects/jedzenie.ts";
const current = fs.readFileSync(file, "utf8");
if (current.includes("ROGALIK_4")) throw new Error("already added");
const marker = "export const JEDZENIE";
let next = current.replace(
  marker,
  () =>
    `// Croissant: wide and low like the car and the bus. Drawn for the approved mockup (context/changes/gh555-dyktando-ksztalty/rogalik-mockup.json, 2026-12-08).\n\n${blocks.join("\n\n")}\n\n${marker}`,
);
for (const [key, size] of SIZES) {
  next = next.replace(new RegExp(`(  ${key}: \[[^\]]*)\]`), (_all, head: string) => `${head}, ROGALIK_${size}]`);
}
fs.writeFileSync(file, next);
console.log("added ROGALIK to jedzenie.ts");
