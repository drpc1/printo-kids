// Builds the catalog thumbnails of the maze, shop, symmetry, sudoku, sequence, nonogram, dictation, money, odd-one-out, copy-drawing, pattern-lines, math-crossword, clock, coding, size-order, number-maze, shadows and count cards from the real generators and the real
// sheet layouts, one set per language of the registry (public/thumbnails/<language>/). Each card has its own fixed seed,
// so re-running yields byte-identical files. Run: npm run thumbnails
// Literal colors are allowed here: the output is a static public asset, not a page or component.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LANGUAGES } from "../src/i18n/languages.ts";
import { writeMoneyValues } from "../src/lib/money/write-values.ts";
import { shopPlainInstruction } from "../src/lib/sheet/card-instructions.ts";
import { generateShopCard } from "../src/lib/shop/generate.ts";
import { layoutShopSheet, shopPileArea, shopTagPath } from "../src/lib/shop/layout.ts";
import { DEFAULT_SHOP_LEVEL, shopLevelById } from "../src/lib/shop/levels.ts";
import { shopSheetPicture } from "../src/lib/shop/pictures.ts";
import { SHOP_SHEET } from "../src/lib/shop/sheet.ts";
import { t } from "../src/i18n/t.ts";
import { mazeEngine } from "../src/lib/maze/engine.ts";
import { levelById } from "../src/lib/maze/levels.ts";
import { layoutSheet } from "../src/lib/sheet/layout.ts";
import { collectWalls } from "../src/lib/sheet/walls.ts";
import { generateSymmetryCard } from "../src/lib/symmetry/generate.ts";
import { symmetryLevelById } from "../src/lib/symmetry/levels.ts";
import { layoutSymmetrySheet } from "../src/lib/symmetry/layout.ts";
import { SYMMETRY_SHEET } from "../src/lib/symmetry/sheet.ts";
import { sudokuBlock } from "../src/lib/sudoku/block.ts";
import { generateSudokuCard } from "../src/lib/sudoku/generate.ts";
import { layoutSudokuSheet } from "../src/lib/sudoku/layout.ts";
import { SUDOKU_SHEET } from "../src/lib/sudoku/sheet.ts";
import { sudokuShapePath } from "../src/lib/sudoku/shapes.ts";
import { generateSequenceCard } from "../src/lib/sequence/generate.ts";
import { layoutSequenceSheet } from "../src/lib/sequence/layout.ts";
import { SEQUENCE_LEVEL_LAT5 } from "../src/lib/sequence/levels.ts";
import { SEQUENCE_SHEET } from "../src/lib/sequence/sheet.ts";
import { sequenceShapeOutline } from "../src/lib/sequence/shapes.ts";
import { generateNonogramCard } from "../src/lib/nonogram/generate.ts";
import { blockLines, layoutNonogramSheet, longestClues } from "../src/lib/nonogram/layout.ts";
import { NONOGRAM_SHEET } from "../src/lib/nonogram/sheet.ts";
import { DEFAULT_NONOGRAM_SIZE_ID, nonogramSizeById } from "../src/lib/nonogram/sizes.ts";
import { generateDictationCard } from "../src/lib/dictation/generate.ts";
import { layoutDictationSheet } from "../src/lib/dictation/layout.ts";
import { DICTATION_LEVEL_LAT6 } from "../src/lib/dictation/levels.ts";
import { DICTATION_SHEET, formatDictationCommand } from "../src/lib/dictation/sheet.ts";
import { defaultMoneyCurrency, moneyCurrencyById } from "../src/lib/money/currencies.ts";
import { generateMoneyCard } from "../src/lib/money/generate.ts";
import { layoutMoneySheet, layoutPile } from "../src/lib/money/layout.ts";
import { DEFAULT_MONEY_LEVEL_ID, moneyLevelById } from "../src/lib/money/levels.ts";
import { MONEY_SHEET } from "../src/lib/money/sheet.ts";
import { generateOddOneOutCard } from "../src/lib/odd-one-out/generate.ts";
import { itemDrawing } from "../src/lib/odd-one-out/rules.ts";
import { groupLayout, iconSize, layoutOddOneOutSheet, shapeDrawSize } from "../src/lib/odd-one-out/layout.ts";
import { DEFAULT_ODD_ONE_OUT_LEVEL_ID, oddOneOutLevelById } from "../src/lib/odd-one-out/levels.ts";
import { ODD_ONE_OUT_SHEET } from "../src/lib/odd-one-out/sheet.ts";
import { generateCopyDrawingCard } from "../src/lib/copy-drawing/generate.ts";
import { layoutCopyDrawingSheet } from "../src/lib/copy-drawing/layout.ts";
import { copyDrawingLevelById, DEFAULT_COPY_DRAWING_LEVEL_ID } from "../src/lib/copy-drawing/levels.ts";
import { COPY_DRAWING_SHEET } from "../src/lib/copy-drawing/sheet.ts";
import { generateMathCrosswordCard } from "../src/lib/math-crossword/generate.ts";
import { layoutMathCrosswordSheet } from "../src/lib/math-crossword/layout.ts";
import { DEFAULT_MATH_CROSSWORD_LEVEL_ID, mathCrosswordLevelById } from "../src/lib/math-crossword/levels.ts";
import { MATH_CROSSWORD_SHEET } from "../src/lib/math-crossword/sheet.ts";
import { generatePatternLinesCard } from "../src/lib/pattern-lines/generate.ts";
import { layoutPatternLinesSheet } from "../src/lib/pattern-lines/layout.ts";
import { DEFAULT_PATTERN_LINES_LEVEL_ID, patternLinesLevelById } from "../src/lib/pattern-lines/levels.ts";
import { rowGeometry } from "../src/lib/pattern-lines/paths.ts";
import { PATTERN_LINES_SHEET } from "../src/lib/pattern-lines/sheet.ts";
import { formatClockTime } from "../src/lib/clock/card.ts";
import { generateClockCard } from "../src/lib/clock/generate.ts";
import { drawDial, layoutClockSheet } from "../src/lib/clock/layout.ts";
import { clockLevelById, clockModeById } from "../src/lib/clock/levels.ts";
import { CLOCK_SHEET } from "../src/lib/clock/sheet.ts";
import { generateCodingCard } from "../src/lib/coding/generate.ts";
import { layoutCodingSheet, startTextSize } from "../src/lib/coding/layout.ts";
import {
  clockPlainInstruction,
  codingPlainInstruction,
  copyDrawingPlainInstruction,
  dictationPlainInstruction,
  mathCrosswordPlainInstruction,
  moneyPlainInstruction,
  nonogramPlainInstruction,
  numberMazePlainInstruction,
  oddOneOutPlainInstruction,
  patternLinesPlainInstruction,
  sequencePlainInstruction,
  shadowsPlainInstruction,
  sizeOrderPlainInstruction,
  countPlainInstruction,
  sudokuPlainInstruction,
  symmetryPlainInstruction,
} from "../src/lib/sheet/card-instructions.ts";
import { layoutPlainInstruction } from "../src/lib/sheet/plain-instruction.ts";
import { codingInstructionKey, codingLevelById, codingModeById } from "../src/lib/coding/levels.ts";
import { CODING_SHEET } from "../src/lib/coding/sheet.ts";
import { generateSizeOrderCard } from "../src/lib/size-order/generate.ts";
import { drawingBounds } from "../src/lib/drawings/bounds.ts";
import { cardDrawingById } from "../src/lib/drawings/catalog.ts";
import { sheetPicture } from "../src/lib/drawings/gray.ts";
import { generateCountCard } from "../src/lib/count/generate.ts";
import { pictureField, layoutCountSheet } from "../src/lib/count/layout.ts";
import {
  countAnswerModeById,
  countLevelById,
  DEFAULT_COUNT_ANSWER_MODE,
  DEFAULT_COUNT_LEVEL_ID,
} from "../src/lib/count/levels.ts";
import { COUNT_SHEET } from "../src/lib/count/sheet.ts";
import { layoutSizeOrderSheet } from "../src/lib/size-order/layout.ts";
import { DEFAULT_SIZE_ORDER_LEVEL_ID, sizeOrderLevelById } from "../src/lib/size-order/levels.ts";
import { SIZE_ORDER_SHEET } from "../src/lib/size-order/sheet.ts";
import { generateNumberMazeCard } from "../src/lib/number-maze/generate.ts";
import { layoutNumberMazeSheet } from "../src/lib/number-maze/layout.ts";
import { DEFAULT_NUMBER_MAZE_LEVEL_ID, numberMazeLevelById } from "../src/lib/number-maze/levels.ts";
import { NUMBER_MAZE_SHEET } from "../src/lib/number-maze/sheet.ts";
import { shadowPictureById } from "../src/lib/shadows/families.ts";
import { generateShadowsCard } from "../src/lib/shadows/generate.ts";
import { layoutShadowsSheet } from "../src/lib/shadows/layout.ts";
import { DEFAULT_SHADOWS_LEVEL_ID, shadowsLevelById } from "../src/lib/shadows/levels.ts";
import { PICTURE_BOX, PICTURE_LINE_WIDTH } from "../src/lib/shadows/picture-format.ts";
import { SHADOWS_SHEET } from "../src/lib/shadows/sheet.ts";

const SEED = 20261023;
const LEVEL_ID = "lat5";
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const INSET = 10;
const CHARACTER_MARK_SIZE = 30;
const SHEET_LABEL_SIZE = 7;
const WALL_WIDTH = 0.65;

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

function num(value) {
  return String(Math.round(value * 1000) / 1000);
}

/** Where the thumbnail of a card in a language is written; `thumbnailOf` in src/lib/cards.ts gives its address. */
function outputFile(language, cardId) {
  const file = resolve(dirname(fileURLToPath(import.meta.url)), "../public/thumbnails", language, `${cardId}.svg`);
  mkdirSync(dirname(file), { recursive: true });
  return file;
}

// The instruction of a card without a character, drawn from the same `layoutPlainInstruction` as PlainInstruction.tsx:
// the same lines, height and baselines (no dominant-baseline). `top` is where the instruction starts on the page.
function plainInstructionSvg(layout, pageWidth, top) {
  return layout.lines
    .map(
      (line, index) =>
        `<text x="${num(pageWidth / 2)}" y="${num(top + layout.baselines[index])}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${layout.sizes[index]}" text-anchor="middle">${line.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</text>`,
    )
    .join("\n");
}

