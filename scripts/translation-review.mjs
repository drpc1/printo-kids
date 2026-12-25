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

// Where to look first. Each entry names the keys it is about; a key that is gone stops the script.
const LOOK_FIRST = [
  {
    keys: ["footer.feedbackUrl"],
    note: "**Formularz opinii.** „Share feedback” na `/en/` prowadzi nadal do polskiego formularza. Potrzebny adres angielskiego albo zgoda, żeby został polski.",
  },
  {
    keys: ["sheet.kodowanie.zapisz.instructionGrouped"],
    note: "**Kodowanie, Poziom 4 (druk i głośnik).** „Number of squares and an arrow.” to urwane zdanie. Propozycja: „For each step write the number of squares and an arrow.” (dłuższa, wymaga sprawdzenia w dymku).",
  },
  {
    keys: ["card.dyktando.title", "page.dyktando.description"],
    note: "**„Graphic dictation”.** Kalka z polskiego; rodzic z Wielkiej Brytanii może nie znać tej nazwy. Inne możliwości: „Grid drawing”, „Follow the arrows”.",
  },
  {
    keys: [
      "money.level.latwy",
      "money.level.sredni",
      "money.level.trudnyNotes",
      "levels.niepasuje.sredni",
      "levels.niepasuje.trudny",
    ],
    note: "**Opisy poziomów o „myleniu”.** „the number of pieces does not mislead” i „one feature misleads” brzmią sztucznie. Możliwe: „more coins always means more money”, „one difference is there to trick you”.",
  },
  {
    keys: ["play.eraser"],
    note: "**„Rubber” (gumka).** Słowo brytyjskie, zgodne z en-GB; dla Amerykanów ma inne znaczenie. „Eraser” też jest w Wielkiej Brytanii zrozumiałe. Decyzja Twoja.",
  },
  {
    keys: ["card.pieniadze.title"],
    note: "**„Who has more”.** Na karcie porównuje się dwie kupki pieniędzy, nie dwie osoby. Możliwe: „Which is more?”.",
  },
  {
    keys: [
      "cardPage.nonogramSimpleSheet",
      "levels.nonogram.latwy",
      "sheet.nonogram.latwy.instruction",
      "card.nonogram.description",
    ],
    note: "**„markers” (znaczki w łatwym nonogramie).** Po angielsku „marker” to też pisak. Możliwe: „little squares”, „symbols”.",
  },
  {
    keys: ["sheet.sudoku.instruction", "play.sudokuCell", "levels.sekwencje.lat4", "play.sequenceField"],
    note: "**„square”, „box”, „block”.** Puste pole to w sudoku „square”, a w sekwencjach i kodowaniu „box”. W brytyjskim sudoku blok 3×3 to zwykle „box”, a u nas „block”.",
  },
  {
    keys: ["sheet.odnajmniejszego.instruction", "bar.digits"],
    note: "**„digits”.** Do dziecka i rodzica częściej mówi się „numbers”: „Use numbers or dots.”",
  },
  {
    keys: ["levels.szlaczki.poziom1", "levels.szlaczki.poziom2", "levels.szlaczki.poziom3", "card.szlaczki.title"],
    note: "**Szlaczki.** „dot to dot” to w Wielkiej Brytanii zagadka z łączeniem ponumerowanych kropek; tu chodzi o śledzenie po kropkach („tracing the dots”). Tytuł „Pencil patterns” można zmienić na „Pre-writing patterns”.",
  },
  {
    keys: ["sheet.nonogram.instruction"],
    note: "**Nonogram (druk).** „What is hiding?” jest trochę sztywne. Możliwe: „What’s hidden?”.",
  },
  {
    keys: ["skill.spostrzegawczosc"],
    note: "**„Observation” (spostrzegawczość).** Możliwe: „Spotting details”.",
  },
  {
    keys: ["character.dziecko", "character.dziewczynka", "howItWorks.seasons.events"],
    note: "**„Child with a school bag” obok „Girl with a school bag”.** W akapicie o wydarzeniach „the Child and the Girl” brzmi dziwnie (po polsku „Dziecko i Dziewczynkę”). Daty świąt w tym akapicie są polskie także po angielsku; daty brytyjskie to osobna pozycja roadmapy.",
  },
  {
    keys: ["howItWorks.onScreen.cards"],
    note: "**Lista tytułów kart na ekranie** kończy się przecinkiem, bez „and” / „i” przed ostatnim. Plan zostawił tę decyzję na ten przegląd (zmiana dotyczy obu języków i testu).",
  },
];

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
const allKeys = new Set([...appKeys, ...pageKeys]);

for (const { keys } of LOOK_FIRST) {
  const unknown = keys.filter((key) => !allKeys.has(key));
  if (unknown.length > 0) throw new Error(`LOOK_FIRST names keys that do not exist: ${unknown.join(", ")}`);
}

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

Strony otwieraj lokalnie albo na stagingu; na produkcji angielskiego jeszcze nie ma. Nawiasy \`{…}\` to miejsca na imię, liczbę albo nazwę. Formy „one” / „other” to liczba pojedyncza i mnoga.

## Od czego zacząć

To miejsca wątpliwe. Żaden tekst nie jest jeszcze zmieniony: napisz, które zmienić i na co.

${LOOK_FIRST.map(({ keys, note }, index) => `${index + 1}. ${note}\n   Klucze: ${keys.map(code).join(", ")}.`).join("\n")}

${sections.join("\n\n")}

## Polskie teksty poza słownikiem (wyjątki)

Przeszukane: \`src\` bez testów i bez \`src/i18n/messages/pl*\`. Nie znalazł się żaden tekst dla rodzica do przeniesienia. Zostaje:

| Gdzie | Co i dlaczego |
| --- | --- |
${EXCEPTIONS.map(([where, what]) => `| ${where} | ${what} |`).join("\n")}
`;

const config = await resolveConfig(OUTPUT);
writeFileSync(OUTPUT, await format(markdown, { ...config, parser: "markdown" }));
console.log(`Wrote ${OUTPUT} (${total} texts, ${LOOK_FIRST.length} places to look at first)`);
