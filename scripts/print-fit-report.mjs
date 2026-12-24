// Does every printed text fit its place on the A4 sheet, in every language? (S-72, phase 3 of `english-version`.)
// Measures with the estimates the layouts use (`estimatedTextWidth`, `plainTextWidth`), so a run is deterministic, and
// writes into context/changes/english-version/print-fit: report.md, index.html with the variants of every text that is
// too wide or has less than 3 mm to spare, and one SVG per variant. The page also measures the drawn text in the browser
// that shows it. Run: node --experimental-strip-types scripts/print-fit-report.mjs
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { LANGUAGES } from "../src/i18n/languages.ts";
import { MESSAGES, t } from "../src/i18n/t.ts";
import { formatClockTime, partOfDay } from "../src/lib/clock/card.ts";
import { drawDial, layoutClockSheet } from "../src/lib/clock/layout.ts";
import { CLOCK_MODES } from "../src/lib/clock/levels.ts";
import { CLOCK_SHEET } from "../src/lib/clock/sheet.ts";
import { CODING_LEVELS, CODING_MODES } from "../src/lib/coding/levels.ts";
import { CODING_SHEET } from "../src/lib/coding/sheet.ts";
import { mazeEngine } from "../src/lib/maze/engine.ts";
import { LEVELS as MAZE_LEVELS, levelById } from "../src/lib/maze/levels.ts";
import { NONOGRAM_SHEET, NONOGRAM_SIMPLE_SHEET } from "../src/lib/nonogram/sheet.ts";
import { layoutNumberMazeSheet } from "../src/lib/number-maze/layout.ts";
import { NUMBER_MAZE_LEVELS } from "../src/lib/number-maze/levels.ts";
import { NUMBER_MAZE_SHEET } from "../src/lib/number-maze/sheet.ts";
import { PATTERN_LINES_SHEET } from "../src/lib/pattern-lines/sheet.ts";
import * as cards from "../src/lib/sheet/card-instructions.ts";
import { CHARACTER_CHOICES } from "../src/lib/sheet/character.ts";
import { layoutSheet } from "../src/lib/sheet/layout.ts";
import { PLAIN_INSTRUCTION, plainTextWidth } from "../src/lib/sheet/plain-instruction.ts";
import { estimatedTextWidth, instructionLines, layoutSpeechBand, SPEECH_BAND } from "../src/lib/sheet/speech.ts";
import { collectWalls } from "../src/lib/sheet/walls.ts";
import { LABEL_WIDTH, layoutSudokuShapeList } from "../src/lib/sudoku/shape-list.ts";
import { SUDOKU_SHAPES, sudokuShapePath } from "../src/lib/sudoku/shapes.ts";
import { SUDOKU_SHEET } from "../src/lib/sudoku/sheet.ts";

const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../context/changes/english-version/print-fit");
const PUBLIC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../public");
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const INSET = 10;
/** A text with less room than this goes to the user for a decision, like one that is too wide. */
const SAFE_RESERVE = 3;
/** Font size of "Start" and "Meta" on the maze (SHEET_LABEL_SIZE of WorksheetGenerator.tsx). */
const MAZE_LABEL_SIZE = 7;
/** Line width of the start circle of Kodowanie (circleStroke in CodingSheet.tsx). */
const START_CIRCLE_STROKE = 1;
const FONT = 'font-family="ui-sans-serif, system-ui, sans-serif"';

