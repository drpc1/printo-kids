// Do the Spanish printed and spoken texts fit their places? (S-74, phase 1 of `spanish-version`.)
// The texts are data: texts.json next to this file, or the file given as the first argument. They stand in for the
// English dictionary in memory only, and the app's own layout functions measure them, so a changed layout only needs
// another run. Writes report.md and index.html next to the texts and exits with 1 when a chosen text does not pass.
// Run from the repo root: node --experimental-strip-types context/changes/spanish-version/print-fit/measure.mts
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { MESSAGES } from "../../../../src/i18n/t.ts";
import { partOfDay, type ClockCard } from "../../../../src/lib/clock/card.ts";
import { layoutClockSheet } from "../../../../src/lib/clock/layout.ts";
import { CLOCK_HOURS_24, CLOCK_MODES, partOfDayKey, type ClockModeId } from "../../../../src/lib/clock/levels.ts";
import { CLOCK_SHEET } from "../../../../src/lib/clock/sheet.ts";
import { CODING_LEVELS } from "../../../../src/lib/coding/levels.ts";
import { CODING_SHEET } from "../../../../src/lib/coding/sheet.ts";
import { LEVELS as MAZE_LEVELS } from "../../../../src/lib/maze/levels.ts";
import { layoutNumberMazeSheet } from "../../../../src/lib/number-maze/layout.ts";
import { NUMBER_MAZE_LEVELS } from "../../../../src/lib/number-maze/levels.ts";
import { NUMBER_MAZE_SHEET } from "../../../../src/lib/number-maze/sheet.ts";
import { allInstructions } from "../../../../src/lib/sheet/card-instructions.ts";
import { CHARACTER_CHOICES } from "../../../../src/lib/sheet/character.ts";
import { layoutSheet } from "../../../../src/lib/sheet/layout.ts";
import {
  layoutPlainInstruction,
  plainTextWidth,
  type PlainInstructionInput,
} from "../../../../src/lib/sheet/plain-instruction.ts";
import {
  estimatedTextWidth,
  instructionLines,
  layoutSpeechBand,
  SPEECH_BAND,
  type SpeechBandLayout,
} from "../../../../src/lib/sheet/speech.ts";
import { LABEL_SIZE, LABEL_WIDTH } from "../../../../src/lib/sudoku/shape-list.ts";

interface Variant {
  id: string;
  text: string;
  /** What the text says, in Polish, for a reader who does not know the language. */
  meaning: string;
}

interface TextsFile {
  language: string;
  /** The variant the user picked per key; without an entry the first variant is the proposal. */
  chosen?: Record<string, string>;
  /** The word for 1:00-3:59; its key comes with phase 2, so it is measured in the place of `night`. */
  smallHours: { key: string; text: string; meaning: string };
  texts: Record<string, Variant[]>;
}

interface Row {
  key: string;
  variant: string;
  chosen: boolean;
  place: string;
  /** The widest line. */
  line: string;
  size: number;
  width: number;
  limit: number;
  /** Known to need phase 2, so it does not fail the run. */
  phase2: boolean;
}

const HERE = dirname(fileURLToPath(import.meta.url));
const TEXTS_PATH = resolve(process.argv[2] ?? resolve(HERE, "texts.json"));
const OUT = dirname(TEXTS_PATH);
const PUBLIC = resolve(HERE, "../../../../public");
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const INSET = 10;
/** Font size of the captions of the maze and size of its character (WorksheetGenerator.tsx, not exported). */
const MAZE_LABEL_SIZE = 7;
const MAZE_MARK_SIZE = 30;
/** Line width of the start circle of Kodowanie (`circleStroke` in CodingSheet.tsx). */
const START_CIRCLE_STROKE = 1;
/** The smallest line of a bubble src/lib/sheet/speech.test.ts accepts. */
const SMALLEST_BUBBLE_LINE = 5.5;
/** Letters without a space that fit the catalog column on a 360 px phone: the estimate of the German research. */
const TITLE_WORD_LETTERS = 18;
const TIGHT = 3;
const TOO_WIDE_PLAIN = "zdanie bez postaci szersze niż kartka";
const EPSILON = 1e-6;

const file = JSON.parse(readFileSync(TEXTS_PATH, "utf8")) as TextsFile;
const pl: Readonly<Record<string, unknown>> = MESSAGES.pl;
/** The dictionary the app's functions read; English is only the carrier of the measured texts. */
const carrier = MESSAGES.en as Record<string, unknown>;

const polish = (key: string): string => {
  const text = pl[key];
  if (typeof text !== "string") throw new Error(`No plain Polish text under ${key}`);
  return text;
};
const title = (card: string): string => polish(`card.${card}.title`);

const chosenOf = (key: string): Variant => {
  const variants = file.texts[key];
  const wanted = file.chosen?.[key];
  const found = wanted === undefined ? variants[0] : variants.find((variant) => variant.id === wanted);
  if (found === undefined) throw new Error(`No variant ${wanted ?? ""} of ${key}`);
  return found;
};

