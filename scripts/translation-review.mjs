// Builds the sheet on which a translation is reviewed: every text of the dictionaries of one language next to the Polish
// one, with where it shows (screen, print, speaker) and the page to look for it on. For a language other than English
// the English text stands between them, because the reviewer may not know Polish.
// Run: node --experimental-strip-types scripts/translation-review.mjs [--language=en] [--out=path/to/sheet.md]
//   [--rows=path/to/rows.json]
// --rows also writes the same rows as data, for a spreadsheet the reviewer can fill in.
// Without --out the sheet goes to the change folder of the language (REVIEWS), if it is still in context/changes.
// Corrections go into src/i18n/messages/<language>/*.ts and the sheet is built again; do not edit the output by hand.
import { existsSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { format, resolveConfig } from "prettier";
import { MESSAGES } from "../src/i18n/dictionaries.ts";
import { DEFAULT_LANGUAGE, LANGUAGES } from "../src/i18n/languages.ts";
import { PL_PAGE_MODULES } from "../src/i18n/messages/pl-pages.ts";
import { PL_MODULES } from "../src/i18n/messages/pl.ts";
import { PAGE_MESSAGES, pageText } from "../src/i18n/page-text.ts";
import { localizedPath } from "../src/i18n/paths.ts";
import { t } from "../src/i18n/t.ts";
import { CARD_KINDS } from "../src/lib/cards.ts";
import { partOfDayKey } from "../src/lib/clock/card.ts";
import { CLOCK_HOURS_24, clockModeById } from "../src/lib/clock/levels.ts";
import { codingModeById } from "../src/lib/coding/levels.ts";
import { MATH_CROSSWORD_SHEET } from "../src/lib/math-crossword/sheet.ts";
import { SEQUENCE_SHEET } from "../src/lib/sequence/sheet.ts";
import { SHADOWS_SHEET } from "../src/lib/shadows/sheet.ts";
import { layoutPlainInstruction } from "../src/lib/sheet/plain-instruction.ts";
import { layoutSpeechBand } from "../src/lib/sheet/speech.ts";
import { SUDOKU_SHEET } from "../src/lib/sudoku/sheet.ts";

// The change that translates a language: its folder in context/changes and what the title of the sheet names.
const REVIEWS = {
  en: { change: "english-version", issue: "S-72, GitHub 700" },
  de: { change: "german-version", issue: "S-73, GitHub 701" },
  es: { change: "spanish-version", issue: "S-74, GitHub 702" },
};

const { values: options } = parseArgs({
  options: { language: { type: "string", default: "en" }, out: { type: "string" }, rows: { type: "string" } },
});
const LANGUAGE = options.language;
const ENTRY = LANGUAGES.find((entry) => entry.id === LANGUAGE);
if (ENTRY === undefined || LANGUAGE === DEFAULT_LANGUAGE) {
  const known = LANGUAGES.map((entry) => entry.id).filter((id) => id !== DEFAULT_LANGUAGE);
  throw new Error(`--language=${LANGUAGE} is not a translation; use one of: ${known.join(", ")}`);
}
const REVIEW = REVIEWS[LANGUAGE];

function outputPath() {
  if (options.out !== undefined) return resolve(options.out);
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "../context/changes");
  const folder = REVIEW && resolve(root, REVIEW.change);
  if (!folder || !existsSync(folder)) {
    throw new Error(`No change folder for "${LANGUAGE}" in context/changes; give the output with --out=path`);
  }
  return resolve(folder, "translation-review.md");
}
const OUTPUT = outputPath();

/** The Polish name of a language, "angielski". */
const polishName = (id) => new Intl.DisplayNames("pl", { type: "language" }).of(id) ?? id;
const NAME = polishName(LANGUAGE);
const capitalized = (word) => word.charAt(0).toUpperCase() + word.slice(1);

// The languages of the columns: the source, English for a reviewer without Polish, the reviewed one.
const COLUMNS = [...new Set([DEFAULT_LANGUAGE, "en", LANGUAGE])];