const round = (value) => Math.round(value * 1000) / 1000;
const mm = (value) => {
  const text = Math.abs(value) < 0.05 ? "0,0" : Math.abs(value).toFixed(1).replace(".", ",");
  return value <= -0.05 ? `−${text}` : text;
};
const xml = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function mulberry32(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Where an instruction stands: in the bubble next to a picture, or as a plain line.

const drawnShare = (row) => 1 - row.contentLeft - row.contentRight;
const byDrawnShare = CHARACTER_CHOICES.filter((row) => row.src !== null).sort((a, b) => drawnShare(b) - drawnShare(a));
const widestDrawing = byDrawnShare[0];
const narrowestDrawing = byDrawnShare[byDrawnShare.length - 1];

const BUBBLES = [
  { id: "own", name: "własny obrazek", contentLeft: 0, contentRight: 0, src: null },
  { ...widestDrawing, name: `najszersza postać (${t("pl", widestDrawing.labelKey)})` },
  { ...narrowestDrawing, name: `najwęższa postać (${t("pl", narrowestDrawing.labelKey)})` },
];

const bandOf = (bubble, lines, top = INSET) =>
  layoutSpeechBand({
    pageWidth: PAGE_WIDTH,
    inset: INSET,
    top,
    lines,
    contentLeft: bubble.contentLeft,
    contentRight: bubble.contentRight,
  });

/** The widest line of an instruction in a bubble; `lines` and `sizes` are the ones a variant changes. */
function inBubble(bubble, lines, sizes) {
  const band = bandOf(bubble, lines);
  const measured = lines.map((line, index) => ({
    line,
    width: estimatedTextWidth(line, sizes?.[index] ?? band.text.size),
  }));
  const widest = measured.reduce((a, b) => (b.width > a.width ? b : a));
  return { place: bubble.name, line: widest.line, width: widest.width, limit: band.text.maxWidth };
}

/** The plain line: the rule of `plainInstructionLines` (one line when it fits, else a line per sentence), not throwing. */
function plainLines(input, text) {
  const width = PAGE_WIDTH - 2 * INSET;
  if (input.lines === undefined && plainTextWidth(text, input.size) <= width) return [text];
  return instructionLines(text);
}

function inPlain(input, text) {
  const lines = plainLines(input, text);
  const line = lines.reduce((a, b) => (b.length > a.length ? b : a));
  const place = `bez postaci, ${lines.length === 1 ? "1 linia" : `${lines.length} linie`}`;
  return { place, line, width: plainTextWidth(line, input.size), limit: PAGE_WIDTH - 2 * INSET };
}

// Every instruction of every card, with the input its component lays the plain line out with.
const mode = (list, id) => list.find((entry) => entry.id === id);
const numberMazeText = (id) => mode(NUMBER_MAZE_LEVELS, id).instruction;
const patternText = PATTERN_LINES_SHEET.instructions;
const codingWrite = mode(CODING_MODES, "zapisz");
const INSTRUCTIONS = [
  ["Symetria", "sheet.symetria.instruction", cards.symmetryPlainInstruction()],
  ["Sekwencje", "sheet.sekwencje.instruction", cards.sequencePlainInstruction()],
  ["Sudoku", "sheet.sudoku.instruction", cards.sudokuPlainInstruction()],
  [
    "Nonogram, średni i trudny",
    "sheet.nonogram.instruction",
    cards.nonogramPlainInstruction(NONOGRAM_SHEET.instructionText),
  ],
  [
    "Nonogram, łatwy",
    "sheet.nonogram.latwy.instruction",
    cards.nonogramPlainInstruction(NONOGRAM_SIMPLE_SHEET.instructionText),
  ],
  ["Dyktando graficzne", "sheet.dyktando.instruction", cards.dictationPlainInstruction()],
  ["Kto ma więcej", "sheet.pieniadze.instruction", cards.moneyPlainInstruction()],
  ["Który nie pasuje", "sheet.niepasuje.instruction", cards.oddOneOutPlainInstruction()],
  ["Skopiuj obrazek", "sheet.kopiuj.instruction", cards.copyDrawingPlainInstruction()],
  ["Krzyżówka matematyczna", "sheet.krzyzowka.instruction", cards.mathCrosswordPlainInstruction()],
  ["Od najmniejszego", "sheet.odnajmniejszego.instruction", cards.sizeOrderPlainInstruction()],
  ["Cienie", "sheet.cienie.instruction", cards.shadowsPlainInstruction()],
  ["Szlaczki, Poziom 1–2", "sheet.szlaczki.dots.instruction", cards.patternLinesPlainInstruction(patternText.dots)],
  [
    "Szlaczki, Poziom 3",
    "sheet.szlaczki.dotsThenFree.instruction",
    cards.patternLinesPlainInstruction(patternText.dotsThenFree),
  ],
  ["Szlaczki, Poziom 4", "sheet.szlaczki.line.instruction", cards.patternLinesPlainInstruction(patternText.line)],
  [
    "Labirynt liczbowy, Poziom 1–4",
    "sheet.liczby.byOne.instruction",
    cards.numberMazePlainInstruction(numberMazeText("poziom1")),
  ],
  [
    "Labirynt liczbowy, Poziom 5",
    "sheet.liczby.byTwo.instruction",
    cards.numberMazePlainInstruction(numberMazeText("poziom5")),
  ],
  [
    "Labirynt liczbowy, Poziom 6",
    "sheet.liczby.byFive.instruction",
    cards.numberMazePlainInstruction(numberMazeText("poziom6")),
  ],
  ...CLOCK_MODES.map((clock) => [
    `Zegar, ${t("pl", clock.labelKey)}`,
    `sheet.zegar.${clock.id}.instruction`,
    cards.clockPlainInstruction(clock.instruction),
  ]),
  [
    "Kodowanie, Zapisz, Poziom 1–3",
    "sheet.kodowanie.zapisz.instruction",
    cards.codingPlainInstruction(codingWrite.instruction),
  ],
  [
    "Kodowanie, Zapisz, Poziom 4",
    "sheet.kodowanie.zapisz.instructionGrouped",
    cards.codingPlainInstruction(codingWrite.instructionGrouped),
  ],
  [
    "Kodowanie, Wykonaj",
    "sheet.kodowanie.wykonaj.instruction",
    cards.codingPlainInstruction(mode(CODING_MODES, "wykonaj").instruction),
  ],
].map(([card, key, input]) => ({ card, key, input }));

// ---------------------------------------------------------------------------------------------------------------------
// The captions in the drawings.

/** A text centred on x: how far its nearer end stays from the page margins (negative: over the margin). */
function againstMargins(x, width) {
  return Math.min(x - width / 2 - INSET, PAGE_WIDTH - INSET - (x + width / 2));
}

function mazeSheet(level, exitColumn) {
  return layoutSheet({
    pageWidth: PAGE_WIDTH,
    pageHeight: PAGE_HEIGHT,
    inset: INSET,
    columns: level.columns,
    rows: level.rows,
    entranceColumn: level.entrance.col,
    exitColumn,
    markSize: 30,
    characterSelected: false,
    levelShowsCharacter: level.showCharacter,
    labelHeight: MAZE_LABEL_SIZE,
  });
}

const PLAIN_HEIGHT = CLOCK_SHEET.plainInstructionSize;
/** A Połącz card with "24 h" that has every part of the day; `afternoon` is the dial the drawing shows. */
const MATCH_CARD = {
  level: "poziom2",
  mode: "polacz",
  h24: true,
  times: [
    { h: 14, m: 30 },
    { h: 8, m: 0 },
    { h: 19, m: 30 },
    { h: 23, m: 0 },
    { h: 10, m: 30 },
  ],
  order: [1, 2, 3, 4, 0],
};
const GRID_TIMES = [...MATCH_CARD.times, { h: 16, m: 0 }];
const PART_KEYS = {
  rano: "sheet.zegar.partOfDay.morning",
  "po południu": "sheet.zegar.partOfDay.afternoon",
  wieczorem: "sheet.zegar.partOfDay.evening",
  "w nocy": "sheet.zegar.partOfDay.night",
};

/** Space between a word under a Połącz dial and the nearest dial, dot or digital clock but its own dial. */
function gapToNeighbours(layout, dial, width) {
  const half = CLOCK_SHEET.partOfDaySize * 0.4;
  const { x, y } = dial.partOfDay;
  const reach = layout.radius + CLOCK_SHEET.rimStroke / 2;
  const box = (cx, cy, dx, dy) =>
    Math.hypot(Math.max(0, Math.abs(cx - x) - dx - width / 2), Math.max(0, Math.abs(cy - y) - dy - half));
  return Math.min(
    ...layout.dials.filter((other) => other !== dial).map((other) => box(other.cx, other.cy, reach, reach)),
    ...layout.dials.map((other) => box(other.dot.x, other.dot.y, CLOCK_SHEET.dotRadius, CLOCK_SHEET.dotRadius)),
  );
}

/** Room for a text of `size` inside the start circle, at the height of its capital letters. */
function startCircleRoom(level, size) {
  const radius = level.cell * CODING_SHEET.startCircleShare - START_CIRCLE_STROKE / 2;
  return 2 * Math.sqrt(radius ** 2 - (size * CODING_SHEET.baselineShift) ** 2);
}

/** Every measured text: `reserve` is the room left in mm, negative when the text is too wide. */
function measure(language) {
  const rows = [];
  const add = (card, key, found) => rows.push({ language, card, key, reserve: found.limit - found.width, ...found });

  for (const { card, key, input } of INSTRUCTIONS) {
    const text = t(language, key);
    for (const bubble of BUBBLES) add(card, key, inBubble(bubble, instructionLines(text)));
    add(card, key, inPlain(input, text));
  }

  const atMargin = (card, key, place, x, size) => {
    const line = t(language, key);
    const width = estimatedTextWidth(line, size);
    // The widest text that still stays inside the margin when it is centred here.
    add(card, key, {
      place,
      line,
      width,
      limit: 2 * Math.min(x - INSET, PAGE_WIDTH - INSET - x),
      reserve: againstMargins(x, width),
    });
  };
  for (const level of MAZE_LEVELS) {
    const card = `Labirynt, Poziom ${level.name}`;
    const exits = [Math.min(...level.exitColumns), Math.max(...level.exitColumns)];
    const [left, right] = exits.map((column) => mazeSheet(level, column));
    atMargin(
      card,
      "sheet.label.start",
      `nad wejściem, kolumna ${level.entrance.col + 1} z ${level.columns}`,
      left.start.x,
      MAZE_LABEL_SIZE,
    );
    const outer = left.meta.x - INSET < PAGE_WIDTH - INSET - right.meta.x - 1e-6 ? left : right;
    atMargin(card, "sheet.label.finish", "pod wyjściem w skrajnej kolumnie", outer.meta.x, MAZE_LABEL_SIZE);
  }
  for (const level of NUMBER_MAZE_LEVELS) {
    const values = Array.from({ length: level.cols * level.rows }, () => lastValue(level));
    const [start, finish] = layoutNumberMazeSheet({ levelId: level.id, values }, SPEECH_BAND.characterSize).labels;
    const card = `Labirynt liczbowy, Poziom ${level.name}`;
    atMargin(card, "sheet.label.start", "nad pierwszą kratką", start.x, NUMBER_MAZE_SHEET.labelSize);
    atMargin(card, "sheet.label.finish", "pod ostatnią kratką", finish.x, NUMBER_MAZE_SHEET.labelSize);
  }
  for (const level of CODING_LEVELS) {
    const size = level.cell * CODING_SHEET.startTextShare;
    const line = t(language, "sheet.label.start");
    const width = estimatedTextWidth(line, size);
    add(`Kodowanie, Poziom ${level.name}`, "sheet.label.start", {
      place: "w kółku, bez postaci",
      line,
      width,
      limit: startCircleRoom(level, size),
    });
  }
  const use = t(language, "sheet.sudoku.use");
  add("Sudoku, kształty", "sheet.sudoku.use", {
    place: "w ramce pod planszą",
    line: use,
    width: estimatedTextWidth(use, 5),
    limit: LABEL_WIDTH,
  });

  for (const clock of CLOCK_MODES) {
    const times = clock.id === "polacz" ? MATCH_CARD.times : GRID_TIMES;
    const order = clock.id === "polacz" ? MATCH_CARD.order : times.map((_, index) => index);
    for (const [withCharacter, height] of [
      ["z postacią", SPEECH_BAND.characterSize],
      ["bez postaci", PLAIN_HEIGHT],
    ]) {
      const layout = layoutClockSheet({ ...MATCH_CARD, mode: clock.id, times, order }, height);
      const card = `Zegar, ${t("pl", clock.labelKey)}, 24 h`;
      const seen = new Set();
      for (const dial of layout.dials) {
        const key = PART_KEYS[partOfDay(times[dial.time].h)];
        if (seen.has(key)) continue;
        seen.add(key);
        atMargin(card, key, `pod tarczą, do marginesu, ${withCharacter}`, dial.partOfDay.x, CLOCK_SHEET.partOfDaySize);
        if (clock.id !== "polacz") continue;
        const line = t(language, key);
        const width = estimatedTextWidth(line, CLOCK_SHEET.partOfDaySize);
        const reserve = gapToNeighbours(layout, dial, width);
        add(card, key, {
          place: `pod tarczą, do sąsiedniej tarczy albo kropki, ${withCharacter}`,
          line,
          width,
          limit: null,
          reserve,
        });
      }
    }
  }
  return rows;
}

function lastValue(level) {
  return level.first + level.step * (level.count - 1);
}

// The dictionary and the cards must say the same, and no printed key may be left out of the measurement.
function checkSources(rows) {
  for (const { key, input } of INSTRUCTIONS) {
    const drawn = input.text ?? input.lines.join(" ");
    if (t("pl", key) !== drawn) throw new Error(`${key}: the dictionary says "${t("pl", key)}", the card "${drawn}"`);
  }
  const drawnTexts = Object.values(cards.allPlainInstructions())
    .flat()
    .map((input) => input.text ?? input.lines.join(" "));
  const known = new Set(INSTRUCTIONS.map(({ key }) => t("pl", key)));
  const missed = drawnTexts.filter((text) => !known.has(text));
  if (missed.length > 0) throw new Error(`Instructions without a key: ${missed.join(" / ")}`);
  for (const [word, key] of Object.entries(PART_KEYS)) {
    if (t("pl", key) !== word) throw new Error(`${key}: the dictionary says "${t("pl", key)}", the card "${word}"`);
  }
  const measured = new Set(rows.map((row) => row.key));
  const unmeasured = Object.keys(MESSAGES.pl).filter((key) => key.startsWith("sheet.") && !measured.has(key));
  if (unmeasured.length > 0) throw new Error(`Printed keys that are not measured: ${unmeasured.join(", ")}`);
}
// ---------------------------------------------------------------------------------------------------------------------
// The cases for the user's decision and their variants: (z) as it is today, (a) shorter text, (b) two sentences,
// (c) smaller type, (d) a line break inside the sentence, (e) another place for a caption.

const OWN = BUBBLES[0];
const OWN_ROOM = bandOf(OWN, [""]).text.maxWidth;
/** The largest type, in steps of 0.1 mm, at which a line has 3 mm to spare next to an own picture. */
const fittedSize = (line, room = OWN_ROOM, ratio = SPEECH_BAND.letterWidthRatio) =>
  Math.floor(((room - SAFE_RESERVE) / (line.length * ratio)) * 10) / 10;

/** The usual variants of one sentence that is wider than the bubble; the texts of (a), (b) and (d) are given. */
function sentenceVariants(text, { short, split, broken, shortNote, splitNote }) {
  const size = fittedSize(text);
  return [
    { id: "z", title: "Bez zmian", lines: instructionLines(text) },
    { id: "a", title: "Krótszy tekst", lines: instructionLines(short), note: shortNote },
    { id: "b", title: "Dwa zdania", lines: instructionLines(split), note: splitNote },
    {
      id: "c",
      title: `Mniejsza czcionka (${mm(size)} mm zamiast ${mm(SPEECH_BAND.singleLineSize)} mm)`,
      lines: [text],
      sizes: [size],
    },
    {
      id: "d",
      title: "Łamanie w zdaniu, tekst bez zmian",
      lines: broken,
      suggested: true,
      note: "Zdanie łamie się tylko wtedy, gdy nie mieści się w jednej linii. Przy wąskiej postaci może zostać w jednej.",
    },
  ];
}

function instructionCase(id, language, key, variants, extra = {}) {
  const { card } = INSTRUCTIONS.find((entry) => entry.key === key);
  const covers = (row) => row.language === language && row.key === key;
  return {
    id,
    language,
    card,
    element: key,
    text: t(language, key),
    covers,
    variants,
    draw: drawInstruction,
    ...extra,
  };
}

const sudokuLines = instructionLines(t("pl", "sheet.sudoku.instruction"));
const codingLines = instructionLines(t("en", "sheet.kodowanie.zapisz.instruction"));
const crosswordText = t("pl", "sheet.krzyzowka.instruction");
const crosswordSize = fittedSize(crosswordText, PAGE_WIDTH - 2 * INSET, PLAIN_INSTRUCTION.widthRatio);

const CASES = [
  instructionCase(
    1,
    "pl",
    "sheet.symetria.instruction",
    sentenceVariants(t("pl", "sheet.symetria.instruction"), {
      short: "Dorysuj drugą połowę jak w lustrze.",
      split: "Dorysuj drugą połowę. Tak, jak w lustrze.",
      broken: ["Dorysuj drugą połowę", "tak, jak w lustrze."],
    }),
  ),
  instructionCase(2, "pl", "sheet.sudoku.instruction", [
    { id: "z", title: "Bez zmian", lines: sudokuLines },
    { id: "a", title: "Krótszy tekst", lines: [sudokuLines[0], "W rzędzie, kolumnie i bloku bez powtórek."] },
    {
      id: "c",
      title: `Mniejsza czcionka drugiej linii (${mm(fittedSize(sudokuLines[1]))} mm zamiast ${mm(SPEECH_BAND.multiLineSize)} mm)`,
      lines: sudokuLines,
      sizes: [SPEECH_BAND.multiLineSize, fittedSize(sudokuLines[1])],
      suggested: true,
      note: "Tekst zostaje bez zmian, a różnica wielkości jest prawie niewidoczna.",
    },
    {
      id: "d",
      title: "Łamanie w zdaniu, tekst bez zmian",
      lines: [sudokuLines[0], "Nic się nie powtarza", "w rzędzie, kolumnie i bloku."],
    },
  ]),
  instructionCase(
    3,
    "pl",
    "sheet.szlaczki.dotsThenFree.instruction",
    sentenceVariants(t("pl", "sheet.szlaczki.dotsThenFree.instruction"), {
      short: "Po kropkach, a potem dalej sam.",
      split: "Poprowadź po kropkach. Potem rysuj dalej sam.",
      broken: ["Poprowadź po kropkach,", "potem rysuj dalej sam."],
    }),
  ),
  instructionCase(
    4,
    "pl",
    "sheet.liczby.byOne.instruction",
    sentenceVariants(t("pl", "sheet.liczby.byOne.instruction"), {
      short: "Idź po liczbach 1, 2, 3… do mety.",
      split: "Zacznij od startu. Idź po liczbach 1, 2, 3… do mety.",
      broken: ["Idź po liczbach 1, 2, 3…", "od startu do mety."],
    }),
  ),
  instructionCase(
    5,
    "pl",
    "sheet.liczby.byFive.instruction",
    sentenceVariants(t("pl", "sheet.liczby.byFive.instruction"), {
      short: "Licz co 5 od startu do mety.",
      shortNote: "Znika przykład 5, 10, 15. Poziom 5 („Licz co 2: 2, 4, 6…”) mieści się i by go zachował.",
      split: "Licz co 5. Idź 5, 10, 15… od startu do mety.",
      broken: ["Licz co 5: 5, 10, 15…", "od startu do mety."],
    }),
  ),
  instructionCase(
    6,
    "pl",
    "sheet.krzyzowka.instruction",
    [
      {
        id: "z",
        title: "Bez zmian",
        lines: [crosswordText],
        suggested: true,
        note: "Mieści się, zapas jest tylko mały. W dymku z postacią zapas ma ponad 45 mm.",
      },
      { id: "a", title: "Krótszy tekst", lines: ["Uzupełnij krzyżówkę. Czytaj w prawo i w dół."] },
      {
        id: "b",
        title: "Każde zdanie w swojej linii",
        lines: instructionLines(crosswordText),
        note: "Na krzyżówkę zostaje ok. 9 mm mniej wysokości.",
      },
      {
        id: "c",
        title: `Mniejsza czcionka (${mm(crosswordSize)} mm zamiast 7,0 mm)`,
        lines: [crosswordText],
        sizes: [crosswordSize],
      },
    ],
    { draw: drawPlain },
  ),
  instructionCase(
    7,
    "en",
    "sheet.szlaczki.dotsThenFree.instruction",
    sentenceVariants(t("en", "sheet.szlaczki.dotsThenFree.instruction"), {
      short: "Trace the dots, then keep going.",
      split: "Trace the dots. Then carry on by yourself.",
      broken: ["Trace the dots,", "then carry on by yourself."],
    }),
  ),
  instructionCase(
    8,
    "en",
    "sheet.szlaczki.line.instruction",
    sentenceVariants(t("en", "sheet.szlaczki.line.instruction"), {
      short: "Finish the pattern along the line.",
      split: "Continue the pattern. Go to the end of the line.",
      broken: ["Continue the pattern", "to the end of the line."],
    }),
  ),
  instructionCase(
    9,
    "en",
    "sheet.liczby.byOne.instruction",
    sentenceVariants(t("en", "sheet.liczby.byOne.instruction"), {
      short: "Follow 1, 2, 3… from start to finish.",
      split: "Begin at the start. Follow the numbers 1, 2, 3… to the finish.",
      broken: ["Follow the numbers 1, 2, 3…", "from start to finish."],
    }),
  ),
  instructionCase(
    10,
    "en",
    "sheet.liczby.byTwo.instruction",
    sentenceVariants(t("en", "sheet.liczby.byTwo.instruction"), {
      short: "Count in 2s from start to finish.",
      shortNote: "Znika przykład 2, 4, 6.",
      split: "Count in 2s. Follow 2, 4, 6… from start to finish.",
      broken: ["Count in 2s: 2, 4, 6…", "from start to finish."],
    }),
  ),
  instructionCase(
    11,
    "en",
    "sheet.liczby.byFive.instruction",
    sentenceVariants(t("en", "sheet.liczby.byFive.instruction"), {
      short: "Count in 5s from start to finish.",
      shortNote: "Znika przykład 5, 10, 15.",
      split: "Count in 5s. Follow 5, 10, 15… from start to finish.",
      broken: ["Count in 5s: 5, 10, 15…", "from start to finish."],
    }),
  ),
  instructionCase(12, "en", "sheet.kodowanie.zapisz.instruction", [
    { id: "z", title: "Bez zmian", lines: codingLines },
    { id: "a", title: "Krótszy tekst", lines: ["Show the shortest way to the finish in arrows.", codingLines[1]] },
    {
      id: "b",
      title: "Trzy zdania",
      lines: ["Find the shortest way to the finish.", "Write it in arrows.", codingLines[1]],
    },
    {
      id: "c",
      title: `Mniejsza czcionka pierwszej linii (${mm(fittedSize(codingLines[0]))} mm zamiast ${mm(SPEECH_BAND.multiLineSize)} mm)`,
      lines: codingLines,
      sizes: [fittedSize(codingLines[0]), SPEECH_BAND.multiLineSize],
      suggested: true,
      note: "Tekst zostaje bez zmian. To ta sama reguła co wariant 2c.",
    },
    {
      id: "d",
      title: "Łamanie w zdaniu, tekst bez zmian",
      lines: ["Use arrows to show", "the shortest way to the finish.", codingLines[1]],
    },
  ]),
  {
    id: 13,
    language: "pl + en",
    card: "Labirynt, wszystkie poziomy",
    element: "sheet.label.start, sheet.label.finish; src/lib/sheet/layout.ts",
    text: "Start; Meta / Finish",
    covers: (row) => row.card.startsWith("Labirynt, ") && row.key.startsWith("sheet.label."),
    draw: drawMazeLabels,
    about:
      "Rysunek pokazuje Poziom 6, gdzie jest najciaśniej. Reguła obejmie każdy poziom, bo na Poziomach 1–5 meta też bywa w skrajnej kolumnie. Mniejsza czcionka odpada: żeby napis zmieścił się na środku kolumny, musiałby mieć 2–3 mm wysokości zamiast 7 mm.",
    variants: [
      { id: "z", title: "Bez zmian", place: "centre" },
      {
        id: "a",
        title: "Krótszy tekst: „End” zamiast „Finish”",
        place: "centre",
        finish: { en: "End" },
        note: "Nie wystarcza, a po polsku nie ma krótszego słowa.",
      },
      {
        id: "e1",
        title: "Przesunięcie do marginesu",
        place: "clamp",
        note: "Miejsce liczy się z szacunku: „Start” i „Finish” stają przed marginesem, a „Meta” jest szersza od szacunku i dalej za niego wychodzi.",
      },
      {
        id: "e2",
        title: "Wyrównanie do brzegu labiryntu",
        place: "edge",
        suggested: true,
        note: "Napis zaczyna się albo kończy równo ze ścianą, niezależnie od czcionki. Na środku kolumny zostaje tylko wtedy, gdy ma co najmniej 3 mm zapasu, bo „Meta” jest szersza od szacunku.",
      },
    ],
  },
  {
    id: 14,
    language: "pl + en",
    card: "Kodowanie, bez postaci",
    element: "sheet.label.start; src/lib/coding/sheet.ts (startTextShare, startCircleShare)",
    text: "Start",
    covers: (row) => row.card.startsWith("Kodowanie, Poziom") && row.key === "sheet.label.start",
    draw: drawStartCircle,
    about:
      "Napis jest w kółku na polu startu i w obu językach jest taki sam jak dziś. Rysunek pokazuje Poziomy 2, 3 i 4.",
    variants: [
      {
        id: "z",
        title: "Bez zmian",
        suggested: true,
        note: "Mieści się na każdym poziomie, a zapas liczy się tu w małym kółku, nie do marginesu kartki.",
      },
      { id: "c", title: "Mniejsza czcionka (0,18 pola zamiast 0,22)", textShare: 0.18 },
      { id: "e", title: "Większe kółko (0,42 pola zamiast 0,36)", circleShare: 0.42 },
    ],
  },
  {
    id: 15,
    language: "en",
    card: "Zegar, Połącz, 24 h, z postacią",
    element: "sheet.zegar.partOfDay.afternoon",
    text: t("en", "sheet.zegar.partOfDay.afternoon"),
    covers: (row) => row.language === "en" && row.key.startsWith("sheet.zegar.partOfDay."),
    draw: drawPartOfDay,
    variants: [
      {
        id: "z",
        title: "Bez zmian",
        suggested: true,
        note: "Mieści się w marginesie. „in the afternoon” ma dużo wąskich liter, więc prawdziwy zapas jest większy.",
      },
      {
        id: "a",
        title: "Krótsze słowa pod każdą tarczą",
        words: { morning: "morning", afternoon: "afternoon", evening: "evening", night: "night" },
      },
      { id: "c", title: "Mniejsza czcionka (4,8 mm zamiast 5,0 mm)", size: 4.8 },
      { id: "e", title: "Przesunięcie o 0,8 mm w prawo", shift: 0.8 },
    ],
  },
  {
    id: 16,
    language: "pl",
    card: "Sudoku, kształty",
    element: "sheet.sudoku.use; src/lib/sudoku/shape-list.ts (LABEL_WIDTH)",
    text: "Użyj:",
    covers: (row) => row.language === "pl" && row.key === "sheet.sudoku.use",
    draw: drawUseLabel,
    variants: [
      {
        id: "z",
        title: "Bez zmian",
        suggested: true,
        note: "Mieści się w miejscu na napis, a za tym miejscem są jeszcze co najmniej 4 mm do pierwszego kształtu.",
      },
      { id: "a", title: "Bez dwukropka", label: "Użyj" },
      { id: "c", title: "Mniejsza czcionka (4,2 mm zamiast 5,0 mm)", size: 4.2 },
    ],
  },
];

// ---------------------------------------------------------------------------------------------------------------------
// The drawings, in page units (mm). Dashed lines and coloured bars are guides: the margin, the room for the text and
// the estimated width of the text. `data-room` and `data-from`/`data-to` let the page measure the drawn text.

// Measured in the page on 2026-12-24 by drawing the texts of variant z in each font.
const FONT_NOTE =
  "Zdania są zwykle węższe od szacunku: w czcionkach Segoe UI (Windows), Arial i Roboto (Android) naprawdę nie mieszczą się tylko polecenia z przypadków 3 i 9 oraz napisy labiryntu z przypadku 13. Czcionki iPhone’a nie zmierzono.";

const GOOD = "#15803d";
const BAD = "#b91c1c";
const tone = (reserve) => (reserve < -1e-6 ? BAD : GOOD);

const guide = (x1, y1, x2, y2) =>
  `<line class="guide" x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="#2563eb" stroke-width="0.25" stroke-dasharray="1.2 1.2"/>`;

const widthBar = (x, y, width, reserve) =>
  `<line class="guide" x1="${round(x)}" y1="${round(y)}" x2="${round(x + width)}" y2="${round(y)}" stroke="${tone(reserve)}" stroke-width="0.5"/>`;

const svgText = (x, y, size, text, attributes = "") =>
  `<text x="${round(x)}" y="${round(y)}" fill="#000" ${FONT} font-size="${round(size)}" text-anchor="middle" ${attributes}>${xml(text)}</text>`;

function svg(width, height, parts, x = 0, y = 0) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${round(x)} ${round(y)} ${round(width)} ${round(height)}" width="${round(width)}mm" height="${round(height)}mm">\n${parts.join("\n")}\n</svg>`;
}