/** Runs `work` with `text` under `key` in the dictionary of the app. */
function withText<T>(key: string, text: string, work: () => T): T {
  const before = carrier[key];
  carrier[key] = text;
  try {
    return work();
  } finally {
    carrier[key] = before;
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Completeness: every printed and spoken text and every card title, no more and no less.

const problems: string[] = [];
const wantedKeys = Object.keys(pl).filter((key) => /^(sheet|speech)\./.test(key) || /^card\.[^.]+\.title$/.test(key));
for (const key of wantedKeys) {
  if ((file.texts[key] ?? []).length === 0) problems.push(`Brak tekstu: \`${key}\``);
}
for (const key of Object.keys(file.texts)) {
  if (!wantedKeys.includes(key)) problems.push(`Nieznany klucz: \`${key}\``);
}
if (problems.length > 0) throw new Error(problems.join("\n"));
const keysOf = (prefix: string): string[] => wantedKeys.filter((key) => key.startsWith(prefix));

for (const key of wantedKeys) carrier[key] = chosenOf(key).text;

// ---------------------------------------------------------------------------------------------------------------------
// The instructions. With every text replaced by its own key, `allInstructions` tells which key each card reads.

const realTexts = Object.fromEntries(wantedKeys.map((key) => [key, carrier[key]]));
for (const key of wantedKeys) carrier[key] = key;
const instructionKeys = allInstructions("en").map(({ text }) => text);
Object.assign(carrier, realTexts);

const PICTURES = [
  { name: "własny obrazek", contentLeft: 0, contentRight: 0 },
  ...CHARACTER_CHOICES.filter((row) => row.src !== null).map((row) => ({
    name: polish(row.labelKey),
    contentLeft: row.contentLeft,
    contentRight: row.contentRight,
  })),
];
type Picture = (typeof PICTURES)[number];

const bandOf = (text: string, picture: Picture): SpeechBandLayout =>
  layoutSpeechBand({
    pageWidth: PAGE_WIDTH,
    inset: INSET,
    top: INSET,
    text,
    contentLeft: picture.contentLeft,
    contentRight: picture.contentRight,
  });

const rows: Row[] = [];
const add = (
  key: string,
  variant: Variant,
  found: Omit<Row, "key" | "variant" | "chosen" | "phase2">,
  phase2 = false,
) => rows.push({ key, variant: variant.id, chosen: variant === chosenOf(key), phase2, ...found });
const reserveOf = (row: Pick<Row, "limit" | "width">): number => row.limit - row.width;

/** Cards whose instruction without a character stands on two lines (src/lib/plain-instruction-cards.test.ts). */
const isTwoLines = (card: string, variant: string | null): boolean =>
  card === "sudoku" || card === "dyktando" || (card === "kodowanie" && variant?.endsWith("zapisz") === true);

/** Where a rule is broken: of the chosen text it fails the run, of another variant it only stands in the report. */
const broken: { key: string; variant: Variant; what: string }[] = [];
const breaks = (key: string, variant: Variant, what: string) => {
  if (!broken.some((entry) => entry.key === key && entry.variant === variant && entry.what === what)) {
    broken.push({ key, variant, what });
  }
};

function measureBubble(key: string, variant: Variant): void {
  const found = PICTURES.flatMap((picture) => {
    const { lines, maxWidth } = bandOf(variant.text, picture).text;
    if (lines.length > 2) breaks(key, variant, `${lines.length} linie w dymku`);
    return lines.map((line) => ({
      place: `dymek, ${picture.name}, ${lines.length === 1 ? "1 linia" : "2 linie"}`,
      line: line.text,
      size: line.size,
      width: estimatedTextWidth(line.text, line.size),
      limit: maxWidth,
    }));
  });
  const smallest = found.reduce((a, b) => (b.size < a.size ? b : a));
  if (smallest.size < SMALLEST_BUBBLE_LINE) breaks(key, variant, `czcionka ${mm(smallest.size)} mm w dymku`);
  // A shrunk line always keeps 3 mm, so the smallest font counts first and the room second.
  add(
    key,
    variant,
    found.reduce((a, b) => (b.size < a.size || (b.size === a.size && reserveOf(b) < reserveOf(a)) ? b : a)),
  );
}

function measurePlain(key: string, variant: Variant, plain: PlainInstructionInput, twoLines: boolean): void {
  let lines: string[];
  try {
    lines = layoutPlainInstruction(plain).lines;
  } catch {
    // The app refuses a line that is too wide; the report still says by how much.
    lines = instructionLines(variant.text);
    breaks(key, variant, TOO_WIDE_PLAIN);
  }
  if (lines.length !== (twoLines ? 2 : 1)) {
    breaks(key, variant, `bez postaci ${lines.length} linie zamiast ${twoLines ? 2 : 1}`);
  }
  const line = lines.reduce((a, b) => (b.length > a.length ? b : a));
  add(key, variant, {
    place: `bez postaci, ${lines.length === 1 ? "1 linia" : "2 linie"}`,
    line,
    size: plain.size,
    width: plainTextWidth(line, plain.size),
    limit: plain.pageWidth - 2 * plain.inset,
  });
}

const cardsOf = new Map<string, string[]>();
const uniqueInstructions = [...new Set(instructionKeys)];
for (const key of uniqueInstructions) {
  for (const variant of file.texts[key]) {
    measureBubble(key, variant);
    const read = withText(key, variant.text, () => allInstructions("en")).filter((_, i) => instructionKeys[i] === key);
    cardsOf.set(key, [...new Set(read.map(({ card }) => title(card)))]);
    const [first] = read;
    measurePlain(key, variant, first.plain, isTwoLines(first.card, first.variant));
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// The captions in the drawings.

const START = "sheet.label.start";
const FINISH = "sheet.label.finish";

/** The widest text centred on x that stays inside the page margins. */
const centredRoom = (x: number): number => 2 * Math.min(x - INSET, PAGE_WIDTH - INSET - x);
const tightest = <T extends Pick<Row, "limit" | "width">>(list: readonly T[]): T =>
  list.reduce((a, b) => (reserveOf(b) < reserveOf(a) ? b : a));

function mazeCaption(text: string, which: "start" | "meta") {
  return tightest(
    MAZE_LEVELS.flatMap((level) =>
      level.exitColumns.map((exitColumn) => {
        const sheet = layoutSheet({
          pageWidth: PAGE_WIDTH,
          pageHeight: PAGE_HEIGHT,
          inset: INSET,
          columns: level.columns,
          rows: level.rows,
          entranceColumn: level.entrance.col,
          exitColumn,
          markSize: MAZE_MARK_SIZE,
          characterSelected: false,
          levelShowsCharacter: level.showCharacter,
          labelHeight: MAZE_LABEL_SIZE,
          startText: text,
          finishText: text,
        });
        const anchor = sheet[which];
        if (anchor === null) throw new Error("The maze without a character has both captions");
        const centred = anchor.textAnchor === "middle";
        return {
          place: `Labirynt, Poziom ${level.name}, ${centred ? "na środku kolumny" : "równo ze ścianą"}`,
          line: text,
          size: MAZE_LABEL_SIZE,
          width: estimatedTextWidth(text, MAZE_LABEL_SIZE),
          limit: centred ? centredRoom(anchor.x) : PAGE_WIDTH - 2 * INSET,
        };
      }),
    ),
  );
}

function numberMazeCaption(text: string, end: "start" | "goal") {
  return tightest(
    NUMBER_MAZE_LEVELS.map((level) => {
      const values = Array.from({ length: level.cols * level.rows }, () => 1);
      const layout = layoutNumberMazeSheet({ levelId: level.id, values, path: [] }, SPEECH_BAND.characterSize);
      const label = layout.labels.find((entry) => entry.end === end);
      if (label === undefined) throw new Error("The number maze has both captions");
      return {
        place: `Labirynt liczbowy, Poziom ${level.name}`,
        line: text,
        size: NUMBER_MAZE_SHEET.labelSize,
        width: estimatedTextWidth(text, NUMBER_MAZE_SHEET.labelSize),
        limit: centredRoom(label.x),
      };
    }),
  );
}

/** Room for a text of `size` inside the start circle, at the height of its capital letters (0.72 of the font). */
function circleRoom(cell: number, size: number): number {
  const radius = cell * CODING_SHEET.startCircleShare - START_CIRCLE_STROKE / 2;
  return 2 * Math.sqrt(radius ** 2 - (size * CODING_SHEET.baselineShift) ** 2);
}

/** The largest font, today's at most, in which `text` stays inside the circle: the rule planned for phase 2. */
function circleSize(cell: number, text: string): number {
  const today = cell * CODING_SHEET.startTextShare;
  const fits = (size: number) => estimatedTextWidth(text, size) <= circleRoom(cell, size);
  if (fits(today)) return today;
  let [low, high] = [0, today];
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (fits(middle)) low = middle;
    else high = middle;
  }
  return low;
}

for (const variant of file.texts[START]) {
  add(START, variant, mazeCaption(variant.text, "start"));
  add(START, variant, numberMazeCaption(variant.text, "start"));
  for (const level of CODING_LEVELS) {
    const size = level.cell * CODING_SHEET.startTextShare;
    const found = {
      place: `Kodowanie, Poziom ${level.name}, kółko bez postaci`,
      line: variant.text,
      size,
      width: estimatedTextWidth(variant.text, size),
      limit: circleRoom(level.cell, size),
    };
    const share = circleSize(level.cell, variant.text) / size;
    if (share < 0.9) breaks(START, variant, `w kółku Poziomu ${level.name} czcionka poniżej 90% dzisiejszej`);
    add(START, variant, found, found.width > found.limit);
  }
}
for (const variant of file.texts[FINISH]) {
  add(FINISH, variant, mazeCaption(variant.text, "meta"));
  add(FINISH, variant, numberMazeCaption(variant.text, "goal"));
}
for (const variant of file.texts["sheet.sudoku.use"]) {
  add("sheet.sudoku.use", variant, {
    place: "ramka pod planszą sudoku",
    line: variant.text,
    size: LABEL_SIZE,
    width: estimatedTextWidth(variant.text, LABEL_SIZE),
    limit: LABEL_WIDTH,
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// The words for the parts of the day, in every mode, with and without a character.

function clockCard(mode: ClockModeId, dials: number, hour: number, place: number): ClockCard {
  const others = CLOCK_HOURS_24.filter((candidate) => candidate !== hour);
  const times = Array.from({ length: dials }, (_, i) => ({ h: i === place ? hour : others[i], m: 0 }));
  return { level: "poziom2", mode, h24: true, times, order: times.map((_, i) => (i + 1) % dials) };
}

/** Room for the word under dial `place`: to the page margins, and on Połącz also to the other dials and the dots. */
function partOfDayRow(word: string, key: string, hour: number) {
  const found = CLOCK_MODES.flatMap((mode) =>
    [SPEECH_BAND.characterSize, CLOCK_SHEET.plainInstructionSize].flatMap((height) =>
      Array.from({ length: mode.dials }, (_, place) => {
        const layout = withText(key, word, () =>
          layoutClockSheet(clockCard(mode.id, mode.dials, hour, place), height, "en"),
        );
        const dial = layout.dials[place];
        const label = dial.partOfDay;
        if (label === null || label.text !== word) throw new Error(`The clock does not show "${word}"`);
        const half = CLOCK_SHEET.partOfDaySize * 0.4;
        const reach = layout.radius + CLOCK_SHEET.rimStroke / 2;
        // Things level with the word limit how wide it may be; those above or below it do not.
        const obstacles = [
          ...layout.dials.filter((other) => other !== dial).map(({ cx, cy }) => ({ x: cx, y: cy, r: reach })),
          ...layout.dials.flatMap(({ dot }) => (dot === null ? [] : [{ ...dot, r: CLOCK_SHEET.dotRadius }])),
        ].filter((other) => Math.abs(other.y - label.y) < other.r + half);
        const sides = obstacles.map((other) => 2 * (Math.abs(other.x - label.x) - other.r));
        return {
          place: `Zegar ${polish(mode.labelKey)}, ${height === SPEECH_BAND.characterSize ? "z postacią" : "bez postaci"}`,
          line: word,
          size: CLOCK_SHEET.partOfDaySize,
          width: estimatedTextWidth(word, CLOCK_SHEET.partOfDaySize),
          limit: Math.min(centredRoom(label.x), ...sides),
        };
      }),
    ),
  );
  return tightest(found);
}

const HOURS = new Map(CLOCK_HOURS_24.map((hour) => [partOfDayKey(partOfDay(hour)) as string, hour]));
for (const [key, hour] of HOURS) {
  for (const variant of file.texts[key]) add(key, variant, partOfDayRow(variant.text, key, hour));
}
const smallHours: Variant = { id: "a", text: file.smallHours.text, meaning: file.smallHours.meaning };
const smallHoursRow = partOfDayRow(smallHours.text, partOfDayKey("night"), 2);
const smallHoursKey = file.smallHours.key;
if (smallHoursKey in pl) throw new Error(`${smallHoursKey} is in the dictionary now: move it to "texts"`);

/** The word of an hour as phase 2 will pick it: past midnight has its own. */
const wordAt = (hour: number): string => (hour < 5 ? smallHours.text : chosenOf(partOfDayKey(partOfDay(hour))).text);
for (const hour of CLOCK_HOURS_24.filter((h) => CLOCK_HOURS_24.includes(h + 12))) {
  if (wordAt(hour) === wordAt(hour + 12)) problems.push(`To samo słowo przy ${hour}:00 i ${hour + 12}:00`);
}

// ---------------------------------------------------------------------------------------------------------------------
// The rules of a sentence that a width does not show.

for (const key of [...uniqueInstructions, ...keysOf("speech.")]) {
  for (const variant of file.texts[key]) {
    const sentences = instructionLines(variant.text);
    if (sentences.length > 2) breaks(key, variant, "więcej niż dwa zdania");
    for (const sentence of sentences) {
      if (sentence.endsWith("?") !== sentence.startsWith("¿") || sentence.lastIndexOf("¿") > 0) {
        breaks(key, variant, "„¿” nie otwiera zdania");
      }
    }
  }
}
for (const key of keysOf("speech.")) {
  const paper = key.replace("speech.", "sheet.");
  for (const variant of file.texts[key]) {
    if (!/[.?]$/.test(variant.text)) breaks(key, variant, "nie kończy się kropką ani pytajnikiem");
    if (/[<>=…→\d]/.test(variant.text)) breaks(key, variant, "ma cyfrę albo znak, którego głos nie przeczyta");
    if (chosenOf(paper).text === variant.text) breaks(key, variant, "takie samo jak zdanie z kartki");
  }
}
const longestWord = (text: string): number => Math.max(...text.split(/\s+/).map((word) => word.length));
for (const key of keysOf("card.")) {
  for (const variant of file.texts[key]) {
    if (variant.text.startsWith("¿")) breaks(key, variant, "zaczyna się od „¿”");
    if (longestWord(variant.text) > TITLE_WORD_LETTERS) breaks(key, variant, "za długie słowo na telefon 360 px");
  }
}
const titles = keysOf("card.").map((key) => chosenOf(key).text);
if (new Set(titles).size !== titles.length) problems.push("Dwie karty mają ten sam tytuł");

const measured = new Set(rows.map((row) => row.key));
for (const key of keysOf("sheet.")) if (!measured.has(key)) problems.push(`Niezmierzony klucz: \`${key}\``);
for (const row of rows.filter((entry) => entry.chosen && !entry.phase2 && reserveOf(entry) < -EPSILON)) {
  problems.push(`Za szeroki: \`${row.key}\`, ${row.place}`);
}
if (reserveOf(smallHoursRow) < -EPSILON) problems.push(`Za szeroki: \`${smallHoursKey}\``);
for (const { key, variant, what } of broken) if (variant === chosenOf(key)) problems.push(`\`${key}\`: ${what}`);

// ---------------------------------------------------------------------------------------------------------------------
// report.md

function mm(value: number): string {
  const text = Math.abs(value).toFixed(1).replace(".", ",");
  return value <= -0.05 ? `−${text}` : text;
}
const cell = (text: string): string => text.replaceAll("|", "\\|").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const table = (head: string[], body: string[][]): string =>
  [head, head.map(() => "---"), ...body].map((line) => `| ${line.join(" | ")} |`).join("\n");
const state = (row: Row): string => {
  if (row.phase2) return "**za szeroki, naprawia faza 2**";
  if (reserveOf(row) < -EPSILON) return "**za szeroki**";
  return reserveOf(row) < TIGHT - EPSILON ? "zapas poniżej 3 mm" : "mieści się";
};
const mark = (key: string, variant: Variant): string => (variant === chosenOf(key) ? `**${variant.id}**` : variant.id);
const brokenText = (key: string, variant: Variant): string =>
  broken
    .filter((entry) => entry.key === key && entry.variant === variant)
    .map(({ what }) => what)
    .join("; ") || "w porządku";

const rowLine = (row: Row): string[] => [
  `\`${row.key}\``,
  row.chosen ? `**${row.variant}**` : row.variant,
  cell(row.line),
  String(row.line.length),
  row.place,
  mm(row.size),
  mm(row.width),
  mm(row.limit),
  mm(reserveOf(row)),
  state(row),
];
const HEAD = [
  "Klucz",
  "Wariant",
  "Najszersza linia",
  "Znaki",
  "Miejsce",
  "Czcionka",
  "Szerokość",
  "Limit",
  "Zapas",
  "Stan",
];
const circleHead = ["Słowo", ...CODING_LEVELS.map((level) => `Poziom ${level.name}`)];
const circleBody = file.texts[START].map((variant) => [
  variant.text,
  ...CODING_LEVELS.map((level) => {
    const today = level.cell * CODING_SHEET.startTextShare;
    const size = circleSize(level.cell, variant.text);
    return `${mm(size)} mm (${Math.floor((size / today) * 100)}% z ${mm(today)})`;
  }),
]);

const variantCount = Object.values(file.texts).reduce((sum, list) => sum + list.length, 0);
const report = `# Dopasowanie hiszpańskich tekstów (S-74, faza 1)

Plik tworzy \`measure.mts\` z \`texts.json\`. Nie poprawiaj go ręcznie. Podgląd: [index.html](index.html).

Kluczy: ${keysOf("sheet.").length} \`sheet.*\`, ${keysOf("speech.").length} \`speech.*\`, ${keysOf("card.").length} tytułów kart i jedno słowo z fazy 2. Wariantów: ${variantCount + 1}. Wytłuszczony wariant to wybrany albo, przed wyborem, proponowany.

Szerokości w milimetrach są szacunkiem z liczby znaków, tym samym, którego używa układ kart. Dymek sprawdzony z ${PICTURES.length - 1} postaciami i własnym obrazkiem; w tabeli jest najgorszy z nich. Linia dymka, która się nie mieści w 6,2 mm, dostaje mniejszą czcionkę z 3 mm zapasu, a najmniejsza dozwolona to 5,5 mm.

**Wynik: ${problems.length === 0 ? "każdy proponowany tekst przechodzi, z wyjątkiem kółka startu, które czeka na fazę 2" : `problemów: ${problems.length}`}.**
${problems.map((problem) => `\n- ${problem}`).join("")}

## Teksty drukowane

${table(HEAD, [
  ...keysOf("sheet.").flatMap((key) => rows.filter((row) => row.key === key).map(rowLine)),
  rowLine({ ...smallHoursRow, key: smallHoursKey, variant: "a", chosen: true, phase2: false }),
])}

\`${smallHoursKey}\` powstanie w fazie 2. Tu słowo stoi w miejscu \`sheet.zegar.partOfDay.night\`.

## Kółko startu po fazie 2

Dziś czcionka to stałe 0,22 pola. Tabela pokazuje największą, przy której słowo mieści się w kółku. Reguła i zmiana kodu należą do fazy 2.

${table(circleHead, circleBody)}

## Zasady zdań drukowanych

Najwyżej dwa zdania, „¿” na początku zdania, liczba linii bez postaci taka, jakiej wymaga test.

${table(
  ["Klucz", "Wariant", "Tekst", "Znaki", "Zasady"],
  uniqueInstructions.flatMap((key) =>
    file.texts[key].map((variant) => [
      `\`${key}\``,
      mark(key, variant),
      cell(variant.text),
      String(variant.text.length),
      brokenText(key, variant),
    ]),
  ),
)}

## Zdania głośnika

Bez limitu szerokości, bo ich nie widać. Bez cyfr i znaków \`< > = … →\`, z kropką albo pytajnikiem na końcu, inne niż zdanie z kartki.

${table(
  ["Klucz", "Wariant", "Tekst", "Znaki", "Zasady"],
  keysOf("speech.").flatMap((key) =>
    file.texts[key].map((variant) => [
      `\`${key}\``,
      mark(key, variant),
      variant.text,
      String(variant.text.length),
      brokenText(key, variant),
    ]),
  ),
)}