const pl = MESSAGES[DEFAULT_LANGUAGE];
const plPages = PAGE_MESSAGES[DEFAULT_LANGUAGE];

// Printed instructions that the speaker of a game view reads as well. Every other game reads a `speech.…` sentence.
const READ_FROM_SHEET = new Set([
  SUDOKU_SHEET.instructionKey,
  SEQUENCE_SHEET.instructionKey,
  SHADOWS_SHEET.instructionKey,
  MATH_CROSSWORD_SHEET.instructionKey,
  clockModeById("odczytaj").instructionKey,
  clockModeById("polacz").instructionKey,
  codingModeById("zapisz").instructionKey,
  codingModeById("zapisz").instructionGroupedKey,
]);

// Printed captions that the game boards draw on the screen too.
const ON_SCREEN_CAPTIONS = new Set(["sheet.label.start", "sheet.label.finish", ...CLOCK_HOURS_24.map(partOfDayKey)]);

// Polish text that stays in `src` outside `messages/pl`, after a search for Polish letters and words (phase 7 §2).
// None of it reaches a parent.
const EXCEPTIONS = [
  ["`src/lib/money/currencies.ts`", "„zł”: znak waluty, ten sam w obu językach (przycisk paska na obu stronach)."],
  [
    `\`src/i18n/messages/${LANGUAGE}/levels.ts\`, \`${LANGUAGE}/pages.ts\``,
    `„złoty”, „zł”: nazwa waluty w ${NAME}m tekście.`,
  ],
  ["`src/lib/clock/engine.ts`", "Nazwy przypadków `knownBad` (dane testu żywotności) z nazwą trybu („Połącz”)."],
  ["`src/lib/clock/play.ts`", "Komunikat błędu programisty z id trybu („Połącz”)."],
  [
    "`src/lib/odd-one-out/icons.ts`, `pictures.ts`",
    `Wewnętrzne nazwy ikon i kategorii rysunków; widok nazywa obrazek numerem („${t(LANGUAGE, "play.pictureInRow", { row: 1, position: 1 })}”).`,
  ],
  ["`src/lib/pattern-lines/patterns.ts`", "Wewnętrzne nazwy wzorów szlaczków."],
  [
    "`src/lib/shadows/families.ts`, `shadows/pictures/*`",
    `Wewnętrzne nazwy rodzin, póz i części rysunków; widok nazywa je numerem („${t(LANGUAGE, "play.picture", { number: 1 })}”, „${t(LANGUAGE, "play.shadow", { number: 1 })}”).`,
  ],
  ["Komentarze w całym `src`", "Cytują polskie napisy i pojęcia domeny."],
];

// Cards whose texts are in the dictionary before the card is in the catalog, so they have no page yet.
const CARDS_IN_PREPARATION = new Set(["policz"]);

const CARD_BY_ID = new Map(CARD_KINDS.map((card) => [card.id, card]));

function cardPath(id) {
  const card = CARD_BY_ID.get(id);
  if (card === undefined) throw new Error(`No card ${id}`);
  return localizedPath(LANGUAGE, card.href);
}

const code = (path) => `\`${path}\``;
const CATALOG = code(localizedPath(LANGUAGE, "/"));
const HOW_IT_WORKS = code(localizedPath(LANGUAGE, "/how-it-works"));
/** A button or a bar label by its name in the reviewed language. */
const named = (key) => `„${t(LANGUAGE, key)}”`;
const paths = (...ids) =>
  ids
    .map((id) =>
      CARDS_IN_PREPARATION.has(id) && !CARD_BY_ID.has(id) ? "karta w przygotowaniu, bez strony" : code(cardPath(id)),
    )
    .join(", ");

