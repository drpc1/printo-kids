// Adds the approved daffodil (żonkil) to src/lib/symmetry/objects/wiosna.ts from mockup-drawings.json. Run once.
// Usage (repo root): node --experimental-strip-types context/changes/seasons-spring-more-objects/emit-wiosna.mts
import fs from "node:fs";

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

const mock = JSON.parse(fs.readFileSync("context/changes/seasons-spring-more-objects/mockup-drawings.json", "utf8")) as {
  approved: boolean;
  objects: MockObject[];
};
// Approved by the user on 2026-12-06: żonkil (objects), kurczak and jaskółka (dictation shapes). The rest was dropped.
const APPROVED = ["zonkil"];
mock.objects = mock.objects.filter((object) => APPROVED.includes(object.id));

const SIZES = [
  ["half4", "4"],
  ["half6", "6"],
  ["half9", "9"],
] as const;

/** Only the rows with cells, and the top offset of the first one. */
function trimmed(lines: string[]): { rows: string[]; top: number } {
  const used = lines.map((line, row) => (/[^.]/.test(line) ? row : -1)).filter((row) => row >= 0);
  if (used.length === 0) return { rows: [], top: 0 };
  const top = used[0];
  return { rows: lines.slice(top, used[used.length - 1] + 1), top };
}

function drawingCall(lines: string[]): string {
  const { rows, top } = trimmed(lines);
  const list = `[${rows.map((row) => JSON.stringify(row)).join(", ")}]`;
  return top === 0 ? `drawing(${list})` : `drawing(${list}, ${top})`;
}

const constName = (object: MockObject, size: string): string =>
  `${object.id.toUpperCase().replace(/[^A-Z]/g, "_")}_${size}`;

const blocks: string[] = [];
for (const object of mock.objects) {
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
      `const ${constName(object, size)}: SymmetryTemplate = {\n  id: ${JSON.stringify(object.id)},\n  width: ${spec.width},\n  height: ${spec.height},\n  holeColor: ${JSON.stringify(object.holeColor)},\n  categories: ${JSON.stringify(object.categories)},\n  base: ${drawingCall(spec.base)},\n  parts: [\n${parts}\n  ],\n};`,
    );
  }
}

const file = "src/lib/symmetry/objects/wiosna.ts";
const current = fs.readFileSync(file, "utf8");
if (current.includes("ZONKIL_4")) throw new Error("already added");
const marker = "export const WIOSNA";
let next = current.replace(marker, () => `${blocks.join("\n\n")}\n\n${marker}`);
for (const [key, size] of SIZES) {
  next = next.replace(new RegExp(`(  ${key}: \[[^\]]*)\]`), (_all, head: string) => `${head}, ZONKIL_${size}]`);
}
fs.writeFileSync(file, next);
console.log("added ZONKIL to wiosna.ts");