## Tytuły kart

Limit: ${TITLE_WORD_LETTERS} liter w jednym słowie. To szacunek dla kolumny katalogu na telefonie 360 px; dłuższy tytuł łamie się między słowami.

${table(
  ["Karta", "Wariant", "Tytuł", "Znaki", "Najdłuższe słowo", "Zasady"],
  keysOf("card.").flatMap((key) =>
    file.texts[key].map((variant) => [
      polish(key),
      mark(key, variant),
      variant.text,
      String(variant.text.length),
      String(longestWord(variant.text)),
      brokenText(key, variant),
    ]),
  ),
)}
`;

// ---------------------------------------------------------------------------------------------------------------------
// index.html: the user's choices first, every other text after them. One file, no script but the width check.

const xml = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const n = (value: number): string => String(Math.round(value * 1000) / 1000);
const crab = CHARACTER_CHOICES.find((row) => row.id === "krab");
if (crab?.src === undefined || crab.src === null) throw new Error("No crab in the catalog");
const crabData = `data:image/webp;base64,${readFileSync(resolve(PUBLIC, `.${crab.src}`)).toString("base64")}`;
const CRAB: Picture = { name: polish(crab.labelKey), contentLeft: crab.contentLeft, contentRight: crab.contentRight };

const svg = (y: number, height: number, label: string, body: string): string =>
  `<svg viewBox="0 ${n(y)} ${PAGE_WIDTH} ${n(height)}" role="img" aria-label="${xml(label)}"><rect y="${n(y)}" width="${PAGE_WIDTH}" height="${n(height)}" fill="#fff"/><path d="M${INSET} ${n(y)}v${n(height)}M${PAGE_WIDTH - INSET} ${n(y)}v${n(height)}" stroke="#bbb" stroke-width=".3" stroke-dasharray="1.5 1.5"/>${body}</svg>`;
const svgText = (x: number, y: number, size: number, text: string, limit: number, anchor = "middle"): string =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" text-anchor="${anchor}" data-limit="${n(limit)}">${xml(text)}</text>`;