const paper = (x, y, width, height) =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" fill="#fff"/>`;

/** A crop of the page: its own viewport at (x, y) of the drawing, showing the page from (fromX, fromY). */
function crop(x, y, width, height, fromX, fromY, parts) {
  return [
    `<svg x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" viewBox="${round(fromX)} ${round(fromY)} ${round(width)} ${round(height)}">`,
    paper(fromX, fromY, width, height),
    ...parts,
    "</svg>",
    `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" fill="none" stroke="#a1a1aa" stroke-width="0.3"/>`,
  ].join("\n");
}

function picture(bubble, box) {
  if (bubble.src !== null) {
    return `<image href="${basename(bubble.src)}" x="${round(box.x)}" y="${round(box.y)}" width="${box.width}" height="${box.height}"/>`;
  }
  // A stand-in for the parent's own picture: it fills its whole square, so the bubble is the narrowest.
  return [
    `<g transform="translate(${round(box.x)} ${round(box.y)})" stroke="#71717a" stroke-width="0.6" fill="none">`,
    '<rect width="26" height="26" fill="#f4f4f5"/>',
    '<circle cx="20" cy="6" r="2.6" fill="#fde68a"/>',
    '<path d="M 5 22 V 13 L 11 8 L 17 13 V 22 Z M 9.5 22 V 16.5 H 12.5 V 22 M 1 22 H 25" fill="#fff"/>',
    "</g>",
  ].join("\n");
}