const BAR_PAGES = {
  "bar.currency": ["pieniadze", "sklepik"],
  "bar.shape": ["labirynt"],
  "bar.chooseShape": ["labirynt"],
  "bar.mode": ["zegar", "kodowanie"],
  "bar.chooseMode": ["zegar", "kodowanie"],
  "bar.h24": ["zegar"],
  "bar.lines": ["szlaczki"],
  "bar.size": ["sudoku"],
  "bar.chooseSize": ["sudoku"],
  "bar.symbols": ["sudoku"],
  "bar.shapes": ["sudoku"],
  "bar.digits": ["sudoku"],
  "bar.nonogramLevel": ["nonogram"],
  "bar.copyDrawingLevel": ["kopiuj"],
  "bar.category": ["symetria", "nonogram", "dyktando", "kopiuj"],
  "bar.chooseCategory": ["symetria", "nonogram", "dyktando", "kopiuj"],
};

/** The page (or place) a parent finds the text of `key` on. */
function pageOf(key) {
  const [prefix, second] = key.split(".");
  switch (prefix) {
    case "footer":
    case "nav":
    case "language":
      return "każda strona (stopka, nawigacja, przełącznik)";
    case "catalog":
    case "skill":
      return CATALOG;
    case "card":
      if (key.endsWith(".description")) return HOW_IT_WORKS;
      return `${CATALOG}, ${paths(second)}`;
    case "page":
      if (second === "home") return CATALOG;
      if (second === "cardDescription") return "opis stron kart w wynikach wyszukiwarki";
      return second === "cardTitle" ? "tytuł karty przeglądarki na stronach kart" : paths(second);
    case "howItWorks":
      return HOW_IT_WORKS;
    case "sheet":
      return second === "label" ? paths("labirynt", "liczby", "kodowanie") : paths(second);
    case "speech":
      return `${paths(second)} → ${named("play.open")}`;
    case "play":
    case "shape":
      return `widok gry (${named("play.open")}) na kartach na ekranie`;
    case "levels":
      return `${paths(second)}, ${HOW_IT_WORKS}`;
    case "mazeShape":
      return paths("labirynt");
    case "answer":
    case "mode":
      return paths(second);
    case "money":
    case "currency":
      return `${paths("pieniadze", "sklepik")}, ${HOW_IT_WORKS}`;
    case "level":
    case "age":
      return `pasek ${named("bar.level")} na stronach kart`;
    case "category":
      return `pasek ${named("bar.category")}: ${paths("symetria", "nonogram", "dyktando", "kopiuj")}`;
    case "character":
      return "lista postaci na pasku i w profilu";
    case "profile":
    case "summary":
    case "ownImage":
      return "róg profilu (katalog i strony kart)";
    case "bar":
      return key in BAR_PAGES ? paths(...BAR_PAGES[key]) : "pasek na stronach kart";
    case "cardPage":
    case "reprint":
    case "dialog":
    case "remember":
    case "failure":
      return "strony kart";
    default:
      throw new Error(`No page for the key ${key}`);
  }
}

/** Screen, print, speaker: by the prefix of the key (src/i18n/messages/pl.ts). */
function shownIn(key) {
  if (key.startsWith("speech.")) return "głośnik";
  if (!key.startsWith("sheet.")) return "ekran";
  const places = ["druk"];
  if (ON_SCREEN_CAPTIONS.has(key)) places.push("ekran");
  if (READ_FROM_SHEET.has(key)) places.push("głośnik");
  return places.join(", ");
}

/** The smallest font of a printed instruction in mm (src/lib/sheet/plain-instruction.ts, speech.test.ts). */
const MIN_SIZE = 5.5;
const PAGE = { pageWidth: 210, inset: 10 };

/** Whether `text` is printed whole: between the margins, and beside the widest drawing (an own picture). */
function isPrintable(text) {
  try {
    layoutPlainInstruction({ ...PAGE, text, size: MIN_SIZE });
  } catch {
    return false;
  }
  const band = layoutSpeechBand({ ...PAGE, top: PAGE.inset, text, contentLeft: 0, contentRight: 0 });
  return band.text.lines.length <= 2 && band.text.lines.every((line) => line.size >= MIN_SIZE);
}

