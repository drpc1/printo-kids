// Do the draft texts of a language that is not in the registry yet fit the cards? (S-76, phase 1; the script comes from `portuguese-version`.)
// Run from the repo root, a few seconds:  node --experimental-strip-types context/changes/french-version/print-fit/measure.mts
//
// The texts are data (`texts.mts`). The layouts of the app take their texts from `t(language, key)`, so the draft is put
// into the dictionary of this process only, as one more language, and the app's own functions do the measuring. The
// checks are those of the unit tests that will read these texts once the language is in the registry. Then a browser
// measures the drawn letters. Writes report.md and index.html next to this file; a recommended text that does not fit
// ends the run with exit code 1, after the report is written. Two places depend on later code: the word in the start
// circle is measured in the font size phase 2 of the plan will give it, and the hours 1–3 have no key yet.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { format, resolveConfig } from "prettier";
import type { LanguageId } from "../../../../src/i18n/languages.ts";
import { MESSAGES, t, type PlainMessageKey } from "../../../../src/i18n/t.ts";
import { CARD_KINDS } from "../../../../src/lib/cards.ts";
import { layoutClockSheet } from "../../../../src/lib/clock/layout.ts";
import { CLOCK_MODES, clockModeById, type PartOfDay } from "../../../../src/lib/clock/levels.ts";
import { partOfDayKey } from "../../../../src/lib/clock/card.ts";
import { CLOCK_SHEET } from "../../../../src/lib/clock/sheet.ts";
import {
  CODING_LEVELS,
  CODING_MODES,
  codingModeById,
  codingScreenInstructionKey,
} from "../../../../src/lib/coding/levels.ts";
import { CODING_SHEET } from "../../../../src/lib/coding/sheet.ts";
import { MATH_CROSSWORD_SHEET } from "../../../../src/lib/math-crossword/sheet.ts";
import { LEVELS as MAZE_LEVELS } from "../../../../src/lib/maze/levels.ts";
import { MONEY_SHEET } from "../../../../src/lib/money/sheet.ts";
import { layoutNumberMazeSheet } from "../../../../src/lib/number-maze/layout.ts";
import { NUMBER_MAZE_LEVELS } from "../../../../src/lib/number-maze/levels.ts";
import { NUMBER_MAZE_SHEET } from "../../../../src/lib/number-maze/sheet.ts";
import { ODD_ONE_OUT_SHEET } from "../../../../src/lib/odd-one-out/sheet.ts";
import { SEQUENCE_SHEET } from "../../../../src/lib/sequence/sheet.ts";
import { SHADOWS_SHEET } from "../../../../src/lib/shadows/sheet.ts";
import { allInstructions, type CardInstruction } from "../../../../src/lib/sheet/card-instructions.ts";
import { CHARACTER_CHOICES, characterName } from "../../../../src/lib/sheet/character.ts";
import { layoutSheet } from "../../../../src/lib/sheet/layout.ts";
import { layoutPlainInstruction, type PlainInstructionLayout } from "../../../../src/lib/sheet/plain-instruction.ts";
import {
  estimatedTextWidth,
  instructionLines,
  layoutSpeechBand,
  SPEECH_BAND,
  type SpeechBandLayout,
} from "../../../../src/lib/sheet/speech.ts";
import { SIZE_ORDER_SHEET } from "../../../../src/lib/size-order/sheet.ts";
import { LABEL_SIZE, LABEL_WIDTH } from "../../../../src/lib/sudoku/shape-list.ts";
import { SUDOKU_SHEET } from "../../../../src/lib/sudoku/sheet.ts";
import { LANGUAGE, SMALL_HOURS_KEY, TEXTS, type Option } from "./texts.mts";

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const INSET = 10;
/** Limits of the unit tests: speech.test.ts, shape-list.test.ts and WorksheetGenerator.tsx (SHEET_LABEL_SIZE). */
const MIN_BUBBLE_SIZE = 5.5;
const SUDOKU_LABEL_RATIO = 0.55;
const MAZE_LABEL_SIZE = 7;
/** Line width of the start circle of Kodowanie (circleStroke in CodingSheet.tsx). */
const START_CIRCLE_STROKE = 1;
/** The game board has its own units: a cell of 10 and this line width (CodingPlayBoard.tsx). */
const BOARD = { name: "na ekranie", cell: 10, stroke: 0.5 };
/** Phase 2 counts this width of a bold letter in the circle, and lets the word shrink to this share of today's size. */
const CIRCLE_LETTER_RATIO = 0.55;
const MIN_CIRCLE_SHARE = 0.85;
/** Catalog on a 360 px phone: two columns, 16 px gap and side margins. */
const TITLE_COLUMN = 148;
/** Room of a skill tag on the thumbnail there: 6 px off each side, 8 px padding and the border (CardCatalog.astro). */
const TAG_COLUMN = TITLE_COLUMN - 12 - 18;
const SHEET_FONT = "ui-sans-serif, system-ui, sans-serif";
/** Fonts the browser measures: the system one (Segoe UI on Windows) and Arial, close to the letters of an iPhone. */
const FONTS = [SHEET_FONT, "Arial"] as const;
const STATUS = "do sprawdzenia";

// ---------------------------------------------------------------------------------------------------------------------
// The draft as a language of this process.

