// Klikalna makieta krzyżówki matematycznej rozwiązywanej na ekranie (S-70, PRD US-52, Open Questions 32). Bierze
// prawdziwe karty z generatora (src/lib/math-crossword/generate.ts) i kolory motywu (src/styles/global.css), a pisze
// jedną samodzielną stronę bez frameworka i bez skryptów z zewnątrz: public/mockup-math-crossword.html (tymczasowa;
// nie commitować, decyzje w mockup-decisions.md). Strona działa też otwarta z dysku (postacie z public/characters/).
// Strona nie zapisuje niczego poza wybranym wariantem w localStorage tego urządzenia. To nie jest kod produktu.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/math-crossword-on-screen/mockup.mts
import { readFileSync, writeFileSync } from "node:fs";
import { t } from "../../../src/i18n/t.ts";
import { levelLabel } from "../../../src/lib/level-text.ts";
import type { MathCrosswordCard } from "../../../src/lib/math-crossword/card.ts";
import { generateMathCrosswordCard } from "../../../src/lib/math-crossword/generate.ts";
import { MATH_CROSSWORD_LEVELS } from "../../../src/lib/math-crossword/levels.ts";

const OUT = new URL("../../../public/mockup-math-crossword.html", import.meta.url);
const CSS = readFileSync(new URL("../../../src/styles/global.css", import.meta.url), "utf8");
const CARDS_PER_LEVEL = 12;
const CHARACTERS = [
  { id: "kot", label: "Kot" },
  { id: "dinozaur", label: "Dinozaur" },
  { id: "", label: "Brak" },
];

/** Kolory motywu jasnego (:root) i kredki, przepisane z global.css, żeby strona nie miała własnych kolorów. */
function themeTokens(): string {
  const root = /:root\s*\{([^}]*)\}/.exec(CSS);
  if (root === null) throw new Error("global.css: brak bloku :root");
  return root[1]
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(";")
    .map((line) => line.trim())
    .filter((line) =>
      /^--(background|foreground|card|primary|primary-foreground|muted|muted-foreground|border|destructive|symmetry-[a-z]+):/.test(
        line,
      ),
    )
    .map((line) => `${line};`)
    .join("\n        ");
}

/**
 * Karta makiety: kratki [wiersz, kolumna, co] (liczba: id, znak: "+", "−", "·", ":", "=": "="), wartości, puste pola,
 * wymiary i miejsca zakreskowane (wolne miejsce z kratkami ze wszystkich czterech stron, jak `gaps` w layout.ts).
 */
type Compact = { c: [number, number, number | string][]; v: readonly number[]; b: readonly number[]; w: number; h: number; g: [number, number][] };

function compact(card: MathCrosswordCard): Compact {
  const w = Math.max(...card.cells.map((cell) => cell.col)) + 1;
  const h = Math.max(...card.cells.map((cell) => cell.row)) + 1;
  const taken = new Set(card.cells.map((cell) => `${cell.row},${cell.col}`));
  const g: [number, number][] = [];
  for (let row = 0; row < h; row += 1) {
    for (let col = 0; col < w; col += 1) {
      if (taken.has(`${row},${col}`)) continue;
      const around = [`${row - 1},${col}`, `${row + 1},${col}`, `${row},${col - 1}`, `${row},${col + 1}`];
      if (around.every((key) => taken.has(key))) g.push([row, col]);
    }
  }
  return {
    c: card.cells.map((cell) => [cell.row, cell.col, cell.kind === "num" ? cell.id : cell.kind === "op" ? cell.op : "="]),
    v: card.values,
    b: card.blanks,
    w,
    h,
    g,
  };
}

function cardsFor(levelIndex: number): Compact[] {
  const level = MATH_CROSSWORD_LEVELS[levelIndex];
  const cards: Compact[] = [];
  let previous: string | null = null;
  for (let guard = 0; cards.length < CARDS_PER_LEVEL && guard < CARDS_PER_LEVEL * 10; guard += 1) {
    const card = generateMathCrosswordCard(Math.random, previous, level);
    if (card === null) continue;
    cards.push(compact(card));
  }
  if (cards.length < CARDS_PER_LEVEL) throw new Error(`za mało kart ${level.id}: ${cards.length}`);
  return cards;
}

const data = {
  levels: MATH_CROSSWORD_LEVELS.map((level, index) => ({
    id: level.id,
    label: `${levelLabel("pl", level.name)}: ${t("pl", level.descriptionKey)}`,
    cards: cardsFor(index),
  })),
};

function radios(name: string, options: readonly { id: string; label: string; hint?: string }[]): string {
  return options
    .map(
      (option) =>
        `<label class="opt"><input type="radio" name="${name}" value="${option.id}" /><span><b>${option.label}</b>${
          option.hint === undefined ? "" : `<small>${option.hint}</small>`
        }</span></label>`,
    )
    .join("");
}