function label(anchor) {
  return `<text x="${num(anchor.x)}" y="${num(anchor.y)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${SHEET_LABEL_SIZE}" text-anchor="${anchor.textAnchor}" dominant-baseline="middle">${anchor.text}</text>`;
}

// Pictures of the "Cienie" catalog, shared by the size-order card (its drawing rows) and the shadows card: the picture
// colors read from src/styles/global.css (--picture-*), a picture in two passes (outlines, then fills, then details) and
// a shadow as the body shapes in black. A raster picture (an image cut from a sheet) is embedded as a data URI, because
// a thumbnail is shown as an <img> and cannot load another file.
const shadowsCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../src/styles/global.css"), "utf8");
const PICTURE_HEX = Object.fromEntries(
  [...shadowsCss.matchAll(/--picture-(\w+): (#[0-9a-f]{6});/g)].map((match) => [match[1], match[2]]),
);
const SHADOW_OUTLINE = 2 * PICTURE_LINE_WIDTH;

function shadowShapeSvg(shape, color, pad) {
  const edge = pad > 0 ? ` stroke="${color}" stroke-width="${pad}" stroke-linejoin="round"` : "";
  switch (shape.kind) {
    case "path":
      return `<path d="${shape.d}" fill="${color}"${edge}/>`;
    case "rect":
      return `<rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" rx="${shape.rx ?? 0}" fill="${color}"${edge}/>`;
    case "circle":
      return `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}" fill="${color}"${edge}/>`;
    case "ellipse":
      return `<ellipse cx="${shape.cx}" cy="${shape.cy}" rx="${shape.rx}" ry="${shape.ry}" transform="rotate(${shape.rotate ?? 0} ${shape.cx} ${shape.cy})" fill="${color}"${edge}/>`;
    default:
      return `<path d="${shape.d}" fill="none" stroke="${color}" stroke-width="${num(shape.width - SHADOW_OUTLINE + pad)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
}

function shadowsPictureSvg(id, field, shadow, picture = cardDrawingById(id) ?? shadowPictureById(id)) {
  if (picture === undefined) {
    throw new Error(`Unknown shadows picture ${id}`);
  }
  if (picture.raster !== undefined) {
    const png = readFileSync(
      resolve(
        dirname(fileURLToPath(import.meta.url)),
        `../public${shadow ? picture.raster.shadow : picture.raster.image}`,
      ),
    );
    return `<g transform="translate(${num(field.x)} ${num(field.y)}) scale(${num(field.size / PICTURE_BOX)})"><image href="data:image/png;base64,${png.toString("base64")}" width="${PICTURE_BOX}" height="${PICTURE_BOX}"/></g>`;
  }
  const body = picture.shapes.filter((shape) => shape.detail !== true);
  const details = picture.shapes.filter((shape) => shape.detail === true);
  const parts = shadow
    ? body.map((shape) => shadowShapeSvg(shape, "#000", SHADOW_OUTLINE))
    : [
        ...body.map((shape) => shadowShapeSvg(shape, PICTURE_HEX.line, SHADOW_OUTLINE)),
        ...body.map((shape) => shadowShapeSvg(shape, PICTURE_HEX[shape.paint], 0)),
        ...details.flatMap((shape) =>
          shape.kind === "stroke"
            ? [
                `<path d="${shape.d}" fill="none" stroke="${PICTURE_HEX[shape.paint]}" stroke-width="${shape.width}" stroke-linecap="round" stroke-linejoin="round"/>`,
              ]
            : [
                shadowShapeSvg(shape, PICTURE_HEX.line, SHADOW_OUTLINE),
                shadowShapeSvg(shape, PICTURE_HEX[shape.paint], 0),
              ],
        ),
      ];
  return `<g transform="translate(${num(field.x)} ${num(field.y)}) scale(${num(field.size / PICTURE_BOX)})">${parts.join("")}</g>`;
}

// A drawing of the card catalog without colors: its gray copy.
function grayPictureSvg(id, field) {
  const picture = cardDrawingById(id);
  if (picture === undefined) {
    throw new Error(`Unknown card drawing ${id}`);
  }
  return shadowsPictureSvg(id, field, false, sheetPicture(picture, false));
}

// One pile of coins and notes in its frame, as MoneyPile.tsx draws it without colors.
function moneyPileSvg(values, area, currency) {
  const MONEY = MONEY_SHEET;
  const symbol = currency === "pln" ? null : moneyCurrencyById(currency).symbol;
  const font = `font-family="ui-sans-serif, system-ui, sans-serif" font-weight="${MONEY.fontWeight}" text-anchor="middle" dominant-baseline="central" fill="#000"`;
  const lines = [];
  lines.push(
    `<rect x="${num(area.x)}" y="${num(area.y)}" width="${num(area.width)}" height="${num(area.height)}" rx="${MONEY.pileFrameRadius}" fill="none" stroke="#000" stroke-width="${MONEY.pileFrameStroke}"/>`,
  );
  const laid = layoutPile(values, area.innerWidth, currency);
  const left = area.x + MONEY.pilePadding;
  const top = area.y + MONEY.pilePadding + (area.innerHeight - laid.height) / 2;
  const lift = symbol === null ? 0 : MONEY.coinValueLift;
  for (const piece of laid.pieces) {
    const x = left + piece.x;
    const y = top + piece.y;
    if (piece.kind === "coin") {
      lines.push(
        `<circle cx="${num(x + piece.width / 2)}" cy="${num(y + piece.height / 2)}" r="${num(piece.width / 2 - MONEY.coinStroke / 2)}" fill="#fff" stroke="#000" stroke-width="${MONEY.coinStroke}"/>`,
        `<text x="${num(x + piece.width / 2)}" y="${num(y + piece.height / 2 - lift)}" font-size="${MONEY.coinFontSize}" ${font}>${piece.value}</text>`,
      );
      if (symbol !== null) {
        lines.push(
          `<text x="${num(x + piece.width / 2)}" y="${num(y + piece.height - MONEY.coinStroke - 1.8)}" font-size="${MONEY.currencySymbolFontSize}" ${font}>${symbol}</text>`,
        );
      }
    } else {
      const inner = MONEY.noteInnerInset;
      lines.push(
        `<rect x="${num(x)}" y="${num(y)}" width="${piece.width}" height="${piece.height}" rx="1" fill="#fff" stroke="#000" stroke-width="${MONEY.noteStroke}"/>`,
        `<rect x="${num(x + inner)}" y="${num(y + inner)}" width="${piece.width - 2 * inner}" height="${piece.height - 2 * inner}" rx="0.6" fill="none" stroke="#000" stroke-width="${MONEY.noteInnerStroke}"/>`,
        `<text x="${num(x + piece.width / 2)}" y="${num(y + piece.height / 2)}" font-size="${MONEY.noteFontSize}" ${font}>${piece.value}</text>`,
      );
      if (symbol !== null) {
        // At the top right corner of the note, so it ends at its x.
        lines.push(
          `<text x="${num(x + piece.width - inner - 1)}" y="${num(y + inner + 1.4)}" font-size="${MONEY.currencySymbolFontSize}" ${font.replace('text-anchor="middle"', 'text-anchor="end"')}>${symbol}</text>`,
        );
      }
    }
  }
  return lines;
}

/**
 * Every card with the printed words of one language; the seeds are fixed, so the tasks are the same in all of them,
 * except "Kto ma więcej", which is drawn in the default currency of the language.
 */
function buildThumbnails(language) {
  const level = levelById(LEVEL_ID);
  const maze = mazeEngine.generate({ level: LEVEL_ID, shape: "kwadraty" }, mulberry32(SEED), null).card;

  const sheet = layoutSheet({
    pageWidth: PAGE_WIDTH,
    pageHeight: PAGE_HEIGHT,
    inset: INSET,
    columns: maze.width,
    rows: maze.height,
    entranceColumn: maze.entrance.col,
    exitColumn: maze.exit.col,
    markSize: CHARACTER_MARK_SIZE,
    characterSelected: false,
    levelShowsCharacter: level.showCharacter,
    labelHeight: SHEET_LABEL_SIZE,
    startText: t(language, "sheet.label.start"),
    finishText: t(language, "sheet.label.finish"),
  });
  const cellSize = sheet.maze.width / maze.width;
  const walls = collectWalls(maze, sheet.maze.x, sheet.maze.y, cellSize);

  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}" width="${PAGE_WIDTH}" height="${PAGE_HEIGHT}">`,
    `<rect width="${PAGE_WIDTH}" height="${PAGE_HEIGHT}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${PAGE_WIDTH - 0.5}" height="${PAGE_HEIGHT - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
  ];
  if (sheet.start !== null) {
    lines.push(label(sheet.start));
  }
  lines.push(label(sheet.meta));
  lines.push(
    `<g fill="none" stroke="#000" stroke-linecap="square" stroke-linejoin="miter" stroke-width="${WALL_WIDTH}">`,
  );
  for (const wall of walls) {
    lines.push(`<line x1="${num(wall.x1)}" y1="${num(wall.y1)}" x2="${num(wall.x2)}" y2="${num(wall.y2)}"/>`);
  }
  lines.push("</g>", "</svg>", "");

  const outFile = outputFile(language, "labirynt");
  writeFileSync(outFile, lines.join("\n"));
  console.log(`Wrote ${outFile} (${walls.length} wall segments)`);

  // Symmetry card: the same elements SymmetrySheet draws (src/components/SymmetryGenerator.tsx), in literal black,
  // with the shared drawing constants from src/lib/symmetry/sheet.ts.
  const SYMMETRY_SEED = 20261024;
  const {
    pageWidth: SYMMETRY_PAGE_WIDTH,
    pageHeight: SYMMETRY_PAGE_HEIGHT,
    inset: SYMMETRY_INSET,
    instructionGap: INSTRUCTION_GAP,
    gridStroke: GRID_STROKE,
    frameStroke: FRAME_STROKE,
    axisStroke: AXIS_STROKE,
    axisDash: AXIS_DASH,
  } = SYMMETRY_SHEET;

  const card = generateSymmetryCard(mulberry32(SYMMETRY_SEED), null, symmetryLevelById("lat5"));
  if (card === null) {
    throw new Error(`Seed ${SYMMETRY_SEED} did not produce a valid symmetry card`);
  }

  const symmetryPlain = layoutPlainInstruction(symmetryPlainInstruction(language));
  const symmetrySheet = layoutSymmetrySheet({
    pageWidth: SYMMETRY_PAGE_WIDTH,
    pageHeight: SYMMETRY_PAGE_HEIGHT,
    inset: SYMMETRY_INSET,
    columns: card.columns,
    rows: card.rows,
    cellSize: card.cellSize,
    instructionHeight: symmetryPlain.height,
    instructionGap: INSTRUCTION_GAP,
  });
  const grid = symmetrySheet.grid;
  const symmetryCellSize = grid.width / card.columns;

  const symmetryLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SYMMETRY_PAGE_WIDTH} ${SYMMETRY_PAGE_HEIGHT}" width="${SYMMETRY_PAGE_WIDTH}" height="${SYMMETRY_PAGE_HEIGHT}">`,
    `<rect width="${SYMMETRY_PAGE_WIDTH}" height="${SYMMETRY_PAGE_HEIGHT}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${SYMMETRY_PAGE_WIDTH - 0.5}" height="${SYMMETRY_PAGE_HEIGHT - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(symmetryPlain, SYMMETRY_PAGE_WIDTH, symmetrySheet.instruction.y - symmetryPlain.height / 2),
    `<g fill="#000">`,
  ];
  for (const cell of card.cells) {
    symmetryLines.push(
      `<rect x="${num(grid.x + cell.col * symmetryCellSize)}" y="${num(grid.y + cell.row * symmetryCellSize)}" width="${num(symmetryCellSize)}" height="${num(symmetryCellSize)}"/>`,
    );
  }
  symmetryLines.push("</g>", `<g fill="none" stroke="#000" stroke-width="${GRID_STROKE}">`);
  for (let index = 1; index < card.columns; index += 1) {
    const x = num(grid.x + index * symmetryCellSize);
    symmetryLines.push(`<line x1="${x}" y1="${num(grid.y)}" x2="${x}" y2="${num(grid.y + grid.height)}"/>`);
  }
  for (let index = 1; index < card.rows; index += 1) {
    const y = num(grid.y + index * symmetryCellSize);
    symmetryLines.push(`<line x1="${num(grid.x)}" y1="${y}" x2="${num(grid.x + grid.width)}" y2="${y}"/>`);
  }
  symmetryLines.push(
    "</g>",
    `<rect x="${num(grid.x)}" y="${num(grid.y)}" width="${num(grid.width)}" height="${num(grid.height)}" fill="none" stroke="#000" stroke-width="${FRAME_STROKE}" stroke-linejoin="miter"/>`,
    `<line x1="${num(symmetrySheet.axis.x1)}" y1="${num(symmetrySheet.axis.y1)}" x2="${num(symmetrySheet.axis.x2)}" y2="${num(symmetrySheet.axis.y2)}" stroke="#000" stroke-width="${AXIS_STROKE}" stroke-dasharray="${AXIS_DASH}"/>`,
    "</svg>",
    "",
  );

  const symmetryOutFile = outputFile(language, "symetria");
  writeFileSync(symmetryOutFile, symmetryLines.join("\n"));
  console.log(`Wrote ${symmetryOutFile} (${card.key}, ${card.cells.length} cells)`);

  // Sudoku card: the same elements SudokuSheet draws (src/components/SudokuGenerator.tsx), in literal black, with the
  // shared drawing constants from src/lib/sudoku/sheet.ts.
  const SUDOKU_SEED = 20261025;
  const sudokuCard = generateSudokuCard(mulberry32(SUDOKU_SEED), null);
  if (sudokuCard === null) {
    throw new Error(`Seed ${SUDOKU_SEED} did not produce a valid sudoku card`);
  }

  const sudokuPlain = layoutPlainInstruction(sudokuPlainInstruction(language));
  const sudokuSheet = layoutSudokuSheet({
    pageWidth: SUDOKU_SHEET.pageWidth,
    pageHeight: SUDOKU_SHEET.pageHeight,
    inset: SUDOKU_SHEET.inset,
    size: sudokuCard.size,
    blockRows: sudokuBlock(sudokuCard.size).rows,
    blockColumns: sudokuBlock(sudokuCard.size).columns,
    cellSize: SUDOKU_SHEET.cellSize[sudokuCard.size],
    instructionLineCount: sudokuPlain.lines.length,
    instructionSize: SUDOKU_SHEET.instructionSize,
    instructionLineGap: SUDOKU_SHEET.instructionLineGap,
    instructionGap: SUDOKU_SHEET.instructionGap,
  });
  const sudokuGrid = sudokuSheet.grid;
  const sudokuShapeSize = SUDOKU_SHEET.cellSize[sudokuCard.size] * SUDOKU_SHEET.shapeScale;
  const sudokuLine = (line, width) =>
    `<line x1="${num(line.x1)}" y1="${num(line.y1)}" x2="${num(line.x2)}" y2="${num(line.y2)}" stroke="#000" stroke-width="${width}"/>`;

  const sudokuLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SUDOKU_SHEET.pageWidth} ${SUDOKU_SHEET.pageHeight}" width="${SUDOKU_SHEET.pageWidth}" height="${SUDOKU_SHEET.pageHeight}">`,
    `<rect width="${SUDOKU_SHEET.pageWidth}" height="${SUDOKU_SHEET.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${SUDOKU_SHEET.pageWidth - 0.5}" height="${SUDOKU_SHEET.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
  ];
  sudokuLines.push(plainInstructionSvg(sudokuPlain, SUDOKU_SHEET.pageWidth, sudokuSheet.instruction.top));
  sudokuLines.push(`<g fill="none" stroke="#000" stroke-width="${SUDOKU_SHEET.shapeStroke}" stroke-linejoin="round">`);
  sudokuCard.givens.forEach((row, r) => {
    row.forEach((symbol, c) => {
      if (symbol === null) {
        return;
      }
      const center = sudokuSheet.cellCenter(r, c);
      sudokuLines.push(
        `<path d="${sudokuShapePath(sudokuCard.shapes[symbol], center.x, center.y, sudokuShapeSize)}"/>`,
      );
    });
  });
  sudokuLines.push("</g>");
  for (const line of sudokuSheet.cellLines) sudokuLines.push(sudokuLine(line, SUDOKU_SHEET.cellStroke));
  for (const line of sudokuSheet.blockLines) sudokuLines.push(sudokuLine(line, SUDOKU_SHEET.blockStroke));
  sudokuLines.push(
    `<rect x="${num(sudokuGrid.x)}" y="${num(sudokuGrid.y)}" width="${num(sudokuGrid.width)}" height="${num(sudokuGrid.height)}" fill="none" stroke="#000" stroke-width="${SUDOKU_SHEET.frameStroke}" stroke-linejoin="miter"/>`,
    "</svg>",
    "",
  );

  const sudokuOutFile = outputFile(language, "sudoku");
  writeFileSync(sudokuOutFile, sudokuLines.join("\n"));
  console.log(`Wrote ${sudokuOutFile} (${sudokuCard.key})`);
  // Sequence card: the same elements SequenceSheet draws (src/components/SequenceGenerator.tsx), in literal black,
  // with the shared drawing constants from src/lib/sequence/sheet.ts and the shape geometry from shapes.ts.
  const SEQUENCE_SEED = 20261025;
  const SEQUENCE = SEQUENCE_SHEET;

  const sequenceCard = generateSequenceCard(mulberry32(SEQUENCE_SEED), null, SEQUENCE_LEVEL_LAT5);
  if (sequenceCard === null) {
    throw new Error(`Seed ${SEQUENCE_SEED} did not produce a valid sequence card`);
  }

  const sequencePlain = layoutPlainInstruction(sequencePlainInstruction(language));
  const sequenceSheet = layoutSequenceSheet({
    pageWidth: SEQUENCE.pageWidth,
    pageHeight: SEQUENCE.pageHeight,
    inset: SEQUENCE.inset,
    fieldsPerRow: sequenceCard.fieldsPerRow,
    rowCount: sequenceCard.rows.length,
    fieldGapRatio: SEQUENCE.fieldGapRatio,
    instructionHeight: sequencePlain.height,
    instructionGap: SEQUENCE.instructionGap,
  });
  const fieldSize = sequenceSheet.fieldSize;
  const shapeSize = fieldSize * SEQUENCE.shapeScale;

  const sequenceLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SEQUENCE.pageWidth} ${SEQUENCE.pageHeight}" width="${SEQUENCE.pageWidth}" height="${SEQUENCE.pageHeight}">`,
    `<rect width="${SEQUENCE.pageWidth}" height="${SEQUENCE.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${SEQUENCE.pageWidth - 0.5}" height="${SEQUENCE.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(sequencePlain, SEQUENCE.pageWidth, sequenceSheet.instruction.y - sequencePlain.height / 2),
  ];
  sequenceCard.rows.forEach((row, rowIndex) => {
    sequenceSheet.rows[rowIndex].fields.forEach((field, fieldIndex) => {
      const empty = row.gaps.includes(fieldIndex);
      const dash = empty ? ` stroke-dasharray="${SEQUENCE.emptyFieldDash}"` : "";
      const stroke = empty ? SEQUENCE.emptyFieldStroke : SEQUENCE.fieldStroke;
      sequenceLines.push(
        `<rect x="${num(field.x)}" y="${num(field.y)}" width="${num(fieldSize)}" height="${num(fieldSize)}" fill="none" stroke="#000" stroke-width="${stroke}"${dash}/>`,
      );
      if (empty) {
        sequenceLines.push(
          `<text x="${num(field.x + fieldSize - SEQUENCE.questionInset)}" y="${num(field.y + SEQUENCE.questionInset)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${SEQUENCE.questionSize}" text-anchor="end" dominant-baseline="hanging">?</text>`,
        );
        return;
      }
      const item = row.values[fieldIndex];
      if (typeof item === "number") {
        throw new Error("The 5 lat thumbnail has shapes only; draw numbers here before using a level that has them");
      }
      const outline = sequenceShapeOutline(item, field.x + fieldSize / 2, field.y + fieldSize / 2, shapeSize);
      const common = `fill="none" stroke="#000" stroke-width="${SEQUENCE.shapeStroke}"`;
      if (outline.kind === "circle") {
        sequenceLines.push(`<circle cx="${num(outline.cx)}" cy="${num(outline.cy)}" r="${num(outline.r)}" ${common}/>`);
      } else if (outline.kind === "path") {
        sequenceLines.push(`<path d="${outline.d}" ${common} stroke-linejoin="round"/>`);
      } else {
        sequenceLines.push(`<polygon points="${outline.points}" ${common} stroke-linejoin="round"/>`);
      }
    });
  });
  sequenceLines.push("</svg>", "");

  const sequenceOutFile = outputFile(language, "sekwencje");
  writeFileSync(sequenceOutFile, sequenceLines.join("\n"));
  console.log(`Wrote ${sequenceOutFile} (${sequenceCard.key.length} key chars)`);

  // Nonogram card: the same elements NonogramSheet draws (src/components/NonogramGenerator.tsx), in literal black, empty
  // (no solution), with the shared drawing constants from src/lib/nonogram/sheet.ts.
  const NONOGRAM_SEED = 20261026;
  const NONOGRAM_SIZE = nonogramSizeById(DEFAULT_NONOGRAM_SIZE_ID);
  const NONOGRAM = NONOGRAM_SHEET;

  const nonogramCard = generateNonogramCard(mulberry32(NONOGRAM_SEED), null, NONOGRAM_SIZE);
  if (nonogramCard === null) {
    throw new Error(`Seed ${NONOGRAM_SEED} did not produce a valid nonogram card`);
  }

  const nonogramPlain = layoutPlainInstruction(nonogramPlainInstruction(language, NONOGRAM.instructionKey));
  const nonogramSheet = layoutNonogramSheet({
    pageWidth: NONOGRAM.pageWidth,
    pageHeight: NONOGRAM.pageHeight,
    inset: NONOGRAM.inset,
    columns: nonogramCard.columns,
    rows: nonogramCard.rows,
    cellSize: nonogramCard.cellSize,
    digitSize: NONOGRAM_SIZE.digitSize,
    ...longestClues(nonogramCard.clues),
    instructionSize: nonogramPlain.height,
    instructionGap: NONOGRAM.instructionGap,
    clueGap: NONOGRAM.clueGap,
    clueSlot: NONOGRAM.clueSlot,
  });
  const nonogramGrid = nonogramSheet.grid;
  const nonogramCell = nonogramCard.cellSize;
  const thickColumns = new Set(blockLines(nonogramCard.columns, NONOGRAM.blockEvery));
  const thickRows = new Set(blockLines(nonogramCard.rows, NONOGRAM.blockEvery));

  const nonogramLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${NONOGRAM.pageWidth} ${NONOGRAM.pageHeight}" width="${NONOGRAM.pageWidth}" height="${NONOGRAM.pageHeight}">`,
    `<rect width="${NONOGRAM.pageWidth}" height="${NONOGRAM.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${NONOGRAM.pageWidth - 0.5}" height="${NONOGRAM.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(nonogramPlain, NONOGRAM.pageWidth, nonogramSheet.instruction.y - nonogramPlain.height / 2),
    `<g fill="none" stroke="#000">`,
  ];
  for (let index = 0; index <= nonogramCard.columns; index += 1) {
    const x = num(nonogramGrid.x + index * nonogramCell);
    const width = thickColumns.has(index) ? NONOGRAM.blockStroke : NONOGRAM.gridStroke;
    nonogramLines.push(
      `<line x1="${x}" y1="${num(nonogramGrid.y)}" x2="${x}" y2="${num(nonogramGrid.y + nonogramGrid.height)}" stroke-width="${width}"/>`,
    );
  }
  for (let index = 0; index <= nonogramCard.rows; index += 1) {
    const y = num(nonogramGrid.y + index * nonogramCell);
    const width = thickRows.has(index) ? NONOGRAM.blockStroke : NONOGRAM.gridStroke;
    nonogramLines.push(
      `<line x1="${num(nonogramGrid.x)}" y1="${y}" x2="${num(nonogramGrid.x + nonogramGrid.width)}" y2="${y}" stroke-width="${width}"/>`,
    );
  }
  nonogramLines.push(
    "</g>",
    `<rect x="${num(nonogramGrid.x)}" y="${num(nonogramGrid.y)}" width="${num(nonogramGrid.width)}" height="${num(nonogramGrid.height)}" fill="none" stroke="#000" stroke-width="${NONOGRAM.frameStroke}" stroke-linejoin="miter"/>`,
    `<g fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${NONOGRAM_SIZE.digitSize}" font-weight="${NONOGRAM.clueFontWeight}" text-anchor="middle" dominant-baseline="central">`,
  );
  nonogramCard.clues.rows.forEach((clue, rowIndex) => {
    clue.forEach((value, position) => {
      nonogramLines.push(
        `<text x="${num(nonogramSheet.rowClueX(clue.length - 1 - position))}" y="${num(nonogramGrid.y + (rowIndex + 0.5) * nonogramCell)}">${value}</text>`,
      );
    });
  });
  nonogramCard.clues.columns.forEach((clue, columnIndex) => {
    clue.forEach((value, position) => {
      nonogramLines.push(
        `<text x="${num(nonogramGrid.x + (columnIndex + 0.5) * nonogramCell)}" y="${num(nonogramSheet.columnClueY(clue.length - 1 - position))}">${value}</text>`,
      );
    });
  });
  nonogramLines.push("</g>", "</svg>", "");

  const nonogramOutFile = outputFile(language, "nonogram");
  writeFileSync(nonogramOutFile, nonogramLines.join("\n"));
  console.log(`Wrote ${nonogramOutFile} (${nonogramCard.key})`);
  // Graphic dictation card: the same elements DictationSheet draws (src/components/DictationGenerator.tsx), in literal
  // black, with the shared drawing constants from src/lib/dictation/sheet.ts. The outline is the answer and is not drawn.
  const DICTATION_SEED = 20261026;
  const DICTATION = DICTATION_SHEET;

  const dictationCard = generateDictationCard(mulberry32(DICTATION_SEED), null, DICTATION_LEVEL_LAT6);
  if (dictationCard === null) {
    throw new Error(`Seed ${DICTATION_SEED} did not produce a valid dictation card`);
  }

  const dictationPlain = layoutPlainInstruction(dictationPlainInstruction(language));
  const dictationSheet = layoutDictationSheet({
    pageWidth: DICTATION.pageWidth,
    pageHeight: DICTATION.pageHeight,
    inset: DICTATION.inset,
    columns: dictationCard.columns,
    rows: dictationCard.rows,
    cellSize: dictationCard.cellSize,
    commandCount: dictationCard.commands.length,
    commandsPerRow: DICTATION_LEVEL_LAT6.commandsPerRow,
    commandRowHeight: DICTATION_LEVEL_LAT6.commandRowHeight,
    instructionSize: dictationPlain.height,
    instructionGap: DICTATION.instructionGap,
    listGap: DICTATION.listGap,
  });
  const dictationGrid = dictationSheet.grid;
  const dictationCell = dictationCard.cellSize;
  const dictationFont = 'font-family="ui-sans-serif, system-ui, sans-serif"';

  const dictationLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${DICTATION.pageWidth} ${DICTATION.pageHeight}" width="${DICTATION.pageWidth}" height="${DICTATION.pageHeight}">`,
    `<rect width="${DICTATION.pageWidth}" height="${DICTATION.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${DICTATION.pageWidth - 0.5}" height="${DICTATION.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(dictationPlain, DICTATION.pageWidth, dictationSheet.instruction.y - dictationPlain.height / 2),
  ];
  dictationCard.commands.forEach((command, index) => {
    const box = dictationSheet.commands[index];
    const inset = DICTATION.commandBoxInset;
    dictationLines.push(
      `<rect x="${num(box.x + inset)}" y="${num(box.y + inset)}" width="${num(box.width - inset * 2)}" height="${num(box.height - inset * 2)}" rx="${DICTATION.commandBoxRadius}" fill="none" stroke="#000" stroke-width="${DICTATION.commandBoxStroke}"/>`,
      `<text x="${num(box.x + DICTATION.commandNumberOffsetX)}" y="${num(box.y + DICTATION.commandNumberOffsetY)}" fill="#71717a" ${dictationFont} font-size="${DICTATION.commandNumberSize}">${index + 1}</text>`,
      `<text x="${num(box.x + box.width / 2)}" y="${num(box.y + box.height / 2 + DICTATION.commandNumberSize / 2)}" fill="#000" ${dictationFont} font-size="${DICTATION_LEVEL_LAT6.commandFontSize}" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${formatDictationCommand(command)}</text>`,
    );
  });
  dictationLines.push(`<g fill="none" stroke="#000" stroke-width="${DICTATION.gridStroke}">`);
  for (let index = 1; index < dictationCard.columns; index += 1) {
    const x = num(dictationGrid.x + index * dictationCell);
    dictationLines.push(
      `<line x1="${x}" y1="${num(dictationGrid.y)}" x2="${x}" y2="${num(dictationGrid.y + dictationGrid.height)}"/>`,
    );
  }
  for (let index = 1; index < dictationCard.rows; index += 1) {
    const y = num(dictationGrid.y + index * dictationCell);
    dictationLines.push(
      `<line x1="${num(dictationGrid.x)}" y1="${y}" x2="${num(dictationGrid.x + dictationGrid.width)}" y2="${y}"/>`,
    );
  }
  dictationLines.push(
    "</g>",
    `<rect x="${num(dictationGrid.x)}" y="${num(dictationGrid.y)}" width="${num(dictationGrid.width)}" height="${num(dictationGrid.height)}" fill="none" stroke="#000" stroke-width="${DICTATION.frameStroke}" stroke-linejoin="miter"/>`,
    `<circle cx="${num(dictationGrid.x + dictationCard.start.col * dictationCell)}" cy="${num(dictationGrid.y + dictationCard.start.row * dictationCell)}" r="${DICTATION.startDotRadius}" fill="#000"/>`,
    "</svg>",
    "",
  );

  const dictationOutFile = outputFile(language, "dyktando");
  writeFileSync(dictationOutFile, dictationLines.join("\n"));
  console.log(`Wrote ${dictationOutFile} (${dictationCard.key}, ${dictationCard.commands.length} commands)`);

  // Money card: the same elements MoneySheet draws (src/components/MoneyGenerator.tsx), in literal black, with the shared
  // drawing constants from src/lib/money/sheet.ts. The band holds the plain instruction (no character). The pieces are
  // those of the currency a page in this language starts with: in pounds the 5 is a note, and the black drawing carries
  // the sign, as MoneyPile.tsx draws it (złoty pieces carry none).
  const MONEY_SEED = 20261101;
  const MONEY = MONEY_SHEET;

  const moneyCurrency = defaultMoneyCurrency(language);
  const moneyCard = generateMoneyCard(
    mulberry32(MONEY_SEED),
    null,
    moneyLevelById(DEFAULT_MONEY_LEVEL_ID, moneyCurrency),
  );
  if (moneyCard === null) {
    throw new Error(`Seed ${MONEY_SEED} did not produce a valid money card`);
  }

  const moneyPlain = layoutPlainInstruction(moneyPlainInstruction(language));
  const moneySheet = layoutMoneySheet({
    pageWidth: MONEY.pageWidth,
    pageHeight: MONEY.pageHeight,
    inset: MONEY.inset,
    rowCount: moneyCard.rows.length,
    bandHeight: MONEY.bandHeight,
    bandGap: MONEY.bandGap,
    rowGap: MONEY.rowGap,
    signSize: MONEY.signSize,
    signGap: MONEY.signGap,
    pilePadding: MONEY.pilePadding,
  });

  const moneyLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MONEY.pageWidth} ${MONEY.pageHeight}" width="${MONEY.pageWidth}" height="${MONEY.pageHeight}">`,
    `<rect width="${MONEY.pageWidth}" height="${MONEY.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${MONEY.pageWidth - 0.5}" height="${MONEY.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(
      moneyPlain,
      MONEY.pageWidth,
      moneySheet.band.y + (moneySheet.band.height - moneyPlain.height) / 2,
    ),
  ];
  moneyCard.rows.forEach((row, rowIndex) => {
    const rowLayout = moneySheet.rows[rowIndex];
    for (const [values, area] of [
      [row.left, rowLayout.left],
      [row.right, rowLayout.right],
    ]) {
      moneyLines.push(...moneyPileSvg(values, area, moneyCard.currency));
    }
    moneyLines.push(
      `<rect x="${num(rowLayout.sign.x)}" y="${num(rowLayout.sign.y)}" width="${rowLayout.sign.size}" height="${rowLayout.sign.size}" rx="2" fill="none" stroke="#000" stroke-width="${MONEY.signStroke}"/>`,
    );
  });
  moneyLines.push("</svg>", "");

  const moneyOutFile = outputFile(language, "pieniadze");
  writeFileSync(moneyOutFile, moneyLines.join("\n"));
  console.log(`Wrote ${moneyOutFile} (${moneyCard.key.length} key chars)`);

  // Odd-one-out card: the same elements OddOneOutSheet draws (src/components/OddOneOutGenerator.tsx), in literal black
  // and white at the default level without colors, with the shared drawing constants from src/lib/odd-one-out/sheet.ts.
  // The band holds the plain instruction (no character).
  const ODD_SEED = 20261108;
  const ODD = ODD_ONE_OUT_SHEET;
  const oddLevel = oddOneOutLevelById(DEFAULT_ODD_ONE_OUT_LEVEL_ID);

  const oddCard = generateOddOneOutCard(mulberry32(ODD_SEED), null, oddLevel, false);
  if (oddCard === null) {
    throw new Error(`Seed ${ODD_SEED} did not produce a valid odd-one-out card`);
  }

  const oddPlain = layoutPlainInstruction(oddOneOutPlainInstruction(language));
  const oddSheet = layoutOddOneOutSheet({
    pageWidth: ODD.pageWidth,
    pageHeight: ODD.pageHeight,
    inset: ODD.inset,
    rowCount: oddCard.rows.length,
    itemCount: oddLevel.itemCount,
    bandHeight: ODD.bandHeight,
    bandGap: ODD.bandGap,
    rowGap: ODD.rowGap,
    slotPadding: ODD.slotPadding,
  });

  const oddLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ODD.pageWidth} ${ODD.pageHeight}" width="${ODD.pageWidth}" height="${ODD.pageHeight}">`,
    `<rect width="${ODD.pageWidth}" height="${ODD.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${ODD.pageWidth - 0.5}" height="${ODD.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(oddPlain, ODD.pageWidth, oddSheet.band.y + (oddSheet.band.height - oddPlain.height) / 2),
  ];
  oddCard.rows.forEach((row, rowIndex) => {
    const rowLayout = oddSheet.rows[rowIndex];
    oddLines.push(
      `<rect x="${num(rowLayout.x)}" y="${num(rowLayout.y)}" width="${num(rowLayout.width)}" height="${num(rowLayout.height)}" rx="${ODD.rowFrameRadius}" fill="none" stroke="#000" stroke-width="${ODD.rowFrameStroke}"/>`,
    );
    row.items.forEach((item, itemIndex) => {
      const { cx, cy } = rowLayout.slots[itemIndex];
      const scale = item.size === "small" ? oddLevel.smallRatio : 1;
      const drawing = itemDrawing(item);
      if (drawing !== undefined) {
        const size = iconSize(oddSheet.slot, scale);
        oddLines.push(grayPictureSvg(drawing, { x: cx - size / 2, y: cy - size / 2, size }));
        return;
      }
      const group = groupLayout(item.count, oddSheet.slot, scale);
      const strokeWidth = Math.max(ODD.shapeStrokeMin, group.unit * ODD.shapeStrokeRatio);
      for (const point of group.points) {
        oddLines.push(
          `<path d="${sudokuShapePath(item.shape, cx + point.x, cy + point.y, shapeDrawSize(item.shape, group.unit))}" fill="#fff" stroke="#000" stroke-width="${num(strokeWidth)}" stroke-linejoin="round"/>`,
        );
      }
    });
  });
  oddLines.push("</svg>", "");

  const oddOutFile = outputFile(language, "niepasuje");
  writeFileSync(oddOutFile, oddLines.join("\n"));
  console.log(`Wrote ${oddOutFile} (${oddCard.key.length} key chars)`);

  // Copy-drawing card: the same elements CopyDrawingSheet draws (src/components/CopyDrawingSheet.tsx), in literal black and
  // white at the default level and the category "wszystkie", with the shared drawing constants from
  // src/lib/copy-drawing/sheet.ts. The band holds the plain instruction (no character).
  const COPY_SEED = 20261109;
  const COPY = COPY_DRAWING_SHEET;
  const copyLevel = copyDrawingLevelById(DEFAULT_COPY_DRAWING_LEVEL_ID);

  const copyCard = generateCopyDrawingCard(mulberry32(COPY_SEED), null, copyLevel, "wszystkie");
  if (copyCard === null) {
    throw new Error(`Seed ${COPY_SEED} did not produce a valid copy-drawing card`);
  }

  const copyPlain = layoutPlainInstruction(copyDrawingPlainInstruction(language));
  const copySheet = layoutCopyDrawingSheet(copyLevel, copyPlain.height);
  const copyLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COPY.pageWidth} ${COPY.pageHeight}" width="${COPY.pageWidth}" height="${COPY.pageHeight}">`,
    `<rect width="${COPY.pageWidth}" height="${COPY.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${COPY.pageWidth - 0.5}" height="${COPY.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(copyPlain, COPY.pageWidth, copySheet.band.y),
  ];
  for (const [rect, pattern] of [
    [copySheet.source, copyCard.pattern],
    [copySheet.copy, null],
  ]) {
    if (pattern !== null) {
      copyLines.push('<g fill="#000">');
      pattern.forEach((row, rowIndex) => {
        row.forEach((filled, columnIndex) => {
          if (filled) {
            copyLines.push(
              `<rect x="${num(rect.x + columnIndex * copySheet.cell)}" y="${num(rect.y + rowIndex * copySheet.cell)}" width="${copySheet.cell}" height="${copySheet.cell}"/>`,
            );
          }
        });
      });
      copyLines.push("</g>");
    }
    const thickColumns = new Set(blockLines(copySheet.columns, COPY.blockEvery));
    const thickRows = new Set(blockLines(copySheet.rows, COPY.blockEvery));
    copyLines.push('<g fill="none" stroke="#000">');
    for (let index = 0; index <= copySheet.columns; index += 1) {
      const x = num(rect.x + index * copySheet.cell);
      const width = thickColumns.has(index) ? COPY.blockStroke : COPY.gridStroke;
      copyLines.push(
        `<line x1="${x}" y1="${num(rect.y)}" x2="${x}" y2="${num(rect.y + rect.height)}" stroke-width="${width}"/>`,
      );
    }
    for (let index = 0; index <= copySheet.rows; index += 1) {
      const y = num(rect.y + index * copySheet.cell);
      const width = thickRows.has(index) ? COPY.blockStroke : COPY.gridStroke;
      copyLines.push(
        `<line x1="${num(rect.x)}" y1="${y}" x2="${num(rect.x + rect.width)}" y2="${y}" stroke-width="${width}"/>`,
      );
    }
    copyLines.push(
      "</g>",
      `<rect x="${num(rect.x)}" y="${num(rect.y)}" width="${num(rect.width)}" height="${num(rect.height)}" fill="none" stroke="#000" stroke-width="${COPY.frameStroke}" stroke-linejoin="miter"/>`,
    );
  }
  copyLines.push("</svg>", "");

  const copyOutFile = outputFile(language, "kopiuj");
  writeFileSync(copyOutFile, copyLines.join("\n"));
  console.log(`Wrote ${copyOutFile} (${copyCard.key})`);

  // Pattern-lines card: the elements PatternLinesSheet draws (src/components/PatternLinesSheet.tsx), in literal black and
  // grey, at the default level with the help lines on, with the geometry of src/lib/pattern-lines/paths.ts and the
  // constants of src/lib/pattern-lines/sheet.ts. The band holds the plain instruction (no character).
  const PATTERN_SEED = 20261110;
  const PATTERN = PATTERN_LINES_SHEET;
  const patternLevel = patternLinesLevelById(DEFAULT_PATTERN_LINES_LEVEL_ID);

  const patternCard = generatePatternLinesCard(mulberry32(PATTERN_SEED), null, patternLevel);
  if (patternCard === null) {
    throw new Error(`Seed ${PATTERN_SEED} did not produce a valid pattern-lines card`);
  }

  const patternPlain = layoutPlainInstruction(patternLinesPlainInstruction(language, patternLevel.instructionKey));
  const patternLayout = layoutPatternLinesSheet(patternLevel, patternPlain.height);
  const patternPathD = (points) =>
    points.map((point, index) => `${index === 0 ? "M" : "L"}${num(point.x)} ${num(point.y)}`).join(" ");
  const patternLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PATTERN.pageWidth} ${PATTERN.pageHeight}" width="${PATTERN.pageWidth}" height="${PATTERN.pageHeight}">`,
    `<rect width="${PATTERN.pageWidth}" height="${PATTERN.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${PATTERN.pageWidth - 0.5}" height="${PATTERN.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(patternPlain, PATTERN.pageWidth, patternLayout.band.y),
  ];
  patternCard.rows.forEach((row, index) => {
    const geometry = rowGeometry(row, patternLevel, true);
    patternLines.push(`<g transform="translate(${num(patternLayout.left)} ${num(patternLayout.centers[index])})">`);
    for (const guide of geometry.guides) {
      const dash = guide.dash === null ? "" : ` stroke-dasharray="${guide.dash}"`;
      patternLines.push(
        `<line x1="${num(guide.x1)}" y1="${num(guide.y)}" x2="${num(guide.x2)}" y2="${num(guide.y)}" stroke="${guide.tone === "muted" ? "#71717a" : "#d4d4d8"}" stroke-width="${guide.stroke}"${dash}/>`,
      );
    }
    if (geometry.track) {
      patternLines.push(
        `<path d="${patternPathD(geometry.path)}" fill="none" stroke="#d4d4d8" stroke-width="${PATTERN.trackStroke}" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    }
    if (geometry.lineStroke !== null) {
      patternLines.push(
        `<path d="${patternPathD(geometry.path)}" fill="none" stroke="#000" stroke-width="${geometry.lineStroke}" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    }
    if (geometry.startRing !== null) {
      patternLines.push(
        `<circle cx="${num(geometry.startRing.x)}" cy="${num(geometry.startRing.y)}" r="${num(geometry.startRing.radius)}" fill="none" stroke="#000" stroke-width="${PATTERN.startRingStroke}"/>`,
      );
    }
    for (const dot of geometry.dots) {
      patternLines.push(`<circle cx="${num(dot.x)}" cy="${num(dot.y)}" r="${geometry.dotRadius}" fill="#000"/>`);
    }
    patternLines.push("</g>");
  });
  patternLines.push("</svg>", "");

  const patternOutFile = outputFile(language, "szlaczki");
  writeFileSync(patternOutFile, patternLines.join("\n"));
  console.log(`Wrote ${patternOutFile} (${patternCard.key})`);

  // Math-crossword card: the elements MathCrosswordSheet draws (src/components/MathCrosswordSheet.tsx), in literal black, at
  // the default level with the solution off (empty cells stay empty), with the layout of src/lib/math-crossword/layout.ts
  // and the constants of src/lib/math-crossword/sheet.ts. The band holds the plain instruction (no character).
  const CROSSWORD_SEED = 20261113;
  const CROSSWORD = MATH_CROSSWORD_SHEET;
  const crosswordLevel = mathCrosswordLevelById(DEFAULT_MATH_CROSSWORD_LEVEL_ID);

  const crosswordCard = generateMathCrosswordCard(mulberry32(CROSSWORD_SEED), null, crosswordLevel);
  if (crosswordCard === null) {
    throw new Error(`Seed ${CROSSWORD_SEED} did not produce a valid math-crossword card`);
  }

  const crosswordPlain = layoutPlainInstruction(mathCrosswordPlainInstruction(language));
  const crosswordLayout = layoutMathCrosswordSheet(crosswordCard, crosswordPlain.height);
  const crosswordBlanks = new Set(crosswordCard.blanks);
  const crosswordLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CROSSWORD.pageWidth} ${CROSSWORD.pageHeight}" width="${CROSSWORD.pageWidth}" height="${CROSSWORD.pageHeight}">`,
    `<rect width="${CROSSWORD.pageWidth}" height="${CROSSWORD.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${CROSSWORD.pageWidth - 0.5}" height="${CROSSWORD.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(crosswordPlain, CROSSWORD.pageWidth, crosswordLayout.band.y),
    `<defs><pattern id="gap" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#a1a1aa" stroke-width="0.35"/></pattern></defs>`,
  ];
  for (const { x, y } of crosswordLayout.gaps) {
    crosswordLines.push(
      `<rect x="${num(x)}" y="${num(y)}" width="${num(crosswordLayout.cell)}" height="${num(crosswordLayout.cell)}" fill="url(#gap)"/>`,
    );
  }
  for (const { cell, x, y } of crosswordLayout.placed) {
    crosswordLines.push(
      `<rect x="${num(x)}" y="${num(y)}" width="${num(crosswordLayout.cell)}" height="${num(crosswordLayout.cell)}" fill="none" stroke="#000" stroke-width="${CROSSWORD.cellStroke}"/>`,
    );
    if (cell.kind === "num" && crosswordBlanks.has(cell.id)) {
      continue;
    }
    const text = cell.kind === "num" ? String(crosswordCard.values[cell.id]) : cell.kind === "op" ? cell.op : "=";
    const size =
      crosswordLayout.cell * (text.length >= CROSSWORD.longGlyphFrom ? CROSSWORD.longGlyphRatio : CROSSWORD.glyphRatio);
    const bold = cell.kind === "num" || CROSSWORD.boldSigns.includes(text);
    crosswordLines.push(
      `<text x="${num(x + crosswordLayout.cell / 2)}" y="${num(y + crosswordLayout.cell / 2 + size * CROSSWORD.baselineShift)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${num(size)}"${bold ? ' font-weight="bold"' : ""} text-anchor="middle">${text}</text>`,
    );
  }
  crosswordLines.push("</svg>", "");

  const crosswordOutFile = outputFile(language, "krzyzowka");
  writeFileSync(crosswordOutFile, crosswordLines.join("\n"));
  console.log(`Wrote ${crosswordOutFile}`);

  // Clock card: the elements ClockSheet draws (src/components/ClockSheet.tsx), in literal black, in the Odczytaj mode on
  // Poziom 2 without "24 h", so the thumbnail shows half past on at least half the dials. Dials come from `drawDial` and
  // positions from `layoutClockSheet` (src/lib/clock/layout.ts), constants from src/lib/clock/sheet.ts. The band holds
  // the plain instruction (no character).
  const CLOCK_SEED = 20261116;
  const CLOCK = CLOCK_SHEET;
  const clockLevel = clockLevelById("poziom2");
  const clockMode = clockModeById("odczytaj");

  const clockCard = generateClockCard(mulberry32(CLOCK_SEED), null, clockLevel, clockMode, false);
  if (clockCard === null) {
    throw new Error(`Seed ${CLOCK_SEED} did not produce a valid clock card`);
  }

  const clockPlain = layoutPlainInstruction(clockPlainInstruction(language, clockMode.instructionKey));
  const clockLayout = layoutClockSheet(clockCard, clockPlain.height, language);
  const clockText = (x, y, size, body, extra = "") =>
    `<text x="${num(x)}" y="${num(y + size * CLOCK.baselineShift)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${num(size)}" text-anchor="middle"${extra}>${body}</text>`;
  const clockLine = (line, cap = "") =>
    `<line x1="${num(line.x1)}" y1="${num(line.y1)}" x2="${num(line.x2)}" y2="${num(line.y2)}" stroke="#000" stroke-width="${num(line.stroke)}"${cap}/>`;
  const clockBox = (rect, stroke) =>
    `<rect x="${num(rect.x)}" y="${num(rect.y)}" width="${num(rect.width)}" height="${num(rect.height)}" fill="#fff" stroke="#000" stroke-width="${stroke}"/>`;

  const clockLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CLOCK.pageWidth} ${CLOCK.pageHeight}" width="${CLOCK.pageWidth}" height="${CLOCK.pageHeight}">`,
    `<rect width="${CLOCK.pageWidth}" height="${CLOCK.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${CLOCK.pageWidth - 0.5}" height="${CLOCK.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(clockPlain, CLOCK.pageWidth, clockLayout.band.y),
  ];
  for (const place of clockLayout.dials) {
    const drawing = drawDial(
      place.cx,
      place.cy,
      clockLayout.radius,
      clockLevel.minuteTicks,
      clockCard.times[place.time],
    );
    clockLines.push(
      `<circle cx="${num(place.cx)}" cy="${num(place.cy)}" r="${num(clockLayout.radius)}" fill="#fff" stroke="#000" stroke-width="${drawing.rimStroke}"/>`,
    );
    for (const tick of drawing.ticks) clockLines.push(clockLine(tick));
    if (drawing.hands !== null) {
      clockLines.push(
        clockLine(drawing.hands.hour, ' stroke-linecap="round"'),
        clockLine(drawing.hands.minute, ' stroke-linecap="round"'),
      );
    }
    for (const number of drawing.numbers) {
      clockLines.push(
        clockText(
          number.x,
          number.y,
          number.size,
          number.text,
          ` font-weight="bold" stroke="#fff" stroke-width="${num(number.halo)}" stroke-linejoin="round" paint-order="stroke"`,
        ),
      );
    }
    clockLines.push(`<circle cx="${num(place.cx)}" cy="${num(place.cy)}" r="${num(drawing.centreDot)}" fill="#000"/>`);
    if (place.answer !== null) {
      clockLines.push(
        clockBox(place.answer.hours, CLOCK.answerBox.stroke),
        clockBox(place.answer.minutes, CLOCK.answerBox.stroke),
        clockText(place.answer.colon.x, place.answer.colon.y, CLOCK.answerBox.colonSize, ":", ' font-weight="bold"'),
      );
    }
  }
  clockLines.push("</svg>", "");

  const clockOutFile = outputFile(language, "zegar");
  writeFileSync(clockOutFile, clockLines.join("\n"));
  console.log(`Wrote ${clockOutFile} (${clockCard.times.map(formatClockTime).join(", ")})`);

  // Coding card: the elements CodingSheet draws (src/components/CodingSheet.tsx), in literal black and grey, in the Zapisz
  // mode on Poziom 2 without a character (the plain instruction and the "Start" circle). Positions come from
  // `layoutCodingSheet` (src/lib/coding/layout.ts), constants from src/lib/coding/sheet.ts.
  const CODING_SEED = 20261117;
  const CODING = CODING_SHEET;
  const codingLevel = codingLevelById("poziom2");
  const codingMode = codingModeById("zapisz");
  const codingCard = generateCodingCard(mulberry32(CODING_SEED), null, codingLevel, codingMode);
  if (codingCard === null) {
    throw new Error(`Seed ${CODING_SEED} did not produce a valid coding card`);
  }
  const codingPlain = layoutPlainInstruction(
    codingPlainInstruction(language, codingInstructionKey(codingLevel, codingMode)),
  );
  const codingLayout = layoutCodingSheet(codingCard, codingPlain.height);
  const codingText = (x, y, size, body, extra = "") =>
    `<text x="${num(x)}" y="${num(y + size * CODING.baselineShift)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${num(size)}" text-anchor="middle"${extra}>${body}</text>`;
  const codingArrow = (cx, cy, length, dir, color) => {
    const half = length / 2;
    const head = length * 0.32;
    const rotation = { R: 0, D: 90, L: 180, U: 270 }[dir];
    return `<g transform="translate(${num(cx)} ${num(cy)}) rotate(${rotation})" stroke="${color}" stroke-width="${CODING.arrowStroke}" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="${num(-half)}" y1="0" x2="${num(half)}" y2="0"/><polyline points="${num(half - head)},${num(-head)} ${num(half)},0 ${num(half - head)},${num(head)}"/></g>`;
  };
  const codingGrid = codingLayout.grid;
  const codingLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CODING.pageWidth} ${CODING.pageHeight}" width="${CODING.pageWidth}" height="${CODING.pageHeight}">`,
    `<rect width="${CODING.pageWidth}" height="${CODING.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${CODING.pageWidth - 0.5}" height="${CODING.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(codingPlain, CODING.pageWidth, codingLayout.band.y),
  ];
  for (let row = 0; row < codingGrid.rows; row += 1) {
    for (let col = 0; col < codingGrid.cols; col += 1) {
      codingLines.push(
        `<rect x="${num(codingGrid.x + col * codingGrid.cell)}" y="${num(codingGrid.y + row * codingGrid.cell)}" width="${codingGrid.cell}" height="${codingGrid.cell}" fill="${codingCard.blocked[row][col] ? "#9a9a9a" : "#fff"}" stroke="#000" stroke-width="${CODING.gridStroke}"/>`,
      );
    }
  }
  codingLines.push(
    `<rect x="${num(codingGrid.x)}" y="${num(codingGrid.y)}" width="${num(codingGrid.width)}" height="${num(codingGrid.height)}" fill="none" stroke="#000" stroke-width="${CODING.frameStroke}"/>`,
    `<circle cx="${num(codingLayout.start.x)}" cy="${num(codingLayout.start.y)}" r="${num(codingLayout.start.circleRadius)}" fill="#fff" stroke="#000" stroke-width="${CODING.startCircleStroke}"/>`,
    codingText(
      codingLayout.start.x,
      codingLayout.start.y,
      startTextSize(t(language, "sheet.label.start"), codingGrid.cell, CODING.startCircleStroke),
      t(language, "sheet.label.start"),
      ' font-weight="bold"',
    ),
  );
  {
    // The finish flag: a pole and a cloth of 4 × 2 squares.
    const size = codingLayout.goal.flagSize;
    const pole = codingLayout.goal.x - size * 0.3;
    const top = codingLayout.goal.y - size / 2;
    const width = size * 0.75;
    const height = size * 0.5;
    codingLines.push(
      `<line x1="${num(pole)}" y1="${num(top)}" x2="${num(pole)}" y2="${num(codingLayout.goal.y + size / 2)}" stroke="#000" stroke-width="${num(Math.max(0.8, size * 0.06))}" stroke-linecap="round"/>`,
    );
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 2; j += 1) {
        if ((i + j) % 2 === 0) {
          codingLines.push(
            `<rect x="${num(pole + (i * width) / 4)}" y="${num(top + (j * height) / 2)}" width="${num(width / 4)}" height="${num(height / 2)}" fill="#000"/>`,
          );
        }
      }
    }
    codingLines.push(
      `<rect x="${num(pole)}" y="${num(top)}" width="${num(width)}" height="${num(height)}" fill="none" stroke="#000" stroke-width="0.4"/>`,
    );
  }
  for (const answer of codingLayout.answers) {
    const r = answer.rect;
    codingLines.push(
      `<rect x="${num(r.x)}" y="${num(r.y)}" width="${r.width}" height="${r.height}" rx="${CODING.boxRadius}" fill="#fff" stroke="#000" stroke-width="${CODING.boxStroke}"/>`,
    );
    if (answer.filled) {
      codingLines.push(codingArrow(r.x + r.width / 2, r.y + r.height / 2, r.width * 0.6, answer.dir, "#9a9a9a"));
    }
  }
  codingLines.push("</svg>", "");

  const codingOutFile = outputFile(language, "kodowanie");
  writeFileSync(codingOutFile, codingLines.join("\n"));
  console.log(`Wrote ${codingOutFile} (${codingCard.path.join("")})`);

  // Size-order card: the same elements SizeOrderSheet draws (src/components/SizeOrderSheet.tsx), in literal black and white
  // at the default level (łatwy) without colors, with positions from `layoutSizeOrderSheet` and the shared constants from
  // src/lib/size-order/sheet.ts. The band holds the plain instruction (no character).
  const SIZE_SEED = 20261118;
  const SIZE = SIZE_ORDER_SHEET;
  const sizeLevel = sizeOrderLevelById(DEFAULT_SIZE_ORDER_LEVEL_ID);
  const sizeCard = generateSizeOrderCard(mulberry32(SIZE_SEED), sizeLevel);
  if (sizeCard === null) {
    throw new Error(`Seed ${SIZE_SEED} did not produce a valid size-order card`);
  }
  const sizePlain = layoutPlainInstruction(sizeOrderPlainInstruction(language));
  const sizeLayout = layoutSizeOrderSheet(sizeCard, sizePlain.height);

  const sizeLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE.pageWidth} ${SIZE.pageHeight}" width="${SIZE.pageWidth}" height="${SIZE.pageHeight}">`,
    `<rect width="${SIZE.pageWidth}" height="${SIZE.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${SIZE.pageWidth - 0.5}" height="${SIZE.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(sizePlain, SIZE.pageWidth, sizeLayout.band.y),
  ];
  sizeCard.rows.forEach((row, rowIndex) => {
    const rowLayout = sizeLayout.rows[rowIndex];
    if (rowIndex > 0) {
      sizeLines.push(
        `<line x1="${SIZE.inset}" y1="${num(rowLayout.top)}" x2="${SIZE.pageWidth - SIZE.inset}" y2="${num(rowLayout.top)}" stroke="#ccc" stroke-width="${SIZE.rowDividerStroke}" stroke-dasharray="1.5 1.5"/>`,
      );
    }
    rowLayout.slots.forEach((slot) => {
      if (row.picture.kind === "drawing") {
        // Without colors a drawing is its gray copy, as tall as the slot (its shadow's box), on the baseline.
        const bounds = drawingBounds(row.picture.id);
        if (bounds === null) {
          throw new Error(`Drawing ${row.picture.id} has no shadow box`);
        }
        const factor = slot.height / (bounds.y1 - bounds.y0);
        const field = {
          x: slot.cx - ((bounds.x0 + bounds.x1) / 2) * factor,
          y: rowLayout.baseline - bounds.y1 * factor,
          size: PICTURE_BOX * factor,
        };
        sizeLines.push(grayPictureSvg(row.picture.id, field));
      } else {
        sizeLines.push(
          `<path d="${sudokuShapePath(row.picture.id, slot.cx, rowLayout.baseline - slot.height / 2, slot.height - SIZE.shapeStroke)}" fill="#fff" stroke="#000" stroke-width="${SIZE.shapeStroke}" stroke-linejoin="round"/>`,
        );
      }
      sizeLines.push(
        `<rect x="${num(slot.box.x)}" y="${num(slot.box.y)}" width="${num(slot.box.width)}" height="${slot.box.height}" rx="${SIZE.boxRadius}" fill="#fff" stroke="#000" stroke-width="${SIZE.boxStroke}"/>`,
      );
    });
  });
  sizeLines.push("</svg>", "");

  const sizeOutFile = outputFile(language, "odnajmniejszego");
  writeFileSync(sizeOutFile, sizeLines.join("\n"));
  console.log(`Wrote ${sizeOutFile} (${sizeCard.rows.length} rows)`);

  // Number-maze card: the same elements NumberMazeSheet draws (src/components/NumberMazeSheet.tsx), in literal black at
  // the default level (Poziom 1), with positions from `layoutNumberMazeSheet` and the shared constants from
  // src/lib/number-maze/sheet.ts. The band holds the plain instruction of the level (no character); there is no path.
  const NUMBER_MAZE_SEED = 20261120;
  const NUMBER = NUMBER_MAZE_SHEET;
  const numberLevel = numberMazeLevelById(DEFAULT_NUMBER_MAZE_LEVEL_ID);
  const numberCard = generateNumberMazeCard(mulberry32(NUMBER_MAZE_SEED), numberLevel);
  if (numberCard === null) {
    throw new Error(`Seed ${NUMBER_MAZE_SEED} did not produce a valid number-maze card`);
  }
  const numberPlain = layoutPlainInstruction(numberMazePlainInstruction(language, numberLevel.instructionKey));
  const numberLayout = layoutNumberMazeSheet(numberCard, numberPlain.height);

  const numberLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${NUMBER.pageWidth} ${NUMBER.pageHeight}" width="${NUMBER.pageWidth}" height="${NUMBER.pageHeight}">`,
    `<rect width="${NUMBER.pageWidth}" height="${NUMBER.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${NUMBER.pageWidth - 0.5}" height="${NUMBER.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(numberPlain, NUMBER.pageWidth, numberLayout.band.y),
  ];
  for (const cell of numberLayout.cells) {
    numberLines.push(
      `<rect x="${num(cell.x)}" y="${num(cell.y)}" width="${num(numberLayout.cell)}" height="${num(numberLayout.cell)}" fill="none" stroke="#000" stroke-width="${NUMBER.cellStroke}"/>`,
    );
  }
  const { grid: numberGrid } = numberLayout;
  numberLines.push(
    `<rect x="${num(numberGrid.x)}" y="${num(numberGrid.y)}" width="${num(numberGrid.width)}" height="${num(numberGrid.height)}" fill="none" stroke="#000" stroke-width="${NUMBER.frameStroke}"/>`,
  );
  for (const end of numberLayout.endpoints) {
    numberLines.push(
      `<rect x="${num(end.x)}" y="${num(end.y)}" width="${num(end.size)}" height="${num(end.size)}" rx="${NUMBER.endpointRadius}" fill="none" stroke="#000" stroke-width="${NUMBER.endpointStroke}"/>`,
    );
  }
  for (const cell of numberLayout.cells) {
    numberLines.push(
      `<text x="${num(cell.x + numberLayout.cell / 2)}" y="${num(cell.baseline)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${num(cell.fontSize)}" font-weight="bold" text-anchor="middle">${cell.text}</text>`,
    );
  }
  for (const label of numberLayout.labels) {
    numberLines.push(
      `<text x="${num(label.x)}" y="${num(label.baseline)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${NUMBER.labelSize}" font-weight="bold" text-anchor="middle">${t(language, label.textKey)}</text>`,
    );
  }
  numberLines.push("</svg>", "");

  const numberOutFile = outputFile(language, "liczby");
  writeFileSync(numberOutFile, numberLines.join("\n"));
  console.log(`Wrote ${numberOutFile} (${numberCard.path.length} path cells)`);

  // Shadows card: the same elements ShadowsSheet draws (src/components/ShadowsSheet.tsx) at the default level (łatwy),
  // with positions from `layoutShadowsSheet` and the pictures drawn by `shadowsPictureSvg` above. The band holds the plain
  // instruction (no character).
  const SHADOWS_SEED = 20270140;
  const SHADOWS = SHADOWS_SHEET;
  const shadowsCard = generateShadowsCard(mulberry32(SHADOWS_SEED), shadowsLevelById(DEFAULT_SHADOWS_LEVEL_ID));
  if (shadowsCard === null) {
    throw new Error(`Seed ${SHADOWS_SEED} did not produce a valid shadows card`);
  }
  const shadowsPlain = layoutPlainInstruction(shadowsPlainInstruction(language));
  const shadowsLayout = layoutShadowsSheet(shadowsCard, shadowsPlain.height);

  const shadowsLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHADOWS.pageWidth} ${SHADOWS.pageHeight}" width="${SHADOWS.pageWidth}" height="${SHADOWS.pageHeight}">`,
    `<rect width="${SHADOWS.pageWidth}" height="${SHADOWS.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${SHADOWS.pageWidth - 0.5}" height="${SHADOWS.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(shadowsPlain, SHADOWS.pageWidth, shadowsLayout.band.y),
  ];
  shadowsLayout.rows.forEach((row, index) => {
    shadowsLines.push(
      shadowsPictureSvg(shadowsCard.pictures[index], row.picture, false),
      shadowsPictureSvg(shadowsCard.pictures[shadowsCard.shadowOrder[index]], row.shadow, true),
      `<circle cx="${num(row.dotLeft.cx)}" cy="${num(row.dotLeft.cy)}" r="${shadowsLayout.dotRadius}" fill="#000"/>`,
      `<circle cx="${num(row.dotRight.cx)}" cy="${num(row.dotRight.cy)}" r="${shadowsLayout.dotRadius}" fill="#000"/>`,
    );
  });
  shadowsLines.push("</svg>", "");

  const shadowsOutFile = outputFile(language, "cienie");
  writeFileSync(shadowsOutFile, shadowsLines.join("\n"));
  console.log(`Wrote ${shadowsOutFile} (${shadowsCard.pictures.length} pairs)`);

  // Count card: the same elements CountSheet draws (src/components/CountSheet.tsx), in literal black and white at the
  // default level (Poziom 1) with "Narysuj kropki" and without colors (gray copies of the drawings), positions from `layoutCountSheet`. The band
  // holds the plain instruction (no character).
  const COUNT_SEED = 20261227;
  const COUNT = COUNT_SHEET;
  const countCard = generateCountCard(mulberry32(COUNT_SEED), countLevelById(DEFAULT_COUNT_LEVEL_ID));
  if (countCard === null) {
    throw new Error(`Seed ${COUNT_SEED} did not produce a valid count card`);
  }
  const countAnswer = countAnswerModeById(DEFAULT_COUNT_ANSWER_MODE);
  const countPlain = layoutPlainInstruction(countPlainInstruction(language, countAnswer.instructionKey));
  const countLayout = layoutCountSheet(countCard, countAnswer.id);

  const countLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COUNT.pageWidth} ${COUNT.pageHeight}" width="${COUNT.pageWidth}" height="${COUNT.pageHeight}">`,
    `<rect width="${COUNT.pageWidth}" height="${COUNT.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${COUNT.pageWidth - 0.5}" height="${COUNT.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(countPlain, COUNT.pageWidth, countLayout.band.y),
  ];
  for (const y of countLayout.dividers) {
    countLines.push(
      `<line x1="${COUNT.inset}" y1="${num(y)}" x2="${COUNT.pageWidth - COUNT.inset}" y2="${num(y)}" stroke="#ccc" stroke-width="${COUNT.rowDivider.stroke}" stroke-dasharray="${COUNT.rowDivider.dash} ${COUNT.rowDivider.dash}"/>`,
    );
  }
  // Every drawing once, then a use per picture: an image drawing is embedded as a data URI and would repeat otherwise.
  countLines.push("<defs>");
  for (const { pictureId } of countCard.groups) {
    countLines.push(`<g id="${pictureId}">${grayPictureSvg(pictureId, { x: 0, y: 0, size: PICTURE_BOX })}</g>`);
  }
  countLines.push("</defs>");
  for (const picture of countLayout.pictures) {
    const { x, y, size } = pictureField(picture);
    countLines.push(
      `<use href="#${picture.pictureId}" transform="translate(${num(x)} ${num(y)}) scale(${num(size / PICTURE_BOX)})"/>`,
    );
  }
  for (const box of countLayout.answers) {
    countLines.push(
      `<rect x="${num(box.x)}" y="${num(box.y)}" width="${box.width}" height="${box.height}" rx="${box.radius}" fill="none" stroke="#000" stroke-width="${COUNT.boxStroke}"/>`,
    );
  }
  countLines.push("</svg>", "");

  const countOutFile = outputFile(language, "policz");
  writeFileSync(countOutFile, countLines.join("\n"));
  console.log(`Wrote ${countOutFile} (${countLayout.pictures.length} pictures)`);
  // Shop card: the same elements ShopSheet draws (src/components/ShopSheet.tsx), in literal black and white at the
  // default level (Poziom 1) without colors (black shadows of the goods), in the default currency of the language. The
  // band holds the plain instruction (no character).
  const SHOP_SEED = 20261231;
  const SHOP = SHOP_SHEET;
  const shopCard = generateShopCard(
    mulberry32(SHOP_SEED),
    null,
    shopLevelById(DEFAULT_SHOP_LEVEL),
    defaultMoneyCurrency(language),
  );
  if (shopCard === null) {
    throw new Error(`Seed ${SHOP_SEED} did not produce a valid shop card`);
  }
  const shopPlain = layoutPlainInstruction(shopPlainInstruction(language));
  const shopLayout = layoutShopSheet(shopCard, shopPlain.height);

  const shopLines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHOP.pageWidth} ${SHOP.pageHeight}" width="${SHOP.pageWidth}" height="${SHOP.pageHeight}">`,
    `<rect width="${SHOP.pageWidth}" height="${SHOP.pageHeight}" fill="#fff"/>`,
    `<rect x="0.25" y="0.25" width="${SHOP.pageWidth - 0.5}" height="${SHOP.pageHeight - 0.5}" fill="none" stroke="#d4d4d8" stroke-width="0.5"/>`,
    plainInstructionSvg(shopPlain, SHOP.pageWidth, shopLayout.band.y),
  ];
  const shopLine = `fill="#fff" stroke="#000" stroke-width="${SHOP.tagStroke}" stroke-linejoin="round"`;
  shopLayout.rows.forEach((row, index) => {
    const { pictureId, price } = shopCard.goods[index];
    shopLines.push(
      shadowsPictureSvg(pictureId, row.picture, false, shopSheetPicture(pictureId, false)),
      `<path d="${shopTagPath(row)}" ${shopLine}/>`,
      `<circle cx="${row.tagHole.cx}" cy="${num(row.tagHole.cy)}" r="${SHOP.tagHoleRadius}" ${shopLine}/>`,
      `<text x="${row.price.x}" y="${num(row.price.y)}" fill="#000" font-family="ui-sans-serif, system-ui, sans-serif" font-size="${SHOP.priceFontSize}" font-weight="600" text-anchor="middle">${writeMoneyValues(language, shopCard.currency, [price])}</text>`,
      `<circle cx="${row.dotLeft.cx}" cy="${num(row.dotLeft.cy)}" r="${shopLayout.dotRadius}" fill="#000"/>`,
      `<circle cx="${row.dotRight.cx}" cy="${num(row.dotRight.cy)}" r="${shopLayout.dotRadius}" fill="#000"/>`,
      `<g transform="translate(${num(row.frame.x)} ${num(row.frame.y)}) scale(${shopLayout.pieceScale})">`,
      ...moneyPileSvg(
        shopCard.piles[shopCard.pileOrder[index]],
        shopPileArea(row.frame, shopLayout.pieceScale),
        shopCard.currency,
      ),
      "</g>",
    );
  });
  shopLines.push("</svg>", "");

  const shopOutFile = outputFile(language, "sklepik");
  writeFileSync(shopOutFile, shopLines.join("\n"));
  console.log(`Wrote ${shopOutFile} (${shopCard.goods.length} goods)`);
}

for (const { id } of LANGUAGES) {
  buildThumbnails(id);
}