type Dictionary = Record<string, unknown>;
const dictionaries = MESSAGES as unknown as Record<string, Dictionary>;
const DRAFT = LANGUAGE.id as LanguageId;
/** A dictionary whose text under a key is the key: it tells which key each card reads. */
const KEYS = "keys" as LanguageId;
dictionaries[KEYS] = Object.fromEntries(Object.keys(MESSAGES.pl).map((key) => [key, key]));

/** Runs `use` with the draft, `key` replaced by `text`. */
function withText<T>(key: string, text: string, use: () => T): T {
  const draft = Object.fromEntries(Object.entries(TEXTS).map(([name, entry]) => [name, entry.text]));
  dictionaries[DRAFT] = { ...MESSAGES.en, ...draft, [key]: text };
  return use();
}

/** Every key the measurement must cover, read from the Polish dictionary, so a new key cannot be missed. */
const wantedKeys = [
  ...Object.keys(MESSAGES.pl).filter((key) => /^(sheet|speech|skill)\./.test(key)),
  ...CARD_KINDS.map((kind) => kind.titleKey),
  // Phase 2 adds this key to the dictionaries; the set keeps it single afterwards.
  SMALL_HOURS_KEY,
];
const missing = [...new Set(wantedKeys)].filter((key) => !(key in TEXTS));
const unknown = Object.keys(TEXTS).filter((key) => !(wantedKeys as string[]).includes(key));
if (missing.length > 0 || unknown.length > 0) {
  throw new Error(`Keys without a text: ${missing.join(", ")}; texts without a key: ${unknown.join(", ")}`);
}

// ---------------------------------------------------------------------------------------------------------------------
// Measuring. `room` is the space left in mm, negative when the text is too wide.

interface Measured {
  place: string;
  room: number;
  /** The width a line may take, in mm; null where the place depends on more than the width. */
  limit: number | null;
  /** Letters that can still be added before a check fails; null where only the millimetres count. */
  spare: number | null;
  worst: string;
  lines: string[];
  problems: string[];
  /** The text fits only after phase 2 of the plan. */
  needsPhase2?: boolean;
}

const BUBBLES = [
  { name: "własny obrazek", contentLeft: 0, contentRight: 0 },
  ...CHARACTER_CHOICES.flatMap((row) =>
    row.src === null
      ? []
      : [{ name: characterName("pl", row.id), contentLeft: row.contentLeft, contentRight: row.contentRight }],
  ),
];

const bandOf = (text: string, bubble = BUBBLES[0]): SpeechBandLayout =>
  layoutSpeechBand({
    pageWidth: PAGE_WIDTH,
    inset: INSET,
    top: INSET,
    text,
    contentLeft: bubble.contentLeft,
    contentRight: bubble.contentRight,
  });

/** The checks of speech.test.ts for one text, with the narrowest room over every character and the own image. */
function measureBubble(text: string): Omit<Measured, "spare" | "place"> {
  const all = BUBBLES.map((bubble) => {
    const { lines, maxWidth } = bandOf(text, bubble).text;
    const room = Math.min(...lines.map((line) => maxWidth - estimatedTextWidth(line.text, line.size)));
    const problems: string[] = [];
    if (lines.length > 2) problems.push(`${bubble.name}: ${lines.length} linie`);
    if (lines.some((line) => /^[?!:;]/.test(line.text))) problems.push(`${bubble.name}: linia zaczyna się od znaku`);
    if (room < 0) problems.push(`${bubble.name}: za szeroki`);
    if (lines.some((line) => line.size < MIN_BUBBLE_SIZE)) problems.push(`${bubble.name}: czcionka poniżej 5,5 mm`);
    return {
      worst: bubble.name,
      room,
      limit: maxWidth,
      problems,
      lines: lines.map((line) => `${line.text} (${mm(line.size)} mm)`),
    };
  });
  const worst = all.find((entry) => entry.problems.length > 0);
  return worst ?? all.reduce((a, b) => (b.room < a.room ? b : a));
}

/** The cards whose plain instruction must take two lines, as in plain-instruction-cards.test.ts. */
const isTwoLines = ({ card, variant }: CardInstruction): boolean =>
  card === "sudoku" || card === "dyktando" || (card === "kodowanie" && variant?.endsWith("zapisz") === true);

function measurePlain(instruction: CardInstruction): Omit<Measured, "spare" | "place"> {
  const wanted = isTwoLines(instruction) ? 2 : 1;
  try {
    const { lines, size } = layoutPlainInstruction(instruction.plain);
    const longest = Math.max(...lines.map((line) => line.length));
    // The layout has the same estimate; the room is only for the reader of the report.
    const room = PAGE_WIDTH - 2 * INSET - longest * size * 0.5;
    const problems = lines.length === wanted ? [] : [`linii: ${lines.length}, a karta musi mieć ${wanted}`];
    return { worst: `linii: ${lines.length}`, room, limit: PAGE_WIDTH - 2 * INSET, problems, lines };
  } catch (error) {
    return { worst: "–", room: -1, limit: PAGE_WIDTH - 2 * INSET, problems: [(error as Error).message], lines: [] };
  }
}

/** How many letters the longest sentence of `text` can still take. */
function spareLetters(text: string, fits: (longer: string) => boolean): number {
  const sentences = instructionLines(text);
  const longest = sentences.reduce((a, b) => (b.length > a.length ? b : a));
  for (let added = 1; added <= 60; added += 1) {
    const longer = longest.replace(/([.?!:]?)$/, `${"x".repeat(added)}$1`);
    if (!fits(text.replace(longest, longer))) return added - 1;
  }
  return 60;
}