function drawBand(bubble, variant, top) {
  const { lines, sizes } = variant;
  const band = bandOf(bubble, lines, top);
  const { bubble: box, tail, text } = band;
  const left = text.x - text.maxWidth / 2;
  return [
    picture(bubble, band.character),
    `<rect x="${round(box.x)}" y="${round(box.y)}" width="${round(box.width)}" height="${box.height}" rx="${box.radius}" fill="#fff" stroke="#000" stroke-width="${SPEECH_BAND.bubbleStroke}"/>`,
    `<path d="M ${round(tail.baseX)} ${tail.baseTopY} L ${round(tail.tipX)} ${tail.tipY} L ${round(tail.baseX)} ${tail.baseBottomY}" fill="#fff" stroke="#000" stroke-width="${SPEECH_BAND.bubbleStroke}"/>`,
    `<line x1="${round(tail.baseX + SPEECH_BAND.bubbleStroke)}" y1="${tail.baseTopY + SPEECH_BAND.bubbleStroke}" x2="${round(tail.baseX + SPEECH_BAND.bubbleStroke)}" y2="${tail.baseBottomY - SPEECH_BAND.bubbleStroke}" stroke="#fff" stroke-width="${SPEECH_BAND.bubbleStroke * 2.5}"/>`,
    guide(left, box.y + 1, left, box.y + box.height - 1),
    guide(left + text.maxWidth, box.y + 1, left + text.maxWidth, box.y + box.height - 1),
    `<g data-place="${xml(bubble.name)}">`,
    ...lines.map((line, index) => {
      const size = sizes?.[index] ?? text.size;
      const width = estimatedTextWidth(line, size);
      return [
        widthBar(text.x - width / 2, text.ys[index] + size * 0.5, width, text.maxWidth - width),
        svgText(text.x, text.ys[index], size, line, `dominant-baseline="middle" data-room="${round(text.maxWidth)}"`),
      ].join("\n");
    }),
    "</g>",
  ].join("\n");
}