const setup = `
<section id="setup" hidden>
  <h1>Makieta: krzyżówka matematyczna na ekranie</h1>
  <p class="lead">Dziecko stuka puste pole (białe), a klawiatura cyfr pod planszą dopisuje do niego cyfrę, najwyżej trzy; strzałka w lewo cofa ostatnią cyfrę. ✓ jest aktywny, gdy każde puste pole ma liczbę. Ustaw wariant, stuknij „Start”; strzałka w lewym górnym rogu wraca tutaj. Na komputerze działają też klawisze cyfr, Backspace i Enter.</p>
  <fieldset><legend>Ekran</legend>${radios("frame", [
    { id: "phone", label: "Telefon w pionie 360 × 740", hint: "rama w rozmiarze najmniejszego telefonu z testów (phone-360)" },
    { id: "phoneLand", label: "Telefon w poziomie 740 × 360" },
    { id: "tablet", label: "Tablet w pionie 768 × 1024", hint: "na mniejszym monitorze rama się zmniejsza" },
    { id: "full", label: "Cały ekran tego urządzenia", hint: "na telefonie wybierz to" },
  ])}</fieldset>
  <fieldset><legend>Poziom</legend>${radios(
    "level",
    data.levels.map((level) => ({ id: level.id, label: level.label })),
  )}<p class="note" id="sizes"></p></fieldset>
  <fieldset><legend>Małe pola na telefonie (Poziomy 3–7)</legend>${radios("small", [
    { id: "levels", label: "A. Gra tylko na części poziomów", hint: "na telefonie „Rozwiąż na ekranie” mają tylko poziomy z polem co najmniej 36 px (próg niżej); wyższe poziomy rozwiązuje się na tablecie albo komputerze" },
    { id: "zoom", label: "B. Przybliżanie i przesuwanie planszy", hint: "gdy pole ma mniej niż 40 px, stuknięcie pola przybliża planszę wokół niego do pola ok. 48 px; plansza przesuwa się palcem, dwa palce przybliżają, lupa wraca do całej planszy" },
    { id: "device", label: "C. Gra tylko na tablecie i komputerze", hint: "na telefonie (krótszy bok poniżej 600 px) żaden poziom nie ma „Rozwiąż na ekranie”" },
    { id: "none", label: "D. Bez niczego: plansza tak, jak się mieści", hint: "dla porównania; pokazuje, jak małe są pola" },
  ])}</fieldset>
  <fieldset><legend>Próg dla wariantu A</legend>${radios("threshold", [
    { id: "36", label: "Pole co najmniej 36 px", hint: "jak sudoku 9×9 (ok. 38 px): na telefonie w pionie Poziomy 1–2" },
    { id: "30", label: "Pole co najmniej 30 px", hint: "na telefonie w pionie Poziomy 1–5, gdy klawiatura ma dwa rzędy" },
  ])}</fieldset>
  <fieldset><legend>Układ klawiatury cyfr</legend>${radios("keypad", [
    { id: "rows", label: "Dwa rzędy: 1–5 i 6–0", hint: "niska (ok. 120 px), więcej miejsca na planszę; w poziomie i tak siatka 3 × 4" },
    { id: "grid", label: "Siatka 3 × 4 jak w telefonie", hint: "znany układ, ale wysoka (ok. 240 px), plansza mniejsza" },
  ])}</fieldset>
  <fieldset><legend>Kiedy widać klawiaturę</legend>${radios("show", [
    { id: "always", label: "Zawsze", hint: "bez zaznaczonego pola klawisze są blade; plansza nie skacze" },
    { id: "select", label: "Tylko przy zaznaczonym polu", hint: "bez zaznaczenia jest tylko ✓; plansza zmienia rozmiar" },
  ])}</fieldset>
  <fieldset><legend>Jak kończy się wpis</legend>${radios("finish", [
    { id: "done", label: "Klawisz „gotowe” (↵)", hint: "zdejmuje zaznaczenie; stuknięcie innego pola też kończy wpis" },
    { id: "next", label: "Klawisz „dalej” (→)", hint: "przechodzi do następnego pustego pola w kolejności czytania" },
    { id: "none", label: "Bez klawisza", hint: "wpis kończy stuknięcie innego pola, tego samego pola albo tła" },
  ])}</fieldset>
  <fieldset><legend>Stuknięcie pola, które ma już liczbę</legend>${radios("retype", [
    { id: "replace", label: "Pierwsza cyfra zastępuje liczbę", hint: "jak w polu formularza po zaznaczeniu; cofnięcie usuwa ostatnią cyfrę" },
    { id: "append", label: "Cyfry dopisują się dalej", hint: "żeby zmienić liczbę, najpierw cofnięcie" },
  ])}</fieldset>
  <fieldset><legend>Postać przy pochwale</legend>${radios("character", CHARACTERS)}</fieldset>
  <fieldset><legend>Pomiar (tylko makieta)</legend>${radios("measure", [
    { id: "on", label: "Pokaż rozmiar pola w rogu", hint: "mała liczba w prawym górnym rogu; aplikacja jej nie ma" },
    { id: "off", label: "Ukryj" },
  ])}</fieldset>
  <div class="row"><button id="start" class="primary">Start</button><button id="resume" hidden>Wróć do gry</button><button id="fill">Start z prawie gotową planszą</button></div>
  <p class="note">„Start z prawie gotową planszą” wpisuje dobre liczby we wszystkie puste pola poza dwoma, a jedno z nich źle, żeby szybko zobaczyć ✓, złe pole i pochwałę. Strona tymczasowa, nie jest częścią PrintoKids. Zapamiętuje tylko wybrany wariant (localStorage tego urządzenia).</p>
</section>`;