/** The cards that read `key`, with their layout input in the draft language. */
const cardsOf = (key: string): CardInstruction[] => {
  const keys = allInstructions(KEYS);
  return allInstructions(DRAFT).filter((_, index) => keys[index].text === key);
};

/** The lines without a character, or null when a line is too wide: `measurePlain` reports that. */
function plainLayoutOf(key: string, text: string): PlainInstructionLayout | null {
  const [card] = withText(key, text, () => cardsOf(key));
  try {
    return layoutPlainInstruction(card.plain);
  } catch {
    return null;
  }
}

function measureInstruction(key: string, text: string): Measured[] {
  const plainOf = (candidate: string) =>
    withText(key, candidate, () => cardsOf(key).map((instruction) => measurePlain(instruction))).reduce((a, b) =>
      b.problems.length > a.problems.length || b.room < a.room ? b : a,
    );
  const ok = (found: { problems: string[] }) => found.problems.length === 0;
  const bubble = measureBubble(text);
  const plain = plainOf(text);
  if (instructionLines(text).length > 2) bubble.problems.push("więcej niż dwa zdania");
  return [
    { place: "dymek", ...bubble, spare: ok(bubble) ? spareLetters(text, (next) => ok(measureBubble(next))) : null },
    { place: "bez postaci", ...plain, spare: ok(plain) ? spareLetters(text, (next) => ok(plainOf(next))) : null },
  ];
}

/** The place with the least room out of many. */
function tightest(place: string, text: string, found: { worst: string; room: number }[]): Measured {
  const worst = found.reduce((a, b) => (b.room < a.room ? b : a));
  return { place, ...worst, limit: null, spare: null, lines: [text], problems: worst.room < 0 ? ["za szeroki"] : [] };
}

/** "Start" and "Ziel" on the maze, the number maze and in the start circle of Kodowanie. */
function measureLabel(end: "start" | "finish", key: string, text: string): Measured[] {
  return withText(key, text, () => {
    const maze = MAZE_LEVELS.flatMap((level) =>
      level.exitColumns.map((exitColumn) => {
        const sheet = layoutSheet({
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
          startText: t(DRAFT, "sheet.label.start"),
          finishText: t(DRAFT, "sheet.label.finish"),
        });
        const label = end === "start" ? sheet.start : sheet.meta;
        if (label === null) throw new Error("The maze without a character has a start caption");
        const width = estimatedTextWidth(label.text, MAZE_LABEL_SIZE);
        const left = label.x - { start: 0, middle: width / 2, end: width }[label.textAnchor];
        const where = label.textAnchor === "middle" ? "na środku kolumny" : "równo ze ścianą labiryntu";
        return {
          worst: `Poziom ${level.name}, kolumna ${exitColumn + 1}, ${where}`,
          // A caption flush with the wall has no room at all; the sum of fractions would give −3e-15.
          room: Number(Math.min(left - INSET, PAGE_WIDTH - INSET - left - width).toFixed(6)),
        };
      }),
    );
    const numbers = NUMBER_MAZE_LEVELS.map((level) => {
      const values = Array.from({ length: level.cols * level.rows }, () => level.first + level.step * level.count);
      const { labels } = layoutNumberMazeSheet({ levelId: level.id, values, path: [] }, SPEECH_BAND.characterSize);
      const { x } = labels[end === "start" ? 0 : 1];
      const half = estimatedTextWidth(text, NUMBER_MAZE_SHEET.labelSize) / 2;
      return { worst: `Poziom ${level.name}`, room: Math.min(x - half - INSET, PAGE_WIDTH - INSET - x - half) };
    });
    const found = [tightest("labirynt, do marginesu", text, maze), tightest("labirynt liczbowy", text, numbers)];
    if (end === "finish") return found;
    return [...found, measureCircle(text)];
  });
}

interface Circle {
  name: string;
  /** Radius inside the line of the circle, today's font size and the size phase 2 of the plan will give `text`. */
  radius: number;
  today: number;
  size: number;
}

/** The start circle of Kodowanie per level and on the game board: the word is as wide as the chord at its capitals. */
function circlesOf(text: string): Circle[] {
  const places = [
    ...CODING_LEVELS.map(({ name, cell }) => ({ name: `Poziom ${name}`, cell, stroke: START_CIRCLE_STROKE })),
    BOARD,
  ];
  return places.map(({ name, cell, stroke }) => {
    const radius = cell * CODING_SHEET.startCircleShare - stroke / 2;
    const today = cell * CODING_SHEET.startTextShare;
    const halfWidth = (text.length * CIRCLE_LETTER_RATIO) / 2;
    return { name, radius, today, size: Math.min(today, radius / Math.hypot(CODING_SHEET.baselineShift, halfWidth)) };
  });
}