function bubbleSvg(text: string, picture: Picture): string {
  const { character, bubble, tail, text: words } = bandOf(text, picture);
  const drawing =
    picture === CRAB
      ? `<use href="#krab" x="${n(character.x)}" y="${n(character.y)}"/>`
      : `<rect x="${n(character.x)}" y="${n(character.y)}" width="${character.width}" height="${character.height}" fill="#e5e5e5"/><text x="${n(character.x + 13)}" y="${n(character.y + 14)}" font-size="3.4" text-anchor="middle">własny obrazek</text>`;
  const stroke = `fill="#fff" stroke="#111" stroke-width="${SPEECH_BAND.bubbleStroke}"`;
  return svg(
    INSET - 2,
    30,
    text,
    `${drawing}<rect x="${n(bubble.x)}" y="${n(bubble.y)}" width="${n(bubble.width)}" height="${n(bubble.height)}" rx="${bubble.radius}" ${stroke}/><path d="M${n(tail.baseX)} ${n(tail.baseTopY)}L${n(tail.tipX)} ${n(tail.tipY)}L${n(tail.baseX)} ${n(tail.baseBottomY)}" ${stroke}/><path d="M${n(tail.baseX + 0.6)} ${n(tail.baseTopY + 0.6)}V${n(tail.baseBottomY - 0.6)}" stroke="#fff" stroke-width="1.5"/>${words.lines.map((line) => svgText(words.x, line.y + line.size * SPEECH_BAND.baselineShift, line.size, line.text, words.maxWidth)).join("")}`,
  );
}