const ICON_BACK = `<svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>`;
const ICON_DEL = `<svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12z M17 9l-6 6 M11 9l6 6" /></svg>`;
const ICON_DONE = `<svg viewBox="0 0 24 24"><path d="M20 5v7a3 3 0 0 1-3 3H5 M9 11l-4 4 4 4" /></svg>`;
const ICON_NEXT = `<svg viewBox="0 0 24 24"><path d="M4 12h15 M13 6l6 6-6 6" /></svg>`;
const ICON_ZOOM_OUT = `<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M7.5 10.5h6 M15.5 15.5 21 21" /></svg>`;

const game = `
<div id="stage" hidden>
  <div id="device">
    <section id="game">
      <button id="exit" aria-label="Wyjdź">${ICON_BACK}</button>
      <span id="measure"></span>
      <div id="boardWrap">
        <div id="pan"><svg id="board" aria-label="Plansza"></svg></div>
        <button id="unzoom" aria-label="Cała plansza" hidden>${ICON_ZOOM_OUT}</button>
        <img id="cheer" alt="" hidden /><div id="stars"></div>
      </div>
      <div id="bottom">
        <div id="keypad"></div>
        <button id="check" class="round" aria-label="Sprawdź"><svg viewBox="0 0 100 100"><path d="M24 52 L43 70 L77 32" /></svg></button>
        <button id="next" class="round" aria-label="Nowa krzyżówka" hidden><svg viewBox="0 0 100 100"><path d="M22 50 H74 M54 28 L76 50 L54 72" /></svg></button>
      </div>
    </section>
    <section id="blocked" hidden>
      <button id="exit2" aria-label="Wyjdź">${ICON_BACK}</button>
      <div class="pagecard">
        <p class="muted">Tak widzi to rodzic na stronie karty (tekst roboczy):</p>
        <button class="fake" disabled>Rozwiąż na ekranie</button>
        <p id="blockedWhy"></p>
      </div>
    </section>
  </div>
</div>`;