function measureCircle(text: string): Measured {
  const circles = circlesOf(text);
  const share = ({ size, today }: Circle): number => size / today;
  const worst = circles.reduce((a, b) => (share(b) < share(a) ? b : a));
  const chord = 2 * Math.sqrt(worst.radius ** 2 - (worst.today * CODING_SHEET.baselineShift) ** 2);
  const percent = Math.round(share(worst) * 100);
  return {
    place: "Kodowanie, w kółku (dzisiejsza czcionka)",
    room: chord - text.length * CIRCLE_LETTER_RATIO * worst.today,
    limit: chord,
    spare: null,
    worst: `${worst.name}; po fazie 2 czcionka ${percent}% dzisiejszej`,
    lines: [text],
    problems: share(worst) < MIN_CIRCLE_SHARE ? [`czcionka w kółku ${percent}%, a faza 2 dopuszcza od 85%`] : [],
    needsPhase2: share(worst) < 1,
  };
}

/** Hours of every part of the day; the card never has the border hours. Phase 2 gives 1–3 their own word. */
const CLOCK_HOURS = [8, 14, 19, 23, 10, 16];
const SMALL_HOURS = [1, 2, 3, 1, 2, 3];

/** A word under a dial: to the margins and, on Połącz, to the dots. `layoutClockSheet` throws over a margin. */
function measurePartOfDay(
  part: PartOfDay | "smallHours",
  text: string,
  hours: readonly number[] = CLOCK_HOURS,
): Measured[] {
  return withText(`sheet.zegar.partOfDay.${part}`, text, () =>
    CLOCK_MODES.map((mode) => {
      const found = [SPEECH_BAND.characterSize, CLOCK_SHEET.plainInstructionSize].flatMap((height) => {
        const times = hours.slice(0, mode.dials).map((h) => ({ h, m: 30 }));
        const order = times.map((_, index) => index);
        const layout = layoutClockSheet(
          { level: "poziom2", mode: mode.id, h24: true, times, order } as Parameters<typeof layoutClockSheet>[0],
          height,
          DRAFT,
        );
        return layout.dials.flatMap((dial) => {
          if (dial.partOfDay === null || partOfDayKey(times[dial.time].h) !== `sheet.zegar.partOfDay.${part}`)
            return [];
          const half = estimatedTextWidth(dial.partOfDay.text, CLOCK_SHEET.partOfDaySize) / 2;
          const { x } = dial.partOfDay;
          const rooms = [x - half - INSET, PAGE_WIDTH - INSET - x - half];
          // The dot stands higher than the word, so the distance across the page is the careful measure.
          if (dial.dot !== null) rooms.push(dial.dot.x - CLOCK_SHEET.dotRadius - x - half);
          const worst = height === SPEECH_BAND.characterSize ? "z postacią" : "bez postaci";
          return [{ worst, room: Math.min(...rooms) }];
        });
      });
      return tightest(`pod tarczą, ${t("pl", mode.labelKey)}`, text, found);
    }),
  );
}

/** Keys the speaker of a game reads, as in screen-instructions.test.ts: some of them are sentences of the sheet. */
const SPOKEN_KEYS = new Set<string>([
  SUDOKU_SHEET.instructionKey,
  MONEY_SHEET.screenInstructionKey,
  ODD_ONE_OUT_SHEET.screenInstructionKey,
  SIZE_ORDER_SHEET.screenInstructionKey,
  SEQUENCE_SHEET.instructionKey,
  SHADOWS_SHEET.instructionKey,
  MATH_CROSSWORD_SHEET.instructionKey,
  clockModeById("odczytaj").instructionKey,
  clockModeById("polacz").instructionKey,
  ...CODING_LEVELS.flatMap((level) =>
    CODING_MODES.map((mode) => codingScreenInstructionKey(level, codingModeById(mode.id))),
  ),
  ...NUMBER_MAZE_LEVELS.map((level) => level.screenInstructionKey),
]);

function measureSpeech(text: string): Measured {
  const problems: string[] = [];
  if (!/[.?]$/.test(text)) problems.push("nie kończy się kropką ani pytajnikiem");
  if (/[<>=…→\d]/.test(text)) problems.push("cyfra, znak albo wielokropek");
  if (instructionLines(text).length > 2) problems.push("więcej niż dwa zdania");
  return {
    place: "głośnik",
    room: Infinity,
    limit: null,
    spare: null,
    worst: "bez limitu długości",
    lines: [text],
    problems,
  };
}

function measure(key: string, text: string): Measured[] {
  const spoken = SPOKEN_KEYS.has(key) ? [measureSpeech(text)] : [];
  if (key.startsWith("speech.")) {
    if (spoken.length === 0) throw new Error(`${key} is read by no card`);
    return spoken;
  }
  if (key.endsWith(".instruction") || key.endsWith(".instructionGrouped")) {
    return [...measureInstruction(key, text), ...spoken];
  }
  if (key === "sheet.label.start") return measureLabel("start", key, text);
  if (key === "sheet.label.finish") return measureLabel("finish", key, text);
  if (key === "sheet.sudoku.use") {
    const room = LABEL_WIDTH - text.length * SUDOKU_LABEL_RATIO * LABEL_SIZE;
    return [tightest("ramka pod planszą", text, [{ worst: "każda plansza z kształtami", room }])];
  }
  if (key === SMALL_HOURS_KEY) {
    return measurePartOfDay("smallHours", text, SMALL_HOURS);
  }
  const part = /^sheet\.zegar\.partOfDay\.(\w+)$/.exec(key)?.[1];
  if (part !== undefined) return measurePartOfDay(part as PartOfDay, text);
  throw new Error(`No measurement for ${key}`);
}

// ---------------------------------------------------------------------------------------------------------------------
// Every text with its options, measured by the estimates of the app.