/** The longest sentence, in letters, that still prints when `textOf` puts it into an instruction. */
function longestSentence(textOf) {
  let letters = 10;
  while (isPrintable(textOf("abcd ".repeat(40).slice(0, letters).replace(/ $/, "e")))) letters += 1;
  return letters - 1;
}
const ONE_SENTENCE = longestSentence((sentence) => `${sentence}.`) + 1;
const TWO_SENTENCES = longestSentence((sentence) => `Abc. ${sentence}.`) + 1;

// Printed captions have a place of their own on the card, so their limit is a number of letters.
const CAPTION_LIMITS = { "sheet.label.": 6, "sheet.sudoku.use": 5, "sheet.zegar.partOfDay.": 13 };

/** How long the printed text of `key` may be: letters of a caption, or of a sentence when it is alone and with another. */
function limitOf(key) {
  if (!key.startsWith("sheet.")) return null;
  const caption = Object.entries(CAPTION_LIMITS).find(([start]) => key.startsWith(start));
  return caption ? { caption: caption[1] } : { one: ONE_SENTENCE, two: TWO_SENTENCES };
}

function limitText(key) {
  const limit = limitOf(key);
  if (limit.caption !== undefined) return `do ${limit.caption} znaków`;
  return `1 zdanie do ${limit.one} znaków albo 2 zdania do ${limit.two}`;
}

function cell(message) {
  const text =
    typeof message === "string"
      ? message
      : Object.entries(message)
          .map(([form, value]) => `${form}: ${value}`)
          .join(" / ");
  return text.replaceAll("|", "\\|").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\n", " ");
}

/** The rows of `keys` with the text of every column; `messages` is the dictionary of each language. */
function table(keys, messages, limits = false) {
  const heads = COLUMNS.map((id) => capitalized(polishName(id)));
  return [
    "<!-- prettier-ignore-start -->",
    "",
    `| Klucz | ${heads.join(" | ")} | Gdzie widać | Strona |${limits ? " Limit |" : ""}`,
    `| --- | ${heads.map(() => "---").join(" | ")} | --- | --- |${limits ? " --- |" : ""}`,
    ...keys.map((key) => {
      const texts = COLUMNS.map((id) => cell(messages[id][key]));
      return `| \`${key}\` | ${texts.join(" | ")} | ${shownIn(key)} | ${pageOf(key)} |${limits ? ` ${limitText(key)} |` : ""}`;
    }),
    "",
    "<!-- prettier-ignore-end -->",
  ].join("\n");
}

const AREA_TITLES = {
  common: "Stopka i nawigacja",
  catalog: "Katalog",
  cardPage: "Strona karty i pasek",
  levels: "Poziomy, tryby, kategorie, waluty",
  characters: "Postacie",
  profile: "Profil",
  play: "Widok gry",
  pages: "Opisy kart i zdania pod nagłówkiem",
  howItWorks: `„${pageText(LANGUAGE, "howItWorks.heading")}”`,
};

const isPrinted = (key) => key.startsWith("sheet.");
const isSpoken = (key) => key.startsWith("speech.") || READ_FROM_SHEET.has(key);
const isScreen = (key) => !isPrinted(key) && !key.startsWith("speech.");

const appKeys = Object.keys(pl);
const pageKeys = Object.keys(plPages);

const spoken = appKeys.filter(isSpoken);
const printed = appKeys.filter(isPrinted);
const screen = appKeys.filter(isScreen);

// The printed texts have their own section.
const { sheet: _printed, ...APP_AREAS } = PL_MODULES;