/** The top of the card with an own picture and, under it, with the widest character. */
function drawInstruction(item, variant) {
  const gap = 5;
  const step = SPEECH_BAND.characterSize + gap;
  const shown = BUBBLES.slice(0, 2);
  const height = shown.length * step + gap;
  const drawing = svg(PAGE_WIDTH, height, [
    paper(0, 0, PAGE_WIDTH, height),
    guide(INSET, 0, INSET, height),
    guide(PAGE_WIDTH - INSET, 0, PAGE_WIDTH - INSET, height),
    ...shown.map((bubble, index) => drawBand(bubble, variant, gap + index * step)),
  ]);
  const { input } = INSTRUCTIONS.find((entry) => entry.key === item.element);
  const text = variant.lines.join(" ");
  // The lines are as wide in every bubble, so the one that is not drawn is measured on the own picture's.
  const reserves = BUBBLES.map((bubble) => {
    const { place, limit, width } = inBubble(bubble, variant.lines, variant.sizes);
    const drawn = shown.includes(bubble);
    return {
      place,
      reserve: limit - width,
      measuredAt: drawn ? place : OWN.name,
      extra: drawn ? 0 : limit - OWN_ROOM,
    };
  });
  const plain = inPlain(input, text);
  reserves.push({ place: plain.place, reserve: plain.limit - plain.width });
  if (variant.lines.length > 2) {
    const size = SPEECH_BAND.multiLineSize;
    const block = (variant.lines.length - 1) * size * SPEECH_BAND.lineHeightRatio + size;
    const room = SPEECH_BAND.characterSize - 2 * SPEECH_BAND.bubbleInset;
    reserves.push({ place: `wysokość dymka przy ${variant.lines.length} liniach`, reserve: room - block });
  }
  return { drawing, reserves, text };
}

