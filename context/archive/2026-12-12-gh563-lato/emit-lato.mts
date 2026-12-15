// Writes src/lib/symmetry/objects/lato.ts from the approved mockup (mockup-drawings.json).
// Usage (repo root): node --experimental-strip-types context/changes/gh563-lato/emit-lato.mts
// The mockup file keeps "approved": false from build-drawings.mts; the approval is Phase 1 of plan.md (commit 5d7720fb,
// iteration 3: muszla and lody w rożku dropped), so this script does not check the flag.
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

const mock = JSON.parse(fs.readFileSync("context/changes/gh563-lato/mockup-drawings.json", "utf8")) as {
  objects: MockObject[];
};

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

const ids = mock.objects.map((object) => object.id);
const listOf = (size: string): string =>
  ids.map((id) => `${id.toUpperCase().replace(/[^A-Z]/g, "_")}_${size}`).join(", ");

const header = `import { drawing, type SymmetryObjectSizes, type SymmetryTemplate } from "../template-format.ts";

// Lato. Drawn from the approved mockup (context/changes/gh563-lato/mockup-drawings.json, approved 2026-12-13): the
// first variant of every part gives the mockup picture. Half sizes as in the other catalog files: 4 by 12 (4 lat),
// 6 by 15 (5 and 6 lat), 9 by 24 (7 lat). The strawberry, the pineapple, the cactus, the sunflower, the lighthouse and
// the ladybird stay in their own files with Lato added. The category has a date window (see OBJECT_CATEGORIES).
`;

const footer = `export const LATO: SymmetryObjectSizes = {
  half4: [${listOf("4")}],
  half6: [${listOf("6")}],
  half9: [${listOf("9")}],
};
`;

const out = `${header}\n${blocks.join("\n\n")}\n\n${footer}`;
fs.writeFileSync("src/lib/symmetry/objects/lato.ts", out);
console.log("written lato.ts with", ids.length, "objects");