interface Candidate extends Option {
  key: string;
  /** "a" is the accepted text. */
  id: string;
  found: Measured[];
}

/** Names of the cards and skills: only the browser measures them. */
const isName = (key: string): boolean => /^(card|skill)\./.test(key);

const candidates: Candidate[] = Object.entries(TEXTS).flatMap(([key, entry]) =>
  [entry as Option, ...(entry.options ?? [])].map(({ text, pl, note }, index) => ({
    key,
    id: "abcdef"[index],
    text,
    pl,
    note,
    found: isName(key) ? [] : measure(key, text),
  })),
);

// ---------------------------------------------------------------------------------------------------------------------
// The browser: names and tags in their columns, and the real width of the lines of the sheet.

interface DrawnLine {
  key: string;
  id: string;
  text: string;
  size: number;
  limit: number;
}

const drawnLines: DrawnLine[] = candidates
  .filter(({ key }) => /^sheet\..*instruction(Grouped)?$/.test(key))
  .flatMap(({ key, id, text }) => {
    const { lines, maxWidth } = bandOf(text).text;
    const plain = plainLayoutOf(key, text);
    return [
      ...lines.map((line) => ({ key, id, text: line.text, size: line.size, limit: maxWidth })),
      ...(plain?.lines ?? []).map((line) => ({
        key,
        id,
        text: line,
        size: plain?.size ?? 0,
        limit: PAGE_WIDTH - 2 * INSET,
      })),
    ];
  });

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="${LANGUAGE.tag}"><body></body></html>`);
  const names = candidates.filter(({ found }) => found.length === 0);
  const measuredNames = await page.evaluate(
    ({ names, fonts }) =>
      names.map(({ text, size, column }) => {
        const box = document.createElement("div");
        box.textContent = text;
        document.body.append(box);
        const all = fonts.map((font) => {
          box.style.cssText = `font: 500 ${size}px/1.5 ${font}; width: min-content`;
          const word = box.getBoundingClientRect().width;
          box.style.width = `${column}px`;
          return { word, lines: Math.round(box.getBoundingClientRect().height / (size * 1.5)) };
        });
        box.remove();
        return { word: Math.max(...all.map((one) => one.word)), lines: Math.max(...all.map((one) => one.lines)) };
      }),
    {
      fonts: ["Inter, system-ui, sans-serif", "Arial"],
      names: names.map(({ key, text }) =>
        key.startsWith("skill.") ? { text, size: 12, column: TAG_COLUMN } : { text, size: 16, column: TITLE_COLUMN },
      ),
    },
  );
  names.forEach((candidate, index) => {
    const { word, lines } = measuredNames[index];
    const skill = candidate.key.startsWith("skill.");
    const limit = skill ? TAG_COLUMN : TITLE_COLUMN;
    const room = limit - word;
    candidate.found.push({
      place: skill ? "znaczek na miniaturze, 360 px" : "nazwa w katalogu, 360 px",
      room,
      limit,
      spare: null,
      worst: `linii: ${lines}`,
      lines: [candidate.text],
      problems: room < 0 ? ["najdłuższe słowo szersze niż kolumna"] : [],
    });
  });

  // Canvas measures at 100 px and the result is scaled: small sizes are rounded.
  const widths = await page.evaluate(
    ({ texts, fonts }) => {
      const pen = document.createElement("canvas").getContext("2d");
      if (pen === null) throw new Error("No canvas");
      return texts.map((text) =>
        Math.max(
          ...fonts.map((font) => {
            pen.font = `100px ${font}`;
            return pen.measureText(text).width / 100;
          }),
        ),
      );
    },
    { texts: drawnLines.map((line) => line.text), fonts: [...FONTS] },
  );
  drawnLines.forEach((line, index) => {
    const room = line.limit - widths[index] * line.size;
    const candidate = candidates.find(({ key, id }) => key === line.key && id === line.id);
    if (candidate === undefined) throw new Error(`No candidate ${line.key} ${line.id}`);
    const before = candidate.found.find(({ place }) => place === "przeglądarka");
    if (before !== undefined && before.room <= room) return;
    if (before !== undefined) candidate.found.splice(candidate.found.indexOf(before), 1);
    candidate.found.push({
      place: "przeglądarka",
      room,
      limit: line.limit,
      spare: null,
      worst: "najciaśniejsza linia, prawdziwa czcionka",
      lines: [line.text],
      problems: room < 0 ? ["za szeroki w prawdziwej czcionce"] : [],
    });
  });

  // The word in the start circle, bold as on the card, in the size of phase 2.
  for (const candidate of candidates.filter(({ key }) => key === "sheet.label.start")) {
    const width = await page.evaluate(
      ({ text, fonts }) => {
        const pen = document.createElement("canvas").getContext("2d");
        if (pen === null) throw new Error("No canvas");
        return Math.max(
          ...fonts.map((font) => {
            pen.font = `700 100px ${font}`;
            return pen.measureText(text).width / 100;
          }),
        );
      },
      { text: candidate.text, fonts: [...FONTS] },
    );
    for (const board of [false, true]) {
      const all = circlesOf(candidate.text)
        .filter(({ name }) => (name === BOARD.name) === board)
        .map(({ name, radius, size, today }) => {
          const chord = 2 * Math.sqrt(radius ** 2 - (size * CODING_SHEET.baselineShift) ** 2);
          const percent = Math.round((size / today) * 100);
          return { worst: `${name}, czcionka ${percent}%`, limit: chord, room: chord - width * size };
        });
      const worst = all.reduce((a, b) => (b.room < a.room ? b : a));
      candidate.found.push({
        place: board ? "kółko w grze, prawdziwe litery (jednostki planszy)" : "kółko na kartce, prawdziwe litery",
        ...worst,
        worst: `${worst.worst}; słowo ma ${width.toFixed(2).replace(".", ",")} wielkości czcionki`,
        spare: null,
        lines: [candidate.text],
        problems: worst.room < 0 ? ["wychodzi poza wnętrze kółka"] : [],
        needsPhase2: true,
      });
    }
  }
} finally {
  await browser.close();
}

// ---------------------------------------------------------------------------------------------------------------------
// The report.

function mm(value: number): string {
  return value.toFixed(1).replace(".", ",").replace("-", "−");
}
const cell = (text: string): string => text.replaceAll("|", "\\|").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const failures = candidates.flatMap(({ key, id, found }) =>
  found.flatMap(({ place, problems }) =>
    problems.map((problem) => ({ id, line: `${key} (${id}), ${place}: ${problem}` })),
  ),
);
const failedAccepted = failures.filter(({ id }) => id === "a");
const reportRow = ({ key, id, text, found }: Candidate, one: Measured): string => {
  const unit = isName(key) ? "px" : "mm";
  const room = one.room === Infinity ? "–" : `${mm(one.room)} ${unit}`;
  const limit = one.limit === null ? "–" : `${mm(one.limit)} ${unit}`;
  const spare = one.spare === null ? "–" : `${one.spare} zn.`;
  const first = one === found[0];
  const state =
    one.problems.length === 0
      ? one.needsPhase2 === true
        ? "po fazie 2"
        : "mieści się"
      : `**${cell(one.problems.join("; "))}**`;
  return `| ${first ? `\`${key}\` ${id}` : ""} | ${first ? cell(text) : ""} | ${first ? text.length : ""} | ${one.place} | ${limit} | ${room} | ${spare} | ${cell(one.worst)} | ${state} |`;
};
const count = (pattern: RegExp): number => wantedKeys.filter((key) => pattern.test(key)).length;
const report = `# Teksty drukowane i czytane ${LANGUAGE.polishName}: pomiar (S-76, faza 1)