/** The plain line of a card without a character. */
function drawPlain(item, variant) {
  const { input } = INSTRUCTIONS.find((entry) => entry.key === item.element);
  const size = variant.sizes?.[0] ?? input.size;
  const pitch = size * PLAIN_INSTRUCTION.lineHeightRatio;
  const top = 6;
  const height = 28;
  const room = PAGE_WIDTH - 2 * INSET;
  const widest = Math.max(...variant.lines.map((line) => plainTextWidth(line, size)));
  const drawing = svg(PAGE_WIDTH, height, [
    paper(0, 0, PAGE_WIDTH, height),
    guide(INSET, 0, INSET, height),
    guide(PAGE_WIDTH - INSET, 0, PAGE_WIDTH - INSET, height),
    '<g data-place="bez postaci">',
    ...variant.lines.map((line, index) => {
      const width = plainTextWidth(line, size);
      const baseline = top + size / 2 + index * pitch + size * PLAIN_INSTRUCTION.baselineShift;
      return [
        widthBar((PAGE_WIDTH - width) / 2, baseline + size * 0.25, width, room - width),
        svgText(PAGE_WIDTH / 2, baseline, size, line, `data-room="${room}"`),
      ].join("\n");
    }),
    "</g>",
  ]);
  const place = `bez postaci, ${variant.lines.length === 1 ? "1 linia" : `${variant.lines.length} linie`}`;
  return {
    drawing,
    reserves: [{ place, reserve: room - widest, measuredAt: "bez postaci" }],
    text: variant.lines.join(" "),
  };
}

const MAZE_LEVEL = levelById("nastolatek");
let mazeWalls = null;

/** Three crops of the Level 6 maze: Start in the top left corner, Meta and Finish in the bottom right one. */
function drawMazeLabels(_item, variant) {
  const level = MAZE_LEVEL;
  const layout = mazeSheet(level, level.exitColumns[0]);
  const cell = layout.maze.width / level.columns;
  mazeWalls ??= collectWalls(
    mazeEngine.generate({ level: level.id }, mulberry32(20261224), null).card,
    layout.maze.x,
    layout.maze.y,
    cell,
  );
  const width = 62;
  const height = 30;
  const gap = 6;
  const reserves = [];

  const placed = (anchor, text, place) => {
    const textWidth = estimatedTextWidth(text, MAZE_LABEL_SIZE);
    const centred = againstMargins(anchor.x, textWidth);
    const onLeft = anchor.x < PAGE_WIDTH / 2;
    let x = anchor.x;
    let textAnchor = "middle";
    if (centred < SAFE_RESERVE && variant.place === "clamp") {
      x = onLeft ? INSET + textWidth / 2 : PAGE_WIDTH - INSET - textWidth / 2;
    } else if (centred < SAFE_RESERVE && variant.place === "edge") {
      x = onLeft ? INSET : PAGE_WIDTH - INSET;
      textAnchor = onLeft ? "start" : "end";
    }
    const reserve = variant.place === "centre" ? centred : Math.max(centred, 0);
    reserves.push({ place, reserve });
    const from = textAnchor === "middle" ? x - textWidth / 2 : textAnchor === "start" ? x : x - textWidth;
    return [
      `<g data-place="${xml(place)}">`,
      widthBar(from, anchor.y + MAZE_LABEL_SIZE * 0.5, textWidth, reserve),
      svgText(
        x,
        anchor.y,
        MAZE_LABEL_SIZE,
        text,
        `dominant-baseline="middle" data-from="${INSET}" data-to="${PAGE_WIDTH - INSET}"`,
      ).replace('text-anchor="middle"', `text-anchor="${textAnchor}"`),
      "</g>",
    ].join("\n");
  };
  const view = (index, fromX, fromY, label) => {
    const inside = (wall) =>
      Math.max(wall.x1, wall.x2) >= fromX &&
      Math.min(wall.x1, wall.x2) <= fromX + width &&
      Math.max(wall.y1, wall.y2) >= fromY &&
      Math.min(wall.y1, wall.y2) <= fromY + height;
    const walls = mazeWalls
      .filter(inside)
      .map(
        (wall) => `<line x1="${round(wall.x1)}" y1="${round(wall.y1)}" x2="${round(wall.x2)}" y2="${round(wall.y2)}"/>`,
      );
    const margin = fromX === 0 ? INSET : PAGE_WIDTH - INSET;
    return crop(index * (width + gap), 0, width, height, fromX, fromY, [
      `<g stroke="#000" stroke-width="0.65" stroke-linecap="square">${walls.join("")}</g>`,
      guide(margin, fromY, margin, fromY + height),
      label,
    ]);
  };
  const right = PAGE_WIDTH - width;
  const finish = (language) => variant.finish?.[language] ?? t(language, "sheet.label.finish");
  const parts = [
    view(0, 0, layout.start.y - 10, placed(layout.start, t("pl", "sheet.label.start"), "Start, oba języki")),
    view(1, right, layout.meta.y - 20, placed(layout.meta, finish("pl"), `${finish("pl")}, po polsku`)),
    view(2, right, layout.meta.y - 20, placed(layout.meta, finish("en"), `${finish("en")}, po angielsku`)),
  ];
  return {
    drawing: svg(3 * width + 2 * gap, height, parts),
    reserves,
    text: `Start; ${finish("pl")} / ${finish("en")}`,
  };
}

/** The start cell of levels 2, 3 and 4, side by side. */
function drawStartCircle(_item, variant) {
  const gap = 8;
  const reserves = [];
  const parts = [];
  const levels = CODING_LEVELS.slice(1);
  const height = levels[0].cell + 4;
  let x = 2;
  for (const level of levels) {
    const { cell } = level;
    const size = cell * (variant.textShare ?? CODING_SHEET.startTextShare);
    const radius = cell * (variant.circleShare ?? CODING_SHEET.startCircleShare);
    const inner = radius - START_CIRCLE_STROKE / 2;
    const room = 2 * Math.sqrt(inner ** 2 - (size * CODING_SHEET.baselineShift) ** 2);
    const width = estimatedTextWidth("Start", size);
    const place = `Poziom ${level.name}`;
    reserves.push({ place, reserve: room - width });
    const cx = x + cell / 2;
    const cy = 2 + cell / 2;
    parts.push(
      `<rect x="${x}" y="2" width="${cell}" height="${cell}" fill="#fff" stroke="#000" stroke-width="${CODING_SHEET.gridStroke}"/>`,
      `<circle cx="${cx}" cy="${cy}" r="${round(radius)}" fill="#fff" stroke="#000" stroke-width="${START_CIRCLE_STROKE}"/>`,
      `<g data-place="${place}">`,
      widthBar(cx - width / 2, cy + size * 0.6, width, room - width),
      svgText(
        cx,
        cy + size * CODING_SHEET.baselineShift,
        size,
        "Start",
        `font-weight="bold" data-room="${round(room)}"`,
      ),
      "</g>",
    );
    x += cell + gap;
  }
  return { drawing: svg(x - gap + 2, height, [paper(0, 0, x, height), ...parts]), reserves, text: "Start" };
}