const script = `
const DATA = ${JSON.stringify(data)};
const ICON_DEL = ${JSON.stringify(ICON_DEL)};
const ICON_DONE = ${JSON.stringify(ICON_DONE)};
const ICON_NEXT = ${JSON.stringify(ICON_NEXT)};
const FRAMES = { phone: [360, 740], phoneLand: [740, 360], tablet: [768, 1024] };
const CRAYONS = ["red", "blue", "green", "orange", "purple", "brown"];
const MAX_DIGITS = 3;
const ZOOM_CELL = 48, ZOOM_BELOW = 40;
const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const KEY = "mockup-math-crossword-v1";
const opts = Object.assign(
  { frame: "phone", level: "poziom2", small: "levels", threshold: "36", keypad: "rows", show: "always", finish: "done",
    retype: "replace", character: "kot", measure: "on" },
  load(),
);
// Strona otwarta jako data: (podgląd) nie ma localStorage; wtedy wariant nie jest zapamiętany.
function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } }
let game = null;
let gameId = 0;
// Przybliżenie planszy (wariant B): skala i przesunięcie warstwy #pan w px.
let view = { s: 1, x: 0, y: 0 };

function el(name, attrs, parent) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

function showSetup() {
  for (const [name, value] of Object.entries(opts)) {
    const input = document.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (input) input.checked = true;
  }
  $("resume").hidden = game === null || game.solved;
  $("setup").hidden = false;
  $("stage").hidden = true;
  showSizes();
}

function readSetup() {
  for (const name of Object.keys(opts)) {
    const input = document.querySelector('input[name="' + name + '"]:checked');
    if (input) opts[name] = input.value;
  }
  try { localStorage.setItem(KEY, JSON.stringify(opts)); } catch { /* bez zapamiętania */ }
}

/** Wymiary ekranu gry w px dla wybranej ramy. */
function screenSize() {
  if (opts.frame === "full") return [window.innerWidth, window.innerHeight];
  return FRAMES[opts.frame];
}
const isPhone = () => Math.min(...screenSize()) < 600;
const isWide = () => { const [w, h] = screenSize(); return w / h >= 1.25; };

/** Szacunek pola planszy w px: miejsce na planszę (ekran bez strzałki i dolnego pasa) przez największą kartę poziomu. */
function estimateCell(level, size, keypad) {
  const [w, h] = size;
  const wide = w / h >= 1.25;
  const cols = Math.max(...level.cards.map((c) => c.w)), rows = Math.max(...level.cards.map((c) => c.h));
  const pad = 12, gap = 8, exit = 44, round = wide ? 80 : 64;
  if (wide) {
    const side = 3 * 56 + 2 * 6 + 16;
    return Math.floor(Math.min((w - pad - side - 52) / cols, (h - pad) / rows));
  }
  const keys = keypad === "grid" ? 4 * 52 + 3 * 6 : 2 * 56 + 6;
  return Math.floor(Math.min((w - pad) / cols, (h - pad - exit - gap - (keys + 10 + round) - gap) / rows));
}

function showSizes() {
  const lines = [["Telefon w pionie", FRAMES.phone], ["w poziomie", FRAMES.phoneLand], ["Tablet", FRAMES.tablet]].map(([name, size]) =>
    name + ": " + DATA.levels.map((l, i) => "P" + (i + 1) + " " + estimateCell(l, size, "rows") + "/" + estimateCell(l, size, "grid")).join(", ")
  );
  $("sizes").innerHTML = "Pole w px przy największej karcie poziomu (klawiatura w dwóch rzędach / w siatce):<br>" + lines.join("<br>");
}

function level() { return DATA.levels.find((l) => l.id === opts.level); }

/** Czy na tym ekranie poziom ma grę (warianty A i C). */
function blockedReason() {
  if (!isPhone()) return null;
  if (opts.small === "device") return "Na telefonie krzyżówka nie ma gry na ekranie. Rozwiążesz ją na tablecie albo komputerze.";
  if (opts.small === "levels") {
    const min = Number(opts.threshold);
    const ok = DATA.levels.filter((l) => estimateCell(l, screenSize(), opts.keypad) >= min).map((l, i) => l.id.replace("poziom", ""));
    if (estimateCell(level(), screenSize(), opts.keypad) < min)
      return "Na telefonie gra na ekranie jest dla " + (ok.length ? "Poziomów " + ok[0] + "–" + ok[ok.length - 1] : "żadnego poziomu") +
        ". Ten poziom rozwiążesz na tablecie albo komputerze (pole miałoby " + estimateCell(level(), screenSize(), opts.keypad) + " px).";
  }
  return null;
}

function applyFrame() {
  const device = $("device");
  if (opts.frame === "full") {
    device.className = "full";
    device.style.width = device.style.height = "";
    device.style.transform = "";
  } else {
    const [w, h] = FRAMES[opts.frame];
    device.className = "framed";
    device.style.width = w + "px";
    device.style.height = h + "px";
    const k = Math.min(1, (window.innerWidth - 24) / w, (window.innerHeight - 24) / h);
    device.style.transform = k < 1 ? "scale(" + k + ")" : "";
  }
  device.classList.toggle("wide", isWide());
  device.classList.toggle("grid", isWide() || opts.keypad === "grid");
}

function newGame(prefill) {
  const lv = level();
  const card = lv.cards[Math.floor(Math.random() * lv.cards.length)];
  game = { id: ++gameId, card, entries: new Map(), sel: null, fresh: false, wrong: new Set(), dirty: true, solved: false };
  if (prefill) {
    const blanks = readingOrder(card);
    blanks.slice(0, -2).forEach((id, i) => game.entries.set(id, String(card.v[id] + (i === 0 ? 1 : 0))));
  }
  view = { s: 1, x: 0, y: 0 };
  $("cheer").hidden = true;
  $("stars").innerHTML = "";
  showGame();
}

function showGame() {
  $("setup").hidden = true;
  $("stage").hidden = false;
  applyFrame();
  const why = blockedReason();
  $("blocked").hidden = why === null;
  $("game").hidden = why !== null;
  if (why !== null) { $("blockedWhy").textContent = why; return; }
  buildKeypad();
  requestAnimationFrame(draw);
}

/** Puste pola w kolejności czytania (wiersz, potem kolumna). */
function readingOrder(card) {
  const pos = new Map(card.c.filter((x) => typeof x[2] === "number").map((x) => [x[2], x[0] * 100 + x[1]]));
  return [...card.b].sort((a, b) => pos.get(a) - pos.get(b));
}

function select(id) {
  game.sel = id;
  game.fresh = id !== null && (game.entries.get(id) || "") !== "";
  if (id !== null && opts.small === "zoom") zoomTo(id);
  draw();
}

function tapCell(id) {
  if (game.solved) return;
  if (game.sel === id) select(null);
  else select(id);
}

function changed(id) {
  game.dirty = true;
  game.wrong.delete(id);
}

function press(key) {
  if (game === null || game.solved || game.sel === null) return;
  const id = game.sel;
  const now = game.entries.get(id) || "";
  if (key === "del") {
    if (now === "") return;
    const rest = now.slice(0, -1);
    if (rest === "") game.entries.delete(id); else game.entries.set(id, rest);
    game.fresh = false;
    changed(id);
  } else if (key === "done") {
    select(null);
    return;
  } else if (key === "next") {
    const order = readingOrder(game.card);
    const at = order.indexOf(id);
    const after = order.slice(at + 1).concat(order.slice(0, at));
    const empty = after.find((b) => !game.entries.has(b));
    select(empty === undefined ? null : empty);
    return;
  } else {
    const base = opts.retype === "replace" && game.fresh ? "" : now;
    if (base.length >= MAX_DIGITS) return;
    // Zero na początku liczby nic nie znaczy: zastępuje je następna cyfra.
    const value = base === "0" ? key : base + key;
    game.entries.set(id, value);
    game.fresh = false;
    changed(id);
  }
  draw();
}

function canCheck() {
  return !game.solved && game.dirty && game.card.b.every((id) => game.entries.has(id));
}

function check() {
  if (!canCheck()) return;
  game.dirty = false;
  const wrong = game.card.b.filter((id) => Number(game.entries.get(id)) !== game.card.v[id]);
  game.sel = null;
  if (wrong.length === 0) {
    game.solved = true;
    game.wrong.clear();
    view = { s: 1, x: 0, y: 0 };
    praise();
  } else {
    game.wrong = new Set(wrong);
  }
  draw();
}

function praise() {
  const cheer = $("cheer");
  if (opts.character) {
    cheer.src = "characters/" + opts.character + ".webp";
    cheer.hidden = false;
  }
  const stars = $("stars");
  stars.innerHTML = "";
  for (let i = 0; i < 16; i += 1) {
    const a = (2 * Math.PI * i) / 16, reach = 30 + (i % 4) * 6;
    const s = document.createElement("span");
    s.className = "star";
    s.style.setProperty("--dx", Math.cos(a) * reach + "cqmin");
    s.style.setProperty("--dy", Math.sin(a) * reach + "cqmin");
    s.style.background = "var(--symmetry-" + CRAYONS[i % CRAYONS.length] + ")";
    s.style.animationDelay = (i % 5) * 0.05 + "s";
    stars.appendChild(s);
  }
}

function buildKeypad() {
  const pad = $("keypad");
  pad.innerHTML = "";
  const grid = $("device").classList.contains("grid");
  const end = opts.finish === "none" ? null : opts.finish;
  const keys = grid
    ? ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", end]
    : ["1", "2", "3", "4", "5", "del", "6", "7", "8", "9", "0", end];
  for (const key of keys) {
    const b = document.createElement("button");
    b.className = "key";
    if (key === null) { b.className = "key spacer"; b.disabled = true; pad.appendChild(b); continue; }
    b.dataset.key = key;
    if (key === "del") { b.innerHTML = ICON_DEL; b.setAttribute("aria-label", "Cofnij"); b.classList.add("icon"); }
    else if (key === "done") { b.innerHTML = ICON_DONE; b.setAttribute("aria-label", "Gotowe"); b.classList.add("icon"); }
    else if (key === "next") { b.innerHTML = ICON_NEXT; b.setAttribute("aria-label", "Dalej"); b.classList.add("icon"); }
    else b.textContent = key;
    b.addEventListener("pointerdown", (event) => { event.preventDefault(); press(key); });
    pad.appendChild(b);
  }
}

function draw() {
  if (game === null || $("game").hidden) return;
  const { card } = game;
  const svg = $("board");
  const wrap = $("boardWrap");
  const wrapW = wrap.clientWidth, wrapH = wrap.clientHeight;
  // Klawiatura „tylko przy zaznaczonym polu” zmienia wysokość dolnego pasa, więc najpierw ona.
  const keypadOn = opts.show === "always" || game.sel !== null;
  $("keypad").hidden = !keypadOn || game.solved;
  $("check").hidden = game.solved;
  $("check").disabled = !canCheck();
  $("next").hidden = !game.solved;
  for (const b of $("keypad").querySelectorAll("button[data-key]")) {
    const k = b.dataset.key;
    const now = game.sel === null ? "" : game.entries.get(game.sel) || "";
    const full = now.length >= MAX_DIGITS && !(opts.retype === "replace" && game.fresh);
    b.disabled = game.sel === null || (k === "del" && now === "") || (/[0-9]/.test(k) && full);
  }
  if (wrap.clientWidth !== wrapW || wrap.clientHeight !== wrapH) { requestAnimationFrame(draw); }

  const U = 10; // jednostka planszy: bok kratki
  svg.setAttribute("viewBox", "-1 -1 " + (card.w * U + 2) + " " + (card.h * U + 2));
  svg.innerHTML = "";
  const defs = el("defs", {}, svg);
  const pat = el("pattern", { id: "hatch", width: 2.4, height: 2.4, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
  el("line", { x1: 0, y1: 0, x2: 0, y2: 2.4, stroke: "var(--border)", "stroke-width": 0.8 }, pat);
  for (const [r, c] of card.g) el("rect", { x: c * U, y: r * U, width: U, height: U, fill: "url(#hatch)" }, svg);
  const blanks = new Set(card.b);
  const late = [];
  for (const [r, c, what] of card.c) {
    const x = c * U, y = r * U;
    const blank = typeof what === "number" && blanks.has(what);
    const g = el("g", {}, svg);
    el("rect", { x, y, width: U, height: U, fill: blank ? "var(--card)" : "var(--muted)", stroke: "var(--foreground)", "stroke-width": 0.35 }, g);
    let text = typeof what === "number" ? (blank ? game.entries.get(what) || "" : String(card.v[what])) : what;
    if (text !== "") {
      const size = text.length >= 3 ? 4.2 : 5.2;
      const t = el("text", { x: x + U / 2, y: y + U / 2 + size * 0.36, "text-anchor": "middle", "font-size": size,
        "font-weight": blank ? 600 : 700, fill: blank ? "var(--primary)" : "var(--foreground)" }, g);
      t.textContent = text;
    }
    if (blank) {
      if (game.wrong.has(what)) late.push(() => el("rect", { x: x + 0.9, y: y + 0.9, width: U - 1.8, height: U - 1.8, rx: 0.6, fill: "none",
        stroke: "var(--destructive)", "stroke-width": 1.2 }, svg));
      if (game.sel === what) late.push(() => {
        el("rect", { x: x - 0.3, y: y - 0.3, width: U + 0.6, height: U + 0.6, rx: 1, fill: "none", stroke: "var(--primary)", "stroke-width": 1.4 }, svg);
        const len = (game.entries.get(what) || "").length;
        const size = len >= 3 ? 4.2 : 5.2;
        const cx = x + U / 2 + (len * size * 0.56) / 2 + 0.5;
        el("line", { x1: cx, y1: y + 2.2, x2: cx, y2: y + U - 2.2, stroke: "var(--primary)", "stroke-width": 0.6, class: "caret",
          opacity: game.fresh && opts.retype === "replace" ? 0 : 1 }, svg);
        if (game.fresh && opts.retype === "replace") el("rect", { x: x + 1, y: y + 1, width: U - 2, height: U - 2, fill: "var(--primary)", opacity: 0.15 }, svg);
      });
      const hit = el("rect", { x, y, width: U, height: U, fill: "transparent", class: "hit", "data-id": what }, svg);
    }
  }
  late.forEach((f) => f());
  // Pomiar: bok kratki na ekranie przy obecnym przybliżeniu.
  const fit = Math.min(wrap.clientWidth / (card.w * U + 2), wrap.clientHeight / (card.h * U + 2));
  $("measure").textContent = Math.round(fit * U * view.s) + " px";
  $("measure").hidden = opts.measure !== "on";
  $("unzoom").hidden = view.s <= 1.01;
  applyView();
}

// ---------- Przybliżanie (wariant B) ----------
function fitScale() {
  const wrap = $("boardWrap");
  return Math.min(wrap.clientWidth / (game.card.w * 10 + 2), wrap.clientHeight / (game.card.h * 10 + 2));
}
function clampView() {
  const wrap = $("boardWrap");
  const W = wrap.clientWidth, H = wrap.clientHeight;
  view.s = Math.min(Math.max(view.s, 1), 6);
  // Plansza w skali 1 wypełnia #pan (W × H); po przybliżeniu nie odsłania więcej niż pół pustego miejsca.
  const minX = W - W * view.s, minY = H - H * view.s;
  view.x = Math.min(0, Math.max(minX, view.x));
  view.y = Math.min(0, Math.max(minY, view.y));
  if (view.s <= 1.001) view = { s: 1, x: 0, y: 0 };
}
function applyView() {
  $("pan").style.transform = "translate(" + view.x + "px," + view.y + "px) scale(" + view.s + ")";
}
function cellCenter(id) {
  const cell = game.card.c.find((x) => x[2] === id);
  const wrap = $("boardWrap");
  const k = fitScale();
  const offX = (wrap.clientWidth - (game.card.w * 10 + 2) * k) / 2, offY = (wrap.clientHeight - (game.card.h * 10 + 2) * k) / 2;
  return [offX + (cell[1] * 10 + 6) * k, offY + (cell[0] * 10 + 6) * k];
}
function zoomTo(id) {
  const cellPx = fitScale() * 10;
  if (cellPx * view.s >= ZOOM_BELOW) return;
  const wrap = $("boardWrap");
  const s = ZOOM_CELL / cellPx;
  const [cx, cy] = cellCenter(id);
  view = { s, x: wrap.clientWidth / 2 - cx * s, y: wrap.clientHeight / 2 - cy * s };
  clampView();
  $("pan").classList.add("anim");
  setTimeout(() => $("pan").classList.remove("anim"), 260);
}

const pointers = new Map();
let gesture = null;
function onDown(event) {
  if (game === null || game.solved) return;
  $("boardWrap").setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pointers.size === 1) gesture = { kind: "tap", start: { x: event.clientX, y: event.clientY }, view: { ...view }, target: event.target };
  else if (pointers.size === 2 && opts.small === "zoom") {
    const [a, b] = [...pointers.values()];
    gesture = { kind: "pinch", dist: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, view: { ...view } };
  }
}
function onMove(event) {
  if (!pointers.has(event.pointerId) || gesture === null) return;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  const k = devScale();
  if (gesture.kind === "tap" || gesture.kind === "pan") {
    const dx = (event.clientX - gesture.start.x) / k, dy = (event.clientY - gesture.start.y) / k;
    if (gesture.kind === "tap" && Math.hypot(dx, dy) > 8 && opts.small === "zoom" && view.s > 1) gesture.kind = "pan";
    if (gesture.kind === "pan") { view = { ...gesture.view, x: gesture.view.x + dx, y: gesture.view.y + dy }; clampView(); applyView(); }
  } else if (gesture.kind === "pinch" && pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const rect = $("boardWrap").getBoundingClientRect();
    const mx = (gesture.mid.x - rect.left) / k, my = (gesture.mid.y - rect.top) / k;
    const s = gesture.view.s * Math.hypot(a.x - b.x, a.y - b.y) / gesture.dist;
    const ratio = s / gesture.view.s;
    view = { s, x: mx - (mx - gesture.view.x) * ratio, y: my - (my - gesture.view.y) * ratio };
    clampView(); applyView(); draw();
  }
}
function onUp(event) {
  if (!pointers.has(event.pointerId)) return;
  pointers.delete(event.pointerId);
  if (gesture !== null && gesture.kind === "tap" && pointers.size === 0) {
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const id = hit && hit.dataset ? hit.dataset.id : undefined;
    if (id !== undefined) tapCell(Number(id));
    else if (game.sel !== null && opts.finish !== "next") select(null);
  }
  if (pointers.size === 0) { gesture = null; draw(); }
}
function devScale() {
  const m = /scale\\(([0-9.]+)\\)/.exec($("device").style.transform || "");
  return m ? Number(m[1]) : 1;
}
$("boardWrap").addEventListener("pointerdown", onDown);
$("boardWrap").addEventListener("pointermove", onMove);
$("boardWrap").addEventListener("pointerup", onUp);
$("boardWrap").addEventListener("pointercancel", onUp);
$("boardWrap").addEventListener("wheel", (event) => {
  if (game === null || opts.small !== "zoom") return;
  event.preventDefault();
  const rect = $("boardWrap").getBoundingClientRect();
  const k = devScale();
  const mx = (event.clientX - rect.left) / k, my = (event.clientY - rect.top) / k;
  const ratio = Math.exp(-event.deltaY / 300);
  const s = view.s * ratio;
  view = { s, x: mx - (mx - view.x) * (s / view.s), y: my - (my - view.y) * (s / view.s) };
  clampView(); draw();
}, { passive: false });
$("unzoom").addEventListener("click", () => { view = { s: 1, x: 0, y: 0 }; $("pan").classList.add("anim"); setTimeout(() => $("pan").classList.remove("anim"), 260); draw(); });

document.addEventListener("keydown", (event) => {
  if ($("stage").hidden || game === null) return;
  if (/^[0-9]$/.test(event.key)) press(event.key);
  else if (event.key === "Backspace") press("del");
  else if (event.key === "Enter") press(opts.finish === "next" ? "next" : "done");
  else return;
  event.preventDefault();
});
window.addEventListener("resize", () => { if (!$("stage").hidden) { applyFrame(); draw(); } });

$("start").addEventListener("click", () => { readSetup(); newGame(false); });
$("fill").addEventListener("click", () => { readSetup(); newGame(true); });
$("resume").addEventListener("click", () => { readSetup(); showGame(); });
$("exit").addEventListener("click", showSetup);
$("exit2").addEventListener("click", showSetup);
$("check").addEventListener("click", check);
$("next").addEventListener("click", () => newGame(false));
for (const input of document.querySelectorAll("#setup input")) input.addEventListener("change", () => { readSetup(); showSizes(); });
showSetup();
`;

