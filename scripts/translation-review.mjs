// Builds the sheet on which the translation is reviewed (S-72, GitHub 700): every text of both dictionaries, the Polish
// one next to the English one, with where it shows (screen, print, speaker) and the page to look for it on.
// Run: node --experimental-strip-types scripts/translation-review.mjs
// Corrections go into src/i18n/messages/en/*.ts and the sheet is built again; do not edit the output by hand.
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { EN_PAGE_MODULES, enPages } from "../src/i18n/messages/en-pages.ts";
import { en } from "../src/i18n/messages/en.ts";
import { PL_PAGE_MODULES, plPages } from "../src/i18n/messages/pl-pages.ts";
import { PL_MODULES, pl } from "../src/i18n/messages/pl.ts";
import { CARD_KINDS } from "../src/lib/cards.ts";
import { clockModeById, partOfDayKey } from "../src/lib/clock/levels.ts";
import { codingModeById } from "../src/lib/coding/levels.ts";
import { MATH_CROSSWORD_SHEET } from "../src/lib/math-crossword/sheet.ts";
import { SEQUENCE_SHEET } from "../src/lib/sequence/sheet.ts";
import { SHADOWS_SHEET } from "../src/lib/shadows/sheet.ts";
import { SUDOKU_SHEET } from "../src/lib/sudoku/sheet.ts";

const OUTPUT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../context/changes/english-version/translation-review.md",
);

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
const ON_SCREEN_CAPTIONS = new Set([
  "sheet.label.start",
  "sheet.label.finish",
  ...["morning", "afternoon", "evening", "night"].map(partOfDayKey),
]);

// Polish text that stays in `src` outside `messages/pl`, after a search for Polish letters and words (phase 7 §2).
// None of it reaches a parent.
const EXCEPTIONS = [
  ["`src/lib/money/currencies.ts`", "„zł”: znak waluty, ten sam w obu językach (przycisk paska na obu stronach)."],
  ["`src/i18n/messages/en/levels.ts`, `en/pages.ts`", "„złoty”, „zł”: nazwa waluty w angielskim tekście."],
  ["`src/lib/clock/engine.ts`", "Nazwy przypadków `knownBad` (dane testu żywotności) z nazwą trybu („Połącz”)."],
  ["`src/lib/clock/play.ts`", "Komunikat błędu programisty z id trybu („Połącz”)."],
  [
    "`src/lib/odd-one-out/icons.ts`, `icons/*.ts`, `pictures.ts`",
    "Wewnętrzne nazwy ikon i kategorii rysunków; widok nazywa obrazek numerem („Picture 1.1”).",
  ],
  ["`src/lib/pattern-lines/patterns.ts`", "Wewnętrzne nazwy wzorów szlaczków."],
  [
    "`src/lib/shadows/families.ts`, `shadows/pictures/*`",
    "Wewnętrzne nazwy rodzin, póz i części rysunków; widok nazywa je numerem („Picture 1”, „Shadow 1”).",
  ],
  ["Komentarze w całym `src`", "Cytują polskie napisy i pojęcia domeny."],
];

const CARD_BY_ID = new Map(CARD_KINDS.map((card) => [card.id, card]));

function cardPath(id) {
  const card = CARD_BY_ID.get(id);
  if (card === undefined) throw new Error(`No card ${id}`);
  return `/en${card.href}`;
}

const code = (path) => `\`${path}\``;
const paths = (...ids) => ids.map((id) => code(cardPath(id))).join(", ");

const BAR_PAGES = {
  "bar.currency": ["pieniadze"],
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
      return code("/en/");
    case "card":
      if (key.endsWith(".description")) return code("/en/how-it-works");
      return `${code("/en/")}, ${paths(second)}`;
    case "page":
      if (second === "home") return code("/en/");
      return second === "cardTitle" ? "tytuł karty przeglądarki na stronach kart" : paths(second);
    case "howItWorks":
      return code("/en/how-it-works");
    case "sheet":
      return second === "label" ? paths("labirynt", "liczby", "kodowanie") : paths(second);
    case "speech":
      return `${paths(second)} → „Solve on screen”`;
    case "play":
    case "shape":
      return "widok gry („Solve on screen”) na kartach na ekranie";
    case "levels":
      return `${paths(second)}, ${code("/en/how-it-works")}`;
    case "mode":
      return paths(second);
    case "money":
    case "currency":
      return `${paths("pieniadze")}, ${code("/en/how-it-works")}`;
    case "level":
    case "age":
      return "pasek „Level” na stronach kart";
    case "category":
      return `pasek „Category”: ${paths("symetria", "nonogram", "dyktando", "kopiuj")}`;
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

function cell(message) {
  const text =
    typeof message === "string"
      ? message
      : Object.entries(message)
          .map(([form, value]) => `${form}: ${value}`)
          .join(" / ");
  return text.replaceAll("|", "\\|").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\n", " ");
}

function table(keys, polish, english) {
  return [
    "<!-- prettier-ignore-start -->",
    "",
    "| Klucz | Polski | Angielski | Gdzie widać | Strona |",
    "| --- | --- | --- | --- | --- |",
    ...keys.map(
      (key) => `| \`${key}\` | ${cell(polish[key])} | ${cell(english[key])} | ${shownIn(key)} | ${pageOf(key)} |`,
    ),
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
  howItWorks: "„How it works”",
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
  `## Zdania, które czyta głośnik (${spoken.length})\n\n${table(spoken, pl, en)}`,
  `## Teksty drukowane na kartce (${printed.length})\n\nZdania z „głośnik” w kolumnie „Gdzie widać” są też w tabeli wyżej.\n\n${table(printed, pl, en)}`,
  ...[
    [APP_AREAS, pl, en],
    [PL_PAGE_MODULES, plPages, enPages],
  ].flatMap(([modules, polish, english]) =>
    Object.entries(modules).map(([area, module]) => {
      const keys = Object.keys(module).filter(isScreen);
      return `## ${AREA_TITLES[area]} (${keys.length})\n\n${table(keys, polish, english)}`;
    }),
  ),
];

const total = appKeys.length + pageKeys.length;
const english = Object.keys(en).length + Object.keys(enPages).length;
if (english !== total) throw new Error(`Polish has ${total} texts and English ${english}`);
if (Object.keys(EN_PAGE_MODULES).join() !== Object.keys(PL_PAGE_MODULES).join()) {
  throw new Error("The page dictionaries differ in their areas");
}
// Every text is in a section.
const listed = new Set([...spoken, ...printed, ...screen, ...pageKeys]);
if (listed.size !== total) throw new Error(`The sheet lists ${listed.size} of ${total} texts`);

const markdown = `# Przegląd tłumaczenia na angielski (S-72, GitHub 700)

Plik buduje \`node --experimental-strip-types scripts/translation-review.mjs\`. Nie poprawiaj go ręcznie: poprawki wchodzą do \`src/i18n/messages/en/*.ts\`, a arkusz buduje się od nowa.

Tekstów: **${total}** (słownik aplikacji ${appKeys.length}, słownik stron ${pageKeys.length}). Czyta głośnik: ${spoken.length}. Drukuje się na kartce: ${printed.length}.

Strony otwieraj lokalnie albo na stagingu; na produkcji angielski pojawia się po wydaniu \`main\` → \`prod\`. Nawiasy \`{…}\` to miejsca na imię, liczbę albo nazwę. Formy „one” / „other” to liczba pojedyncza i mnoga.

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