Plik tworzy \`measure.mts\` z tekstów w \`texts.mts\`. Nie poprawiaj go ręcznie. Podgląd z wariantami: [index.html](index.html), decyzje: [decisions.md](../decisions.md).

Kluczy: ${count(/^sheet\./)} \`sheet.*\`, ${count(/^speech\./)} \`speech.*\`, ${count(/^card\./)} nazw kart i ${count(/^skill\./)} umiejętności. Liczba \`sheet.*\` obejmuje jeden klucz, który doda faza 2 (\`${SMALL_HOURS_KEY}\`). Tekstów z wariantami: ${candidates.length}. Tekstów wybranych i rekomendowanych, które się nie mieszczą: ${failedAccepted.length}. Pozostałych wariantów, które się nie mieszczą: ${failures.length - failedAccepted.length}.

- Litera \`a\` to tekst wybrany albo rekomendowany, \`b\` i \`c\` to pozostałe warianty.
- Twarda spacja przed \`? : ;\` liczy się jak litera.
- „Zapas” to wolne miejsce w najgorszym przypadku. „Znaki” mówią, o ile liter może urosnąć najdłuższe zdanie, zanim sprawdzenie stanie się czerwone. W dymku za szeroka linia najpierw się zmniejsza albo łamie, więc zapas w znakach bywa większy, niż wynika z milimetrów.
- „Dymek” sprawdza ${BUBBLES.length - 1} postaci i własny obrazek, „bez postaci” liczbę linii, której wymaga karta. Szerokości to szacunek z liczby liter, ten sam, którego używa układ kart i testy.
- „Przeglądarka” to prawdziwe litery w Chromium: czcionka systemu, w którym zrobiono pomiar, i Arial. Nie zastępuje próbnego wydruku ani czcionki iPhone’a.
- „Po fazie 2” znaczy, że tekst zależy od zmiany w kodzie z fazy 2 planu: mniejszej czcionki w kółku startu albo osobnego klucza na godziny 1–3. Zapas z dopiskiem „dzisiejsza czcionka” jest dlatego ujemny; „prawdziwe litery” to zapas pogrubionego słowa po fazie 2.
- „Limit” to szerokość dla jednej linii w najgorszym przypadku. Kreska znaczy, że miejsce liczy się od napisu do marginesu albo kropki.
- Nazwy są zmierzone w przeglądarce w kolumnie ${TITLE_COLUMN} px (telefon 360 px); zapas dotyczy najdłuższego słowa. Umiejętności w znaczku na miniaturze, ${TAG_COLUMN} px.

| Klucz | Tekst | Długość | Miejsce | Limit | Zapas | Znaki | Najgorszy przypadek | Stan |
| ----- | ----- | ------- | ------- | ----- | ----- | ----- | ------------------- | ---- |
${candidates.flatMap((candidate) => candidate.found.map((one) => reportRow(candidate, one))).join("\n")}
`;

// ---------------------------------------------------------------------------------------------------------------------
// The preview: the choices first, then every other text with its meaning in Polish.