const html = `<!doctype html>
<!-- Tymczasowa makieta krzyżówki matematycznej na ekranie. Nie jest częścią produktu; nie commitować.
     Generowana przez context/changes/math-crossword-on-screen/mockup.mts; nie edytuj ręcznie. -->
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Makieta: krzyżówka matematyczna na ekranie</title>
    <style>
      :root {
        ${themeTokens()}
        color-scheme: light;
      }
      * { box-sizing: border-box; }
      html, body { margin: 0; background: var(--background); color: var(--foreground); font-family: system-ui, sans-serif; }
      body { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; touch-action: manipulation; overscroll-behavior: none; }
      button { font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      [hidden] { display: none !important; }

      #setup { max-width: 42rem; margin: 0 auto; padding: 16px 16px 40px; -webkit-user-select: text; user-select: text; }
      #setup h1 { font-size: 1.4rem; margin: 8px 0; }
      .lead, .note, .muted { color: var(--muted-foreground); line-height: 1.45; }
      fieldset { border: 1px solid var(--border); border-radius: 12px; margin: 12px 0; padding: 8px 12px 12px; background: var(--card); }
      legend { font-weight: 600; padding: 0 6px; }
      .opt { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
      .opt input { width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--primary); flex: none; }
      .opt small { display: block; color: var(--muted-foreground); }
      .row { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0; }
      .row button { padding: 10px 18px; border-radius: 10px; border: 1px solid var(--border); background: var(--card); }
      .row .primary { background: var(--primary); color: var(--primary-foreground); border-color: var(--primary); }

      #stage { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; background: var(--muted); }
      #device { position: relative; background: var(--background); overflow: hidden; flex: none; }
      #device.framed { border-radius: 18px; box-shadow: 0 0 0 2px var(--border), 0 8px 30px rgb(0 0 0 / 0.18); }
      #device.full { position: fixed; inset: 0; }

      /* Układ jak PlayShell: strzałka, plansza, dolny pas (klawiatura i ✓); w poziomie pas z prawej. */
      #game, #blocked {
        position: absolute; inset: 0; display: grid; gap: 8px; overflow: hidden;
        grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto;
        padding: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left));
      }
      #exit, #exit2 { width: 44px; height: 44px; border: none; background: none; padding: 8px; color: var(--muted-foreground); }
      #exit svg, #exit2 svg, #unzoom svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
      #measure { position: absolute; top: 10px; right: 12px; font: 12px/1 ui-monospace, monospace; color: var(--muted-foreground); }
      #boardWrap { position: relative; min-height: 0; min-width: 0; overflow: hidden; container-type: size; touch-action: none; }
      #pan { position: absolute; inset: 0; transform-origin: 0 0; }
      #pan.anim { transition: transform 0.25s ease-out; }
      #board { position: absolute; inset: 0; width: 100%; height: 100%; }
      #board text { font-family: system-ui, sans-serif; pointer-events: none; }
      #unzoom { position: absolute; right: 4px; bottom: 4px; width: 48px; height: 48px; border-radius: 50%; border: 2px solid var(--border);
        background: var(--card); padding: 10px; color: var(--foreground); box-shadow: 0 2px 6px rgb(0 0 0 / 0.15); }
      #bottom { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; }
      #device.wide #game { grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: minmax(0, 1fr); padding-left: 56px; }
      #device.wide #exit { position: absolute; top: 6px; left: 6px; }
      #device.wide #bottom { grid-column: 2; }

      #keypad { display: grid; gap: 6px; grid-template-columns: repeat(6, minmax(0, 1fr)); width: min(100%, 400px); }
      #device.grid #keypad { grid-template-columns: repeat(3, 1fr); width: min(100%, 260px); }
      #device.wide #keypad { width: 196px; }
      .key { height: 56px; border-radius: 14px; border: 3px solid var(--border); background: var(--card); font-size: 26px; font-weight: 700;
        display: flex; align-items: center; justify-content: center; padding: 0; touch-action: manipulation; }
      #device.grid .key { height: 52px; }
      .key:active:not(:disabled) { transform: scale(0.94); border-color: var(--primary); }
      .key:disabled { opacity: 0.35; cursor: default; }
      .key.spacer { visibility: hidden; }
      .key.icon svg { width: 30px; height: 30px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

      .round { width: 64px; height: 64px; border-radius: 50%; border: none; background: var(--primary); padding: 0; box-shadow: 0 2px 6px rgb(0 0 0 / 0.2); flex: none; }
      #device.wide .round { width: 72px; height: 72px; }
      .round svg { width: 100%; height: 100%; }
      .round path { fill: none; stroke: var(--primary-foreground); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }
      #check:disabled { opacity: 0.25; cursor: default; }
      #next { animation: pop 0.4s ease-out; }

      #blocked { grid-template-rows: auto 1fr; }
      .pagecard { align-self: start; margin: 8px; padding: 16px; border: 1px solid var(--border); border-radius: 14px; background: var(--card); line-height: 1.45; }
      .fake { padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border); background: var(--muted); }

      .hit { cursor: pointer; }
      #board rect:not(.hit), #board line { pointer-events: none; }
      .caret { animation: caret 1s steps(1) infinite; }
      #cheer { position: absolute; top: 50%; left: 50%; width: 55cqmin; height: 55cqmin; object-fit: contain; pointer-events: none;
        transform: translate(-50%, -50%); filter: drop-shadow(0 4px 8px rgb(0 0 0 / 0.25)); animation: cheer 2.2s ease-out both; }
      #stars { position: absolute; inset: 0; pointer-events: none; }
      .star { position: absolute; top: 50%; left: 50%; width: 7cqmin; height: 7cqmin; opacity: 0;
        clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
        animation: star 1.1s ease-out both; }
      @keyframes caret { 50% { opacity: 0; } }
      @keyframes pop { from { transform: scale(0.4); } 60% { transform: scale(1.15); } to { transform: scale(1); } }
      @keyframes cheer {
        0% { opacity: 0; transform: translate(-50%, -10%) scale(0.2); }
        25% { opacity: 1; transform: translate(-50%, -55%) scale(1.05); }
        40% { transform: translate(-50%, -50%) scale(1); }
        55% { transform: translate(-50%, -58%) scale(1); }
        70%, 100% { transform: translate(-50%, -50%) scale(1); }
      }
      @keyframes star {
        from { opacity: 1; transform: translate(-50%, -50%) scale(0.3); }
        to { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1); }
      }
      @media (prefers-reduced-motion: reduce) { .caret, #next, #cheer, .star, #pan.anim { animation: none; transition: none; } .star { display: none; } }
    </style>
  </head>
  <body>
${setup}
${game}
    <script>${script}</script>
  </body>
</html>
`;

writeFileSync(OUT, html);
console.log(`public/mockup-math-crossword.html: ${data.levels.map((l) => `${l.id} ${l.cards.length}`).join(", ")}`);