/** The first two dials of a Połącz card with a character: the afternoon one and the morning one. */
function drawPartOfDay(_item, variant) {
  const layout = layoutClockSheet(MATCH_CARD, SPEECH_BAND.characterSize);
  const size = variant.size ?? CLOCK_SHEET.partOfDaySize;
  const shift = variant.shift ?? 0;
  const reserves = [];
  const parts = [guide(INSET, 0, INSET, PAGE_HEIGHT)];
  for (const dial of layout.dials.slice(0, 2)) {
    const time = MATCH_CARD.times[dial.time];
    const drawn = drawDial(dial.cx, dial.cy, layout.radius, false, time);
    const strokes = [...drawn.ticks, drawn.hands.minute, drawn.hands.hour];
    const id = PART_KEYS[partOfDay(time.h)].split(".").at(-1);
    const word = variant.words?.[id] ?? t("en", `sheet.zegar.partOfDay.${id}`);
    const width = estimatedTextWidth(word, size);
    const x = dial.partOfDay.x + shift;
    const reserve = againstMargins(x, width);
    const place = `„${word}” (${formatClockTime(time)}), do marginesu`;
    reserves.push({ place, reserve });
    parts.push(
      `<circle cx="${dial.cx}" cy="${round(dial.cy)}" r="${layout.radius}" fill="#fff" stroke="#000" stroke-width="${drawn.rimStroke}"/>`,
      ...strokes.map(
        (line) =>
          `<line x1="${round(line.x1)}" y1="${round(line.y1)}" x2="${round(line.x2)}" y2="${round(line.y2)}" stroke="#000" stroke-width="${round(line.stroke)}" stroke-linecap="round"/>`,
      ),
      ...drawn.numbers.map((number) =>
        svgText(
          number.x,
          number.y + number.size * CLOCK_SHEET.baselineShift,
          number.size,
          number.text,
          `stroke="#fff" stroke-width="${round(number.halo)}" paint-order="stroke"`,
        ),
      ),
      `<circle cx="${dial.dot.x}" cy="${round(dial.dot.y)}" r="${CLOCK_SHEET.dotRadius}" fill="#000"/>`,
      `<g data-place="${xml(place)}">`,
      widthBar(x - width / 2, dial.partOfDay.y + size * 0.65, width, reserve),
      svgText(
        x,
        dial.partOfDay.y + size * CLOCK_SHEET.baselineShift,
        size,
        word,
        `data-from="${INSET}" data-to="${PAGE_WIDTH - INSET}"`,
      ),
      "</g>",
    );
  }
  const top = layout.dials[0].cy - layout.radius - 3;
  const words = Object.values(variant.words ?? {});
  return {
    drawing: svg(90, 100, [crop(0, 0, 90, 100, 0, top, parts)]),
    reserves,
    text: words.length > 0 ? words.join(", ") : t("en", "sheet.zegar.partOfDay.afternoon"),
  };
}

/** The frame under a 4×4 board with its caption and four shapes. */
function drawUseLabel(_item, variant) {
  const side = 4 * SUDOKU_SHEET.cellSize[4];
  const list = layoutSudokuShapeList({
    grid: { x: (PAGE_WIDTH - side) / 2, y: 0, width: side, height: 0 },
    symbols: "shapes",
    shapes: SUDOKU_SHAPES.slice(0, 4),
  });
  const { panel, label } = list;
  const text = variant.label ?? label.text;
  const size = variant.size ?? label.size;
  const width = estimatedTextWidth(text, size);
  const reserve = LABEL_WIDTH - width;
  const height = panel.height + 8;
  const drawing = svg(
    PAGE_WIDTH,
    height,
    [
      paper(0, panel.y - 4, PAGE_WIDTH, height),
      `<rect x="${panel.x}" y="${panel.y}" width="${panel.width}" height="${panel.height}" rx="${SUDOKU_SHEET.shapeListRadius}" fill="none" stroke="#000" stroke-width="${SUDOKU_SHEET.shapeListStroke}"/>`,
      ...list.items.map(
        ({ id, drawing: at }) =>
          `<path d="${sudokuShapePath(id, at.x, at.y, at.size)}" fill="none" stroke="#000" stroke-width="${SUDOKU_SHEET.shapeStroke}" stroke-linejoin="round"/>`,
      ),
      guide(label.x + LABEL_WIDTH, panel.y, label.x + LABEL_WIDTH, panel.y + panel.height),
      '<g data-place="miejsce na napis">',
      widthBar(label.x, label.y + size * 0.4, width, reserve),
      svgText(label.x, label.y, size, text, `data-room="${LABEL_WIDTH}"`).replace(
        'text-anchor="middle"',
        'text-anchor="start"',
      ),
      "</g>",
    ],
    0,
    panel.y - 4,
  );
  return { drawing, reserves: [{ place: "miejsce na napis", reserve }], text };
}

// ---------------------------------------------------------------------------------------------------------------------
// The files.

/** The case a finding belongs to; a finding without one stops the run, so none can be missed in decisions.md. */
function caseOf(row) {
  const found = CASES.filter((item) => item.covers(row));
  if (found.length !== 1) throw new Error(`${found.length} cases for ${row.language} ${row.card} ${row.key}`);
  return found[0];
}

const statusOf = (reserve) =>
  reserve < -1e-6 ? "**za szeroki**" : reserve < SAFE_RESERVE ? "zapas < 3 mm" : "mieści się";
const mdCell = (text) => text.replaceAll("|", "\\|").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const mdTable = (head, body) =>
  [head, head.map(() => "---"), ...body]
    .map((cells) => `| ${cells.map((cell) => mdCell(String(cell))).join(" | ")} |`)
    .join("\n");

/** Every printed key with the tightest place of its text in each language. */
function tightest(rows) {
  const keys = [...new Set(rows.map((row) => row.key))];
  return keys.map((key) => {
    const of = (language) =>
      rows
        .filter((row) => row.key === key && row.language === language)
        .reduce((a, b) => (b.reserve < a.reserve ? b : a));
    return { key, places: LANGUAGES.map(({ id }) => ({ language: id, text: t(id, key), row: of(id) })) };
  });
}

