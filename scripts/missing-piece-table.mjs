// Measures the pieces of every drawing of "Brakujący element" and writes src/lib/missing-piece/pieces.data.ts. Run it
// after a change of a drawing PNG, of the lists in pictures.ts or of the measures and limits in measure.ts:
//   npm run missing-piece:table
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prettier from "prettier";
import { MISSING_PIECE_PICTURES } from "../src/lib/missing-piece/pictures.ts";
import { encodePicture } from "../src/lib/missing-piece/table.ts";
import { decodeDrawing, picturePixels } from "./missing-piece-pixels.mjs";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/lib/missing-piece/pieces.data.ts");

const rows = [];
for (const id of MISSING_PIECE_PICTURES) {
  const encoded = encodePicture(picturePixels(id, await decodeDrawing(id)));
  rows.push(`${JSON.stringify(id)}: "${encoded}",`);
}

const source = `// Written by \`npm run missing-piece:table\` (scripts/missing-piece-table.mjs); do not edit by hand. For every picture the
// answers of measure.ts about its pieces, packed by table.ts; pieces.test.ts counts them again from the PNG files.
export const PIECE_TABLE: Readonly<Record<string, string>> = {
${rows.join("\n")}
};
`;
const options = await prettier.resolveConfig(out);
writeFileSync(out, await prettier.format(source, { ...options, filepath: out }));
console.log(`${rows.length} pictures written to pieces.data.ts`);
