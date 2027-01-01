// Portuguese cards with colours on, for the banner of the Portuguese feedback form. Sequences and sudoku are the catalog
// thumbnails recoloured with the crayons of their cards; symmetry is a Christmas tree, as on the Polish banner.
// Run: node --experimental-strip-types colour-cards.mjs, then node render-banner.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { layoutPlainInstruction } from "../../../../src/lib/sheet/plain-instruction.ts";
import { symmetryPlainInstruction } from "../../../../src/lib/sheet/card-instructions.ts";
import { generateSequenceCard } from "../../../../src/lib/sequence/generate.ts";
import { SEQUENCE_LEVEL_LAT5 } from "../../../../src/lib/sequence/levels.ts";
import { SUDOKU_SHAPE_COLORS } from "../../../../src/lib/sudoku/colors.ts";
import { generateSudokuCard } from "../../../../src/lib/sudoku/generate.ts";
import { symmetryDrawnCells } from "../../../../src/lib/symmetry/colors.ts";
import { generateSymmetryCard } from "../../../../src/lib/symmetry/generate.ts";
import { layoutSymmetrySheet } from "../../../../src/lib/symmetry/layout.ts";
import { symmetryLevelById } from "../../../../src/lib/symmetry/levels.ts";
import { SYMMETRY_SHEET as S } from "../../../../src/lib/symmetry/sheet.ts";

const root = new URL("../../../../", import.meta.url);
const css = readFileSync(new URL("src/styles/global.css", root), "utf8");
/** @param {string} name */
const crayon = (name) => {
  const colour = new RegExp(`--symmetry-${name}: ([^;]+);`).exec(css)?.[1];
  if (colour === undefined) throw new Error(`No --symmetry-${name} in global.css`);
  return colour;
};
/** @param {string} id */
const thumbnail = (id) => readFileSync(new URL(`public/thumbnails/pt/${id}.svg`, root), "utf8");
mkdirSync(new URL("cards/", import.meta.url), { recursive: true });
/** @type {(id: string, svg: string) => void} */
const save = (id, svg) => {
  writeFileSync(new URL(`cards/${id}.svg`, import.meta.url), svg);
};

// The same generator as scripts/build-thumbnails.mjs, so the same seed gives the same card.
/** @param {number} seed */
function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fills the n-th shape of the thumbnail with the n-th colour; the counts must agree.
 * @param {string} svg
 * @param {RegExp} pattern
 * @param {string[]} colours
 */
function recolour(svg, pattern, colours) {
  let index = 0;
  const out = svg.replace(pattern, (tag) => {
    const colour = colours[index++];
    return tag.replace(/ (fill|stroke)="[^"]*"/g, "").replace("/>", ` fill="${colour}" stroke="${colour}"/>`);
  });
  if (index !== colours.length) throw new Error(`${index} shapes in the thumbnail, ${colours.length} on the card`);
  return out;
}

const sequence = generateSequenceCard(mulberry32(20261025), null, SEQUENCE_LEVEL_LAT5);
/** @type {Record<string, string>} */
const shapeCrayons = { ...sequence.shapeColors };
const sequenceColours = sequence.rows.flatMap((row) =>
  row.values.filter((_, i) => !row.gaps.includes(i)).map((shape) => crayon(shapeCrayons[String(shape)])),
);
save("sequences", recolour(thumbnail("sekwencje"), /<(circle|path|polygon) [^>]*\/>/g, sequenceColours));

const sudoku = generateSudokuCard(mulberry32(20261025), null);
const sudokuColours = sudoku.givens
  .flat()
  .filter((symbol) => symbol !== null)
  .map((symbol) => crayon(SUDOKU_SHAPE_COLORS[sudoku.shapes[symbol]]));
save("sudoku", recolour(thumbnail("sudoku"), /<path [^>]*\/>/g, sudokuColours));

let card = null;
for (let seed = 1; seed < 500 && !card?.key.includes("choinka"); seed += 1) {
  card = generateSymmetryCard(mulberry32(seed), null, symmetryLevelById("lat5"), "przyroda");
}
if (!card?.key.includes("choinka")) throw new Error("No Christmas tree in 500 seeds");
const plain = layoutPlainInstruction(symmetryPlainInstruction("pt"));
const { grid, axis, instruction } = layoutSymmetrySheet({
  ...S,
  columns: card.columns,
  rows: card.rows,
  cellSize: card.cellSize,
  instructionHeight: plain.height,
});
const size = grid.width / card.columns;
/** @type {(x1: number, y1: number, x2: number, y2: number) => string} */
const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const right = grid.x + grid.width;
const bottom = grid.y + grid.height;
save(
  "symmetry",
  [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S.pageWidth} ${S.pageHeight}"><rect width="100%" height="100%" fill="#fff"/>`,
    ...plain.lines.map(
      (text, i) =>
        `<text x="${S.pageWidth / 2}" y="${instruction.y - plain.height / 2 + plain.baselines[i]}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${plain.size}" text-anchor="middle">${text}</text>`,
    ),
    ...symmetryDrawnCells(card, true).map(({ cell, fill, opacity }) => {
      const colour = fill.replace(/var\(--symmetry-(\w+)\)/, (_, /** @type {string} */ name) => crayon(name));
      if (colour.includes("var(")) throw new Error(`Unresolved colour ${fill}`);
      return `<rect x="${grid.x + cell.col * size}" y="${grid.y + cell.row * size}" width="${size}" height="${size}" fill="${colour}" opacity="${opacity}"/>`;
    }),
    `<g stroke="#000" stroke-width="${S.gridStroke}">`,
    ...Array.from({ length: card.columns - 1 }, (_, i) =>
      line(grid.x + (i + 1) * size, grid.y, grid.x + (i + 1) * size, bottom),
    ),
    ...Array.from({ length: card.rows - 1 }, (_, i) =>
      line(grid.x, grid.y + (i + 1) * size, right, grid.y + (i + 1) * size),
    ),
    `</g><rect x="${grid.x}" y="${grid.y}" width="${grid.width}" height="${grid.height}" fill="none" stroke="#000" stroke-width="${S.frameStroke}"/>`,
    `<g stroke="#000" stroke-width="${S.axisStroke}" stroke-dasharray="${S.axisDash}">${line(axis.x1, axis.y1, axis.x2, axis.y2)}</g></svg>`,
  ].join("\n"),
);