function plainSvg(key: string, variant: Variant): string {
  const at = instructionKeys.indexOf(key);
  const { plain } = withText(key, variant.text, () => allInstructions("en"))[at];
  if (broken.some((entry) => entry.key === key && entry.variant === variant && entry.what === TOO_WIDE_PLAIN)) {
    return `<p>Bez postaci: ${TOO_WIDE_PLAIN}.</p>`;
  }
  const layout = layoutPlainInstruction(plain);
  return svg(
    INSET - 2,
    layout.height + 5,
    variant.text,
    layout.lines
      .map((line, i) => svgText(PAGE_WIDTH / 2, INSET + layout.baselines[i], plain.size, line, PAGE_WIDTH - 2 * INSET))
      .join(""),
  );
}

function circlesSvg(variant: Variant, sizeOf: (cellSide: number) => number): string {
  const drawn = CODING_LEVELS.map((level, i) => {
    const x = 32 + i * 48;
    const size = sizeOf(level.cell);
    return `<rect x="${n(x - level.cell / 2)}" y="${n(20 - level.cell / 2)}" width="${level.cell}" height="${level.cell}" fill="none" stroke="#999" stroke-width=".5"/><circle cx="${x}" cy="20" r="${n(level.cell * CODING_SHEET.startCircleShare)}" fill="#fff" stroke="#111" stroke-width="1"/><g font-weight="700">${svgText(x, 20 + size * CODING_SHEET.baselineShift, size, variant.text, circleRoom(level.cell, size))}</g><text x="${x}" y="43" font-size="4" text-anchor="middle">Poziom ${level.name}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${PAGE_WIDTH} 46" role="img" aria-label="${xml(variant.text)} w kółku"><rect width="${PAGE_WIDTH}" height="46" fill="#fff"/>${drawn}</svg>`;
}

const PICK = `<b class="pick">${file.chosen === undefined ? "propozycja" : "wybrany"}</b>`;
const proposal = (key: string, variant: Variant): string => (variant === chosenOf(key) ? ` ${PICK}` : "");
const caption = (key: string, variant: Variant): string =>
  `<p><b>${variant.id})</b> <span lang="${file.language}">${xml(variant.text)}</span>${proposal(key, variant)}<br><i>${xml(variant.meaning)}</i></p>`;

const instructionFigures = (key: string): string =>
  file.texts[key]
    .map(
      (variant) =>
        `<figure>${caption(key, variant)}${bubbleSvg(variant.text, CRAB)}${bubbleSvg(variant.text, PICTURES[0])}${plainSvg(key, variant)}</figure>`,
    )
    .join("");
const instructionSection = (key: string): string =>
  `<section><h3>${xml((cardsOf.get(key) ?? []).join(", "))}</h3><p class="pl">Po polsku na karcie: „${xml(polish(key))}”</p>${instructionFigures(key)}</section>`;

const hasChoice = (key: string): boolean => file.texts[key].length > 1;
const wordRow = (key: string, text: string, meaning: string, hours: string): string =>
  `<tr><td>${hours}</td><td lang="${file.language}">${xml(text)}</td><td>${xml(meaning)}</td><td><code>${key}</code></td></tr>`;
const hoursOf = (key: string): string =>
  CLOCK_HOURS_24.filter((hour) => hour >= 5 && partOfDayKey(partOfDay(hour)) === key).join(", ");
const partKeys = keysOf("sheet.zegar.partOfDay.");

const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hiszpańskie teksty na kartkach</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;max-width:860px;margin:0 auto;padding:24px 16px;color:#111;background:#f4f4f2}
section{background:#fff;border:1px solid #ddd;border-radius:8px;padding:12px 16px;margin:16px 0}
h2{margin-top:40px}h3{margin:4px 0}figure{margin:12px 0 24px}figure p{margin:4px 0}
svg{display:block;width:100%;height:auto;border:1px solid #ddd;margin:4px 0;font-family:ui-sans-serif,system-ui,sans-serif}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}
.scroll{overflow-x:auto}.pick{background:#111;color:#fff;border-radius:4px;padding:1px 6px;font-size:13px}.pl,i{color:#555}
.over{fill:#b91c1c}#widths{font-weight:600}
</style>
</head>
<body>
<svg style="display:none"><defs><image id="krab" width="26" height="26" href="${crabData}"/></defs></svg>
<h1>Hiszpańskie teksty na kartkach</h1>
<p>Szkic. Nie sprawdziła go jeszcze osoba z Hiszpanii. Pod każdym zdaniem jest dosłowne tłumaczenie na polski.</p>
<p>Każde polecenie widać trzy razy: z postacią, z własnym obrazkiem (najmniej miejsca) i bez postaci. Szare kreski to margines kartki.</p>
<p id="widths"></p>

<h2>${file.chosen === undefined ? "Do wyboru" : "Warianty i wybór"}</h2>
<h3>1. Zwrot</h3>
<section>
<p><b>a)</b> <span lang="es">Completa las casillas vacías.</span> ${PICK}<br><i>„Uzupełnij puste pola” na „ty” (tú)</i></p>
<p><b>b)</b> <span lang="es">Complete las casillas vacías.</span><br><i>„Proszę uzupełnić puste pola” na „pan / pani” (usted)</i></p>
<p>Wszystkie teksty niżej są na „ty”.</p>
</section>
<h3>2. Nazwy kart</h3>
<section class="scroll"><table><tr><th>Po polsku</th><th>Po hiszpańsku</th></tr>
${keysOf("card.")
  .sort((a, b) => Number(hasChoice(b)) - Number(hasChoice(a)))
  .map((key) => `<tr><td>${xml(polish(key))}</td><td>${file.texts[key].map((v) => caption(key, v)).join("")}</td></tr>`)
  .join("\n")}
</table></section>
<h3>3. Słowo na start</h3>
<section>
${file.texts[START].map((variant) => `<figure>${caption(START, variant)}<p>Dzisiejsza czcionka:</p>${circlesSvg(variant, (side) => side * CODING_SHEET.startTextShare)}<p>Czcionka dopasowana w fazie 2:</p>${circlesSvg(variant, (side) => circleSize(side, variant.text))}</figure>`).join("")}
</section>
<h3>4. Najciaśniejsze polecenia</h3>
${uniqueInstructions.filter(hasChoice).map(instructionSection).join("\n")}

<h2>Pozostałe teksty</h2>
<h3>Pory dnia pod zegarem</h3>
<section class="scroll"><table><tr><th>Godziny</th><th>Słowo</th><th>Znaczenie</th><th>Klucz</th></tr>
${partKeys.map((key) => wordRow(key, chosenOf(key).text, chosenOf(key).meaning, hoursOf(key))).join("\n")}
${wordRow(smallHoursKey, smallHours.text, `${smallHours.meaning}; piąte słowo, zależy od fazy 2`, "1, 2, 3")}
</table></section>
<h3>Napisy na kartce</h3>
<section class="scroll"><table><tr><th>Po polsku</th><th>Po hiszpańsku</th></tr>
${[FINISH, "sheet.sudoku.use"].map((key) => `<tr><td>${xml(polish(key))}</td><td>${caption(key, chosenOf(key))}</td></tr>`).join("\n")}
</table></section>
<h3>Zdania głośnika (tylko czytane)</h3>
<section class="scroll"><table><tr><th>Karta</th><th>Zdanie</th></tr>
${keysOf("speech.")
  .map(
    (key) =>
      `<tr><td>${xml(title(key.split(".")[1]))}</td><td>${file.texts[key].map((v) => caption(key, v)).join("")}</td></tr>`,
  )
  .join("\n")}
</table></section>
<h3>Polecenia bez wariantów</h3>
${uniqueInstructions
  .filter((key) => !hasChoice(key))
  .map(instructionSection)
  .join("\n")}
<script>
// The estimate counts letters; this measures the drawn text in the font of this device.
const texts = [...document.querySelectorAll("text[data-limit]")];
const over = texts.filter((node) => node.getComputedTextLength() > Number(node.dataset.limit));
for (const node of over) node.classList.add("over");
document.getElementById("widths").textContent = over.length === 0
  ? "W czcionce tego urządzenia mieści się wszystkie " + texts.length + " narysowanych linii."
  : "W czcionce tego urządzenia nie mieści się " + over.length + " z " + texts.length + " narysowanych linii (na czerwono).";
</script>
</body>
</html>
`;

const reportPath = resolve(OUT, "report.md");
const style = await resolveConfig(resolve(HERE, "report.md"));
writeFileSync(reportPath, await format(report, { ...style, plugins: [], filepath: reportPath }));
writeFileSync(resolve(OUT, "index.html"), html);
console.log(
  `Keys: ${keysOf("sheet.").length} sheet, ${keysOf("speech.").length} speech, ${keysOf("card.").length} titles. Problems: ${problems.length}`,
);
for (const problem of problems) console.log(`- ${problem}`);
if (problems.length > 0) process.exitCode = 1;