const xml = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
/** Every picture is in the page once, as a CSS image: the preview pane of the app loads no file from outside the folder. */
const pictures = new Map<string, string>();
function picture(path: string, type: string): string {
  const name = path.replaceAll(/\W/g, "-");
  const data = readFileSync(new URL(`../../../../public/${path}`, import.meta.url)).toString("base64");
  pictures.set(name, `.${name} { background-image: url("data:${type};base64,${data}"); }`);
  return name;
}

function svgText(text: string, x: number, y: number, size: number, anchor = "middle"): string {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-family="${SHEET_FONT}">${xml(text)}</text>`;
}

/** The top of the sheet with the own image, which leaves the least room, and dashed page margins. */
function drawBubble(text: string): string {
  const { character, bubble, tail, text: words } = bandOf(text);
  const margins = [INSET, PAGE_WIDTH - INSET].map((x) => `<line x1="${x}" y1="4" x2="${x}" y2="42" class="margin"/>`);
  return `<svg viewBox="0 4 210 38" role="img" aria-label="Dymek: ${xml(text)}">${margins.join("")}
<foreignObject x="${character.x}" y="${character.y}" width="${character.width}" height="${character.height}"><div class="pic ${picture("characters/krab.webp", "image/webp")}"></div></foreignObject>
<rect x="${bubble.x}" y="${bubble.y}" width="${bubble.width}" height="${bubble.height}" rx="${bubble.radius}" class="frame"/>
<path d="M ${tail.baseX} ${tail.baseTopY} L ${tail.tipX} ${tail.tipY} L ${tail.baseX} ${tail.baseBottomY}" class="frame"/>
${words.lines.map((line) => svgText(line.text, words.x, line.y + line.size * SPEECH_BAND.baselineShift, line.size)).join("")}</svg>`;
}

function drawPlain(key: string, text: string): string {
  const plain = plainLayoutOf(key, text);
  if (plain === null) return `<p class="bad">Bez postaci: linia szersza niż kartka.</p>`;
  const { lines, size, height, baselines } = plain;
  const margins = [INSET, PAGE_WIDTH - INSET].map(
    (x) => `<line x1="${x}" y1="0" x2="${x}" y2="${height + 6}" class="margin"/>`,
  );
  return `<svg viewBox="0 0 210 ${height + 6}" role="img" aria-label="Bez postaci: ${xml(text)}">${margins.join("")}
${lines.map((line, index) => svgText(line, PAGE_WIDTH / 2, 3 + baselines[index], size)).join("")}</svg>`;
}

const optionHead = ({ id, pl, note }: Candidate): string =>
  `<p><b>${id}</b>${id === "a" ? ' <span class="pick">wybrany</span>' : ""} „${xml(pl)}”${note === undefined ? "" : ` <small>${xml(note)}</small>`}</p>`;
const optionsOf = (key: string): Candidate[] => candidates.filter((candidate) => candidate.key === key);
const isChoice = (key: string): boolean => TEXTS[key].options !== undefined;
const polish = (key: string): string =>
  key === SMALL_HOURS_KEY ? "w nocy (godziny 1–3)" : xml(t("pl", key as PlainMessageKey));

const cardNames = CARD_KINDS.map((kind) => {
  const [name] = optionsOf(kind.titleKey);
  return `<div><p class="tile" lang="${LANGUAGE.tag}">${xml(name.text)}</p><p>„${xml(name.pl)}” <small>${polish(kind.titleKey)}</small></p></div>`;
}).join("\n");

const instructionChoices = Object.keys(TEXTS)
  .filter((key) => /^sheet\..*instruction/.test(key) && isChoice(key))
  .map(
    (key) =>
      `<section><h3>${polish(key)}</h3><p><code>${key}</code></p>${optionsOf(key)
        .map(
          (option) =>
            `<div class="variant">${optionHead(option)}${drawBubble(option.text)}${drawPlain(key, option.text)}</div>`,
        )
        .join("")}</section>`,
  )
  .join("\n");

const spokenChoices = Object.keys(TEXTS)
  .filter((key) => key.startsWith("speech.") && isChoice(key))
  .map(
    (key) =>
      `<section><h3>${polish(key)}</h3>${optionsOf(key)
        .map((option) => `<p class="word" lang="${LANGUAGE.tag}">${xml(option.text)}</p>${optionHead(option)}`)
        .join("")}</section>`,
  )
  .join("\n");

/** The start circle in the size phase 2 will give the word, 3 px per mm, next to the word in today's size. */
function drawCircles(text: string): string {
  const circles = circlesOf(text).filter(({ name }) => name !== BOARD.name);
  const draw = ({ name, radius }: Circle, size: number, label: string): string => {
    const side = 2 * radius + 6;
    return `<figure><svg viewBox="${-side / 2} ${-side / 2} ${side} ${side}" style="width:${side * 3}px" role="img" aria-label="${xml(`${name}: ${text}`)}">
<circle r="${radius + START_CIRCLE_STROKE / 2}" class="ring"/>${svgText(text, 0, size * CODING_SHEET.baselineShift, size)}</svg><figcaption>${name}<br>${label}</figcaption></figure>`;
  };
  return `<div class="circles">${circles
    .map((circle) => draw(circle, circle.size, `${Math.round((circle.size / circle.today) * 100)}% czcionki`))
    .join("")}</div><p><small>Dla porównania dzisiejsza czcionka, bez fazy 2:</small></p><div class="circles">${circles
    .map((circle) => draw(circle, circle.today, "100% czcionki"))
    .join("")}</div>`;
}

const startChoices = optionsOf("sheet.label.start")
  .map((option) => {
    const problems = option.found.flatMap((one) => one.problems);
    const warning = problems.length === 0 ? "" : `<p class="bad">${xml(problems.join("; "))}</p>`;
    return `<section><h3 lang="${LANGUAGE.tag}">${xml(option.text)}</h3>${optionHead(option)}${warning}${drawCircles(option.text)}</section>`;
  })
  .join("\n");

const otherTexts = candidates
  .filter(({ key }) => !isChoice(key) && !key.startsWith("card."))
  .map(
    ({ key, text, pl }) =>
      `<tr><td>${polish(key)}</td><td lang="${LANGUAGE.tag}">${xml(text)}</td><td>${xml(pl)}</td></tr>`,
  )
  .join("\n");

const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Teksty na kartach ${LANGUAGE.polishName}: warianty</title>
<style>
body { font: 16px/1.5 system-ui, sans-serif; color: #222; background: #f4f4f2; margin: 0 auto; max-width: 960px; padding: 16px; }
section { background: #fff; border: 1px solid #ddd; border-radius: 8px; margin: 0 0 16px; padding: 4px 16px 16px; }
h3 { margin: 12px 0 4px; } p { margin: 4px 0; } small, code { color: #555; }
.pick { background: #1d5c3a; border-radius: 99px; color: #fff; font-size: 13px; padding: 1px 8px; }
.names { display: flex; flex-wrap: wrap; gap: 24px; } .names > div { width: 200px; }
.tile { border: 1px solid #ddd; border-radius: 6px; box-sizing: content-box; font: 500 16px/1.5 Inter, system-ui, sans-serif; padding: 8px 0; text-align: center; width: ${TITLE_COLUMN}px; }
.pic { background-size: 100% 100%; height: 100%; width: 100%; }
.variant { border-top: 1px solid #ddd; padding: 8px 0; } svg { display: block; width: 100%; }
.margin { stroke: #c33; stroke-dasharray: 1.5 1.5; stroke-width: .3; } .frame { fill: #fff; stroke: #222; stroke-width: .6; }
.word { font-size: 24px; margin-top: 12px; } .bad { color: #b00020; font-weight: 600; }
.circles { align-items: end; display: flex; flex-wrap: wrap; gap: 16px; } figure { margin: 8px 0; text-align: center; } figcaption { font-size: 13px; }
.ring + text { font-weight: 700; }
.ring { fill: #fff; stroke: #222; stroke-width: 1; }
body { overflow-wrap: anywhere; }
table { background: #fff; border-collapse: collapse; width: 100%; } td, th { border: 1px solid #ddd; padding: 6px 8px; text-align: left; vertical-align: top; }
${[...pictures.values()].join("\n")}
</style>
</head>
<body>
<h1>Teksty na kartach ${LANGUAGE.polishName}</h1>
<p>Francuski z Francji. Tekst w cudzysłowie to dosłowne tłumaczenie na polski. Status wszystkich tekstów: <b>${STATUS}</b> przez osobę z Francji.</p>
<p>Litera „a” to tekst wybrany 2026-12-26. Niżej są warianty, które odpadły. Punkty 3–5 są wybrane albo mają jedną wersję.</p>
<h2>1. Polecenia z wariantami</h2>
<p>Każdy wariant w dymku przy własnym obrazku, gdzie jest najmniej miejsca, i niżej bez postaci. Czerwone linie to marginesy kartki.</p>
${instructionChoices}
<h2>2. Zdania głośnika z wariantami</h2>
<p>Te trzy zdania są od jednej karty, więc wystarczy jedna decyzja: wszędzie „a” albo wszędzie „b”.</p>
${spokenChoices}
<h2>3. Nazwy kart</h2>
<p>Ramka ma szerokość kolumny katalogu na telefonie 360 px. Pod nazwą jest jej znaczenie i polska nazwa karty.</p>
<div class="names">${cardNames}</div>
<h2>4. Słowo na start</h2>
<p>Napis stoi w kółku na karcie Kodowanie bez postaci. Mniejszą czcionkę wprowadzi dopiero faza 2.</p>
${startChoices}
<h2>5. Pozostałe teksty</h2>
<table><thead><tr><th>Po polsku na karcie</th><th>Tekst</th><th>Co znaczy dosłownie</th></tr></thead><tbody>
${otherTexts}
</tbody></table>
</body>
</html>
`;

async function save(name: string, content: string): Promise<void> {
  const file = new URL(name, import.meta.url);
  // Only Markdown and HTML here: the Astro and Tailwind plugins of the config are not needed.
  const options = { ...(await resolveConfig(file)), plugins: [] };
  writeFileSync(file, await format(content, { ...options, filepath: file.pathname }));
}
await Promise.all([save("report.md", report), save("index.html", html)]);

console.log(
  `${new Set(wantedKeys).size} keys, ${candidates.length} texts, ${failedAccepted.length} recommended texts and ${failures.length - failedAccepted.length} other options that do not fit`,
);
for (const { line } of failures) console.log(`  ${line}`);
if (failedAccepted.length > 0) process.exitCode = 1;