const sections = [
  `## Zdania, które czyta głośnik (${spoken.length})\n\n${table(spoken, MESSAGES)}`,
  `## Teksty drukowane na kartce (${printed.length})\n\nZdania z „głośnik” w kolumnie „Gdzie widać” są też w tabeli wyżej. Limit liczy się dla najwęższego dymka i najszerszej czcionki.\n\n${table(printed, MESSAGES, true)}`,
  ...[
    [APP_AREAS, MESSAGES],
    [PL_PAGE_MODULES, PAGE_MESSAGES],
  ].flatMap(([modules, messages]) =>
    Object.entries(modules).map(([area, module]) => {
      const keys = Object.keys(module).filter(isScreen);
      return `## ${AREA_TITLES[area]} (${keys.length})\n\n${table(keys, messages)}`;
    }),
  ),
];

const total = appKeys.length + pageKeys.length;
for (const id of COLUMNS) {
  const count = Object.keys(MESSAGES[id]).length + Object.keys(PAGE_MESSAGES[id]).length;
  if (count !== total) throw new Error(`Polish has ${total} texts and ${id} ${count}`);
}
// Every text is in a section.
const listed = new Set([...spoken, ...printed, ...screen, ...pageKeys]);
if (listed.size !== total) throw new Error(`The sheet lists ${listed.size} of ${total} texts`);

const command = `node --experimental-strip-types scripts/translation-review.mjs${LANGUAGE === "en" ? "" : ` --language=${LANGUAGE}`}`;
const production = ENTRY.inProduction
  ? `na produkcji ${NAME} pojawia się po wydaniu \`main\` → \`prod\``
  : `na produkcji ${NAME} jeszcze nie działa`;

const markdown = `# Przegląd tłumaczenia na ${NAME}${REVIEW ? ` (${REVIEW.issue})` : ""}

Plik buduje \`${command}\`. Nie poprawiaj go ręcznie: poprawki wchodzą do \`src/i18n/messages/${LANGUAGE}/*.ts\`, a arkusz buduje się od nowa.

Tekstów: **${total}** (słownik aplikacji ${appKeys.length}, słownik stron ${pageKeys.length}). Czyta głośnik: ${spoken.length}. Drukuje się na kartce: ${printed.length}.

Strony otwieraj lokalnie albo na stagingu; ${production}. Nawiasy \`{…}\` to miejsca na imię, liczbę albo nazwę. Formy „one” / „other” to liczba pojedyncza i mnoga.

${sections.join("\n\n")}

## Polskie teksty poza słownikiem (wyjątki)

Przeszukane: \`src\` bez testów i bez \`src/i18n/messages/pl*\`. Nie znalazł się żaden tekst dla rodzica do przeniesienia. Zostaje:

| Gdzie | Co i dlaczego |
| --- | --- |
${EXCEPTIONS.map(([where, what]) => `| ${where} | ${what} |`).join("\n")}
`;

const config = await resolveConfig(OUTPUT);
writeFileSync(OUTPUT, await format(markdown, { ...config, parser: "markdown" }));
console.log(`Wrote ${OUTPUT} (${total} texts)`);

if (options.rows !== undefined) {
  const row = (area, messages) => (key) => ({
    key,
    area,
    texts: Object.fromEntries(COLUMNS.map((id) => [id, messages[id][key]])),
    shownIn: shownIn(key),
    page: pageOf(key),
    limit: limitOf(key),
  });
  const rows = [
    ...appKeys.filter((key) => key.startsWith("speech.")).map(row("speech", MESSAGES)),
    ...printed.map(row("sheet", MESSAGES)),
    ...[
      [APP_AREAS, MESSAGES],
      [PL_PAGE_MODULES, PAGE_MESSAGES],
    ].flatMap(([modules, messages]) =>
      Object.entries(modules).flatMap(([area, module]) =>
        Object.keys(module).filter(isScreen).map(row(area, messages)),
      ),
    ),
  ];
  if (rows.length !== total) throw new Error(`The rows have ${rows.length} of ${total} texts`);
  writeFileSync(resolve(options.rows), JSON.stringify(rows, null, 2));
  console.log(`Wrote ${resolve(options.rows)}`);
}