function reportMarkdown(rows, findings) {
  const over = findings.filter((row) => row.reserve < -1e-6);
  const cases = (list) => new Set(list.map((row) => caseOf(row).id)).size;
  return `# Dopasowanie tekstów na kartce (S-72, faza 3)

Plik tworzy \`scripts/print-fit-report.mjs\`. Nie poprawiaj go ręcznie. Warianty do wyboru: [index.html](index.html), decyzje: [decisions.md](../decisions.md).

Szerokości są szacunkiem z liczby znaków, tym samym, którego używa układ kart: dymek i napisy × ${String(SPEECH_BAND.letterWidthRatio).replace(".", ",")}, polecenie bez postaci × ${String(PLAIN_INSTRUCTION.widthRatio).replace(".", ",")}. Prawdziwa czcionka zależy od systemu. ${FONT_NOTE}

Miejsce na tekst w dymku: ${BUBBLES.map((bubble) => `${bubble.name} ${mm(bandOf(bubble, [""]).text.maxWidth)} mm`).join(", ")}. Polecenie bez postaci: ${mm(PAGE_WIDTH - 2 * INSET)} mm.

Pomiarów: ${rows.length}. Za szerokich: ${over.length} (${cases(over)} przypadków). Z zapasem poniżej 3 mm: ${findings.length - over.length}. Razem przypadków do decyzji: ${cases(findings)}.

## Przekroczenia i zapasy poniżej 3 mm

${mdTable(
  ["Nr", "Język", "Karta", "Miejsce", "Najszersza linia", "Szerokość (mm)", "Limit (mm)", "Zapas (mm)", "Stan"],
  findings
    .map((row) => ({ row, id: caseOf(row).id }))
    .sort((a, b) => a.id - b.id)
    .map(({ row, id }) => [
      id,
      row.language,
      row.card,
      row.place,
      row.line,
      mm(row.width),
      row.limit === null ? "–" : mm(row.limit),
      mm(row.reserve),
      statusOf(row.reserve),
    ]),
)}

Przy napisach na środku kolumny (labirynt) zapas to odległość bliższego końca napisu od marginesu 10 mm.

## Wszystkie teksty i ich najciaśniejsze miejsce

${mdTable(
  ["Klucz", "Język", "Tekst", "Najciaśniej", "Zapas (mm)"],
  tightest(rows).flatMap(({ key, places }) =>
    places.map(({ language, text, row }) => [
      `\`${key}\``,
      language,
      text,
      `${row.card}: ${row.place}`,
      mm(row.reserve),
    ]),
  ),
)}
`;
}

const PAGE_CSS = `
  :root { font-family: system-ui, sans-serif; color: #18181b; background: #fafaf9; line-height: 1.45; }
  body { margin: 0 auto; max-width: 1500px; padding: 24px; }
  h1 { margin-top: 0; } h2 { margin: 0 0 4px; font-size: 20px; } h3 { margin: 0; font-size: 15px; }
  p { margin: 4px 0; max-width: 900px; } code { font-size: 12px; }
  section { scroll-margin-top: 44px; margin: 28px 0; padding-top: 20px; border-top: 1px solid #d4d4d8; }
  .bar { position: sticky; top: 0; z-index: 1; background: #fafaf9; padding: 8px 0; display: flex; gap: 20px; flex-wrap: wrap; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr)); gap: 16px; margin-top: 12px; }
  figure { margin: 0; padding: 12px; background: #fff; border: 1px solid #d4d4d8; border-radius: 8px; }
  figure.suggested { border: 2px solid #15803d; }
  figure svg { display: block; margin: 8px 0; }
  .fluid > svg { width: 100%; height: auto; border: 1px solid #e4e4e7; box-sizing: border-box; }
  .real .grid { grid-template-columns: 1fr; } .real figure { overflow-x: auto; }
  .real .fluid > svg { width: var(--width); height: var(--height); }
  .tag { color: #15803d; font-weight: 600; font-size: 13px; } .note { color: #52525b; font-size: 14px; }
  .clean .guide { display: none; }
  .over { color: #b91c1c; font-weight: 600; } .tight { color: #a16207; }
  table { border-collapse: collapse; font-size: 13px; } th, td { text-align: left; padding: 3px 14px 3px 0; vertical-align: top; border-bottom: 1px solid #e4e4e7; }
`;

// Runs in the page: the width of the drawn text in the font of this browser, next to the estimate.
const PAGE_SCRIPT = `
  const mm = (value) => (value <= -0.05 ? "−" : "") + Math.abs(value).toFixed(1).replace(".", ",");
  const reserveOf = (text) => {
    if (text.dataset.room) return Number(text.dataset.room) - text.getComputedTextLength();
    const box = text.getBBox();
    return Math.min(box.x - Number(text.dataset.from), Number(text.dataset.to) - box.x - box.width);
  };
  for (const figure of document.querySelectorAll("figure")) {
    for (const cell of figure.querySelectorAll("[data-measured]")) {
      const place = [...figure.querySelectorAll("[data-place]")].find((group) => group.dataset.place === cell.dataset.measured);
      if (!place) continue;
      const reserve = Math.min(...[...place.querySelectorAll("text")].map(reserveOf)) + Number(cell.dataset.extra);
      cell.textContent = mm(reserve);
      cell.className = reserve < -0.1 ? "over" : "";
    }
  }
  for (const box of document.querySelectorAll("[data-toggle]")) {
    box.addEventListener("change", () => document.body.classList.toggle(box.dataset.toggle, box.checked));
  }
`;

const reserveClass = (reserve) => (reserve < -1e-6 ? "over" : reserve < SAFE_RESERVE ? "tight" : "");

function figureHtml(item, variant, { drawing, reserves, text }) {
  const [, width, height] = /width="([\d.]+mm)" height="([\d.]+mm)"/.exec(drawing);
  const lines = reserves.map(
    ({ place, reserve, measuredAt = place, extra = 0 }) =>
      `<tr><td>${xml(place)}</td><td class="${reserveClass(reserve)}">${mm(reserve)}</td><td data-measured="${xml(measuredAt)}" data-extra="${round(extra)}">–</td></tr>`,
  );
  return `<figure id="v${item.id}${variant.id}"${variant.suggested ? ' class="suggested"' : ""}>
<h3>${item.id}${variant.id} · ${xml(variant.title)}</h3>${variant.suggested ? '<span class="tag">Proponuję</span>' : ""}
<div class="fluid" style="--width:${width};--height:${height}">${drawing}</div>
<p>${xml(text)}</p>
<table><tr><th>Miejsce</th><th>Zapas z szacunku (mm)</th><th>Zapas w tej przeglądarce (mm)</th></tr>${lines.join("")}</table>
${variant.note === undefined ? "" : `<p class="note">${xml(variant.note)}</p>`}
</figure>`;
}

function indexHtml(sections, rows) {
  const texts = tightest(rows).map(
    ({ key, places }) =>
      `<tr><td><code>${key}</code></td>${places.map(({ text }) => `<td>${xml(text)}</td>`).join("")}</tr>`,
  );
  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Druk po angielsku: warianty (S-72, faza 3)</title>
<style>${PAGE_CSS}</style>
</head>
<body>
<h1>Druk po polsku i po angielsku: co się nie mieści</h1>
<p>Każdy numer to jeden przypadek, a każda litera to wariant. Odpowiedz numerem i literą, na przykład „1d, 2c”. Litera z znaczy „bez zmian”.</p>
<p>Górny pasek w dymku pokazuje własny obrazek rodzica (najmniej miejsca), dolny najszerszą postać z katalogu. Niebieska przerywana linia to margines 10 mm albo miejsce na tekst. Kreska pod tekstem to jego szacowana szerokość: zielona się mieści, czerwona nie.</p>
<p>Szacunek liczy się z liczby znaków. ${FONT_NOTE} Kolumna „w tej przeglądarce” mierzy prawdziwą czcionkę na tym urządzeniu; kreska znaczy, że tego miejsca nie ma na rysunku.</p>
<p>Wariant c w poleceniach to jedna reguła: linia, która się nie mieści, dostaje mniejszą czcionkę. Wariant d to druga: za szerokie zdanie łamie się na dwie linie. Reguła działa dla każdej karty i każdego następnego języka.</p>
<div class="bar"><label><input type="checkbox" data-toggle="clean"> Ukryj linie pomocnicze</label><label><input type="checkbox" data-toggle="real"> Rozmiar 1:1 (mm)</label><a href="#teksty">Wszystkie teksty</a></div>
${sections.join("\n")}
<section id="teksty"><h2>Wszystkie teksty z kartki</h2>
<p>Polski ma dzisiejszą treść. Angielski to wersja robocza do sprawdzenia.</p>
<table><tr><th>Klucz</th><th>Polski</th><th>Angielski</th></tr>${texts.join("")}</table></section>
<script>${PAGE_SCRIPT}</script>
</body>
</html>
`;
}

async function main() {
  const rows = LANGUAGES.flatMap((language) => measure(language.id));
  checkSources(rows);
  const findings = rows.filter((row) => row.reserve < SAFE_RESERVE);
  const withFindings = new Set(findings.map(caseOf));
  const stale = CASES.filter((item) => !withFindings.has(item));
  if (stale.length > 0) throw new Error(`Cases without a finding: ${stale.map((item) => item.id).join(", ")}`);

  mkdirSync(OUT_DIR, { recursive: true });
  for (const name of readdirSync(OUT_DIR)) {
    if (/^\d\d-\w+\.svg$/.test(name)) rmSync(resolve(OUT_DIR, name));
  }
  // The drawn character is copied next to the page, so the page and the SVG files open without a server.
  copyFileSync(resolve(PUBLIC_DIR, `.${widestDrawing.src}`), resolve(OUT_DIR, basename(widestDrawing.src)));
  const sections = CASES.map((item) => {
    const figures = item.variants.map((variant) => {
      const drawn = item.draw(item, variant);
      writeFileSync(resolve(OUT_DIR, `${String(item.id).padStart(2, "0")}-${variant.id}.svg`), `${drawn.drawing}\n`);
      return figureHtml(item, variant, drawn);
    });
    return `<section id="p${item.id}"><h2>${item.id}. ${xml(item.card)} (${item.language})</h2>
<p>„${xml(item.text)}” <code>${xml(item.element)}</code></p>${item.about === undefined ? "" : `<p class="note">${xml(item.about)}</p>`}
<div class="grid">${figures.join("\n")}</div></section>`;
  });
  const reportPath = resolve(OUT_DIR, "report.md");
  const options = { ...(await resolveConfig(reportPath)), filepath: reportPath };
  writeFileSync(reportPath, await format(reportMarkdown(rows, findings), options));
  writeFileSync(resolve(OUT_DIR, "index.html"), indexHtml(sections, rows));
  const over = findings.filter((row) => row.reserve < -1e-6).length;
  console.log(
    `Wrote ${OUT_DIR}: ${rows.length} measurements, ${over} too wide, ${findings.length - over} under ${SAFE_RESERVE} mm, ${CASES.length} cases`,
  );
}

await main();
