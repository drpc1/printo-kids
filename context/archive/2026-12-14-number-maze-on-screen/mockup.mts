// Klikalna makieta karty „Labirynt liczbowy” rozwiązywanej na ekranie (S-69, PRD US-51, Open Questions 31). Bierze
// prawdziwe karty z generatora (src/lib/number-maze/generate.ts) i kolory motywu (src/styles/global.css), a pisze
// jedną samodzielną stronę bez frameworka i bez skryptów z zewnątrz: public/mockup-number-maze.html (tymczasowa;
// usunięta w fazie implementacji S-69, decyzje w mockup-decisions.md).
// Strona nie zapisuje niczego poza wybranym wariantem w localStorage tego urządzenia. To nie jest kod produktu.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/number-maze-on-screen/mockup.mts
import { readFileSync, writeFileSync } from "node:fs";
import { t } from "../../../src/i18n/t.ts";
import { levelLabel } from "../../../src/lib/level-text.ts";
import { generateNumberMazeCard } from "../../../src/lib/number-maze/generate.ts";
import { NUMBER_MAZE_LEVELS } from "../../../src/lib/number-maze/levels.ts";

const OUT = new URL("../../../public/mockup-number-maze.html", import.meta.url);
const CSS = readFileSync(new URL("../../../src/styles/global.css", import.meta.url), "utf8");
const CARDS_PER_LEVEL = 20;
const CHARACTERS = [
  { id: "kot", label: "Kot" },
  { id: "dinozaur", label: "Dinozaur" },
  { id: "jednorozec", label: "Jednorożec" },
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

/** Karta makiety: liczby w kratkach (wiersz po wierszu) i jedyna droga karty. */
type Compact = { v: number[]; p: number[] };

function cardsFor(levelIndex: number): Compact[] {
  const level = NUMBER_MAZE_LEVELS[levelIndex];
  const cards: Compact[] = [];
  let previous: string | null = null;
  for (let guard = 0; cards.length < CARDS_PER_LEVEL && guard < CARDS_PER_LEVEL * 10; guard += 1) {
    const card = generateNumberMazeCard(Math.random, level, previous);
    if (card === null) continue;
    previous = `${card.levelId}|${card.values.join(",")}`;
    cards.push({ v: card.values, p: card.path });
  }
  if (cards.length < CARDS_PER_LEVEL) throw new Error(`za mało kart ${level.id}: ${cards.length}`);
  return cards;
}

const data = {
  levels: NUMBER_MAZE_LEVELS.map((level, index) => ({
    id: level.id,
    label: `${levelLabel("pl", level.name)} (${level.cols}×${level.rows}, ${t("pl", level.descriptionKey)})`,
    cols: level.cols,
    rows: level.rows,
    step: level.step,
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
  <h1>Makieta: „Labirynt liczbowy” na ekranie</h1>
  <p class="lead">Droga zaczyna się na starcie (lewy górny róg). Stuknięcie kratki obok końca drogi (bez skosów) przedłuża drogę; stuknięcie kratki wcześniej na drodze ucina drogę do niej; stuknięcie kratki, która nie jest obok końca, nic nie robi. W trakcie gry karta nie ocenia kratek: droga może wejść na pułapkę. ✓ jest aktywny, gdy droga doszła do mety. Ustaw wariant, stuknij „Start” i daj urządzenie dziecku; strzałka w lewym górnym rogu wraca tutaj.</p>
  <p class="lead" id="measure" hidden></p>
  <fieldset><legend>Poziom</legend>${radios(
    "level",
    data.levels.map((level) => ({ id: level.id, label: level.label })),
  )}</fieldset>
  <fieldset><legend>Po złym sprawdzeniu</legend>${radios("marks", [
    {
      id: "first",
      label: "A. Pierwsza kratka poza dobrą drogą",
      hint: "bordowa ramka na jednej kratce: tu dziecko zgubiło liczenie; dalej droga zostaje zielona",
    },
    {
      id: "every",
      label: "B. Każda zła kratka",
      hint: "bordowa ramka na każdej kratce, której liczba nie jest następną po poprzedniej kratce drogi (pułapka albo skrót)",
    },
    {
      id: "tail",
      label: "C. Pierwsza zła kratka i droga za nią",
      hint: "ramka jak w A, a droga od tej kratki do mety staje się bordowa",
    },
  ])}</fieldset>
  <fieldset><legend>Prowadzenie palcem</legend>${radios("drag", [
    { id: "off", label: "Tylko stuknięcia", hint: "każda kratka osobnym stuknięciem" },
    {
      id: "on",
      label: "Stuknięcia i prowadzenie palcem",
      hint: "palec przeciągnięty od drogi dokłada kolejne sąsiednie kratki, a cofnięty po drodze ją ucina; stuknięcia działają dalej",
    },
  ])}</fieldset>
  <fieldset><legend>Trafienie w małą kratkę</legend>${radios("snap", [
    { id: "exact", label: "Dokładnie w kratkę", hint: "liczy się kratka pod palcem" },
    {
      id: "near",
      label: "Z zapasem przy końcu drogi",
      hint: "stuknięcie do 1,5 kratki od końca drogi trafia w najbliższą wolną kratkę obok końca; kratki drogi dalej ucina się dokładnie",
    },
  ])}</fieldset>
  <fieldset><legend>Wygląd drogi</legend>${radios("look", [
    {
      id: "line",
      label: "Gruba linia pod liczbami",
      hint: "linia w kolorze akcentu przez środki kratek; półprzezroczysta, liczby leżą na niej i zostają czytelne",
    },
    { id: "cells", label: "Linia i podświetlone kratki", hint: "jak wyżej, a kratki drogi mają blade tło akcentu" },
  ])}</fieldset>
  <fieldset><legend>Start i meta</legend>${radios("labels", [
    { id: "frames", label: "Tylko grube ramki", hint: "bez tekstu w widoku gry" },
    { id: "text", label: "Ramki i napisy „Start” / „Meta”", hint: "jak na papierze" },
  ])}</fieldset>
  <fieldset><legend>Postać przy pochwale</legend>${radios("character", CHARACTERS)}</fieldset>
  <div class="row"><button id="start" class="primary">Start</button><button id="resume" hidden>Wróć do gry</button><button id="solve" hidden>Podpowiedź dla testu: ułóż dobrą drogę</button></div>
  <p class="note">Strona tymczasowa, nie jest częścią PrintoKids. Zapamiętuje tylko wybrany wariant (localStorage tego urządzenia).</p>
</section>`;

const game = `
<section id="game" hidden>
  <button id="exit" aria-label="Wyjdź"><svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg></button>
  <div id="boardWrap"><svg id="board" aria-label="Plansza"></svg><img id="cheer" alt="" hidden /><div id="stars"></div></div>
  <div id="bottom">
    <button id="check" aria-label="Sprawdź"><svg viewBox="0 0 100 100"><path d="M24 52 L43 70 L77 32" /></svg></button>
    <button id="next" aria-label="Nowa karta" hidden><svg viewBox="0 0 100 100"><path d="M22 50 H74 M54 28 L76 50 L54 72" /></svg></button>
  </div>
</section>`;

const script = `
const DATA = ${JSON.stringify(data)};
// Jednostki planszy: kratka C×C, pas na napis C*0.55 nad i pod kratką (tylko z napisami), margines PAD.
const C = 10, PAD = 1.2, BAND = 5.5;
const CRAYONS = ["red", "blue", "green", "orange", "purple", "brown"];
const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const KEY = "mockup-number-maze-v1";
const opts = Object.assign(
  { level: "poziom1", marks: "first", drag: "off", snap: "exact", look: "line", labels: "frames", character: "kot" },
  JSON.parse(localStorage.getItem(KEY) || "{}"),
);
let game = null;
let gameId = 0;
let lastCellPx = null;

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
  $("solve").hidden = game === null || game.solved;
  if (lastCellPx !== null) {
    $("measure").hidden = false;
    $("measure").textContent = "Ostatnia plansza (" + game.level.id.replace("poziom", "Poziom ") + ") miała na tym ekranie kratkę ok. "
      + lastCellPx.size + " px (ekran " + lastCellPx.screen + "). Cel z innych kart: co najmniej 56 px.";
  }
  $("setup").hidden = false;
  $("game").hidden = true;
}

function readSetup() {
  for (const name of Object.keys(opts)) {
    const input = document.querySelector('input[name="' + name + '"]:checked');
    if (input) opts[name] = input.value;
  }
  localStorage.setItem(KEY, JSON.stringify(opts));
}

function newGame() {
  const level = DATA.levels.find((l) => l.id === opts.level);
  const card = level.cards[Math.floor(Math.random() * level.cards.length)];
  // path: kratki drogi dziecka od startu; wrong: kratki z bordową ramką po ostatnim sprawdzeniu.
  game = { id: ++gameId, level, card, path: [0], wrong: new Set(), tailFrom: -1, dirty: true, solved: false };
  $("cheer").hidden = true;
  $("stars").innerHTML = "";
  showGame();
}

function bandH() { return opts.labels === "text" ? BAND : 0; }
function boardSize() {
  const { cols, rows } = game.level;
  return { w: cols * C + 2 * PAD, h: rows * C + 2 * PAD + 2 * bandH() };
}

function showGame() {
  $("setup").hidden = true;
  $("game").hidden = false;
  const { w, h } = boardSize();
  document.body.style.setProperty("--board-aspect", String(w / h));
  $("board").dataset.card = "";
  draw();
  requestAnimationFrame(measure);
}

function measure() {
  const svg = $("board");
  const box = svg.getBoundingClientRect();
  const { w, h } = boardSize();
  const scale = Math.min(box.width / w, box.height / h);
  lastCellPx = { size: Math.round(scale * C), screen: window.innerWidth + "×" + window.innerHeight };
}

const goal = () => game.level.cols * game.level.rows - 1;
const end = () => game.path[game.path.length - 1];
function isNeighbour(a, b) {
  const cols = game.level.cols;
  const ra = Math.floor(a / cols), ca = a % cols, rb = Math.floor(b / cols), cb = b % cols;
  return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
}
function centre(cell) {
  const cols = game.level.cols;
  return { x: (cell % cols) * C + C / 2, y: Math.floor(cell / cols) * C + C / 2 + bandH() };
}

/** Zmiana drogi przez kratkę: wcześniejsza kratka drogi ucina, wolna kratka obok końca przedłuża. */
function apply(cell) {
  const at = game.path.indexOf(cell);
  if (at >= 0) {
    if (at === game.path.length - 1) return false;
    game.path.length = at + 1;
    for (const c of [...game.wrong]) if (!game.path.includes(c)) game.wrong.delete(c);
    if (game.tailFrom >= 0 && !game.path.includes(game.tailFrom)) game.tailFrom = -1;
    game.dirty = true;
    return true;
  }
  if (end() === goal()) return false; // droga skończyła się na mecie
  if (!isNeighbour(end(), cell)) return false;
  game.path.push(cell);
  game.dirty = true;
  return true;
}

function boardPoint(event) {
  const svg = $("board");
  const p = svg.createSVGPoint();
  p.x = event.clientX;
  p.y = event.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function cellAt(pt) {
  const { cols, rows } = game.level;
  const col = Math.floor(pt.x / C), row = Math.floor((pt.y - bandH()) / C);
  if (col < 0 || col >= cols || row < 0 || row >= rows) return -1;
  return row * cols + col;
}
/** Kratka, w którą trafia stuknięcie; z zapasem: najbliższa wolna kratka obok końca, do 1,5 kratki od końca. */
function target(pt) {
  const cell = cellAt(pt);
  if (opts.snap !== "near") return cell;
  if (cell >= 0 && (game.path.includes(cell) || isNeighbour(end(), cell))) return cell;
  if (end() === goal()) return cell;
  const e = centre(end());
  if (Math.hypot(pt.x - e.x, pt.y - e.y) > 1.5 * C) return cell;
  const { cols, rows } = game.level;
  let best = -1, bestD = Infinity;
  for (const n of [end() - cols, end() + cols, end() % cols > 0 ? end() - 1 : -1, end() % cols < cols - 1 ? end() + 1 : -1]) {
    if (n < 0 || n >= cols * rows || game.path.includes(n)) continue;
    const c = centre(n);
    const d = Math.hypot(pt.x - c.x, pt.y - c.y);
    if (d < bestD) { best = n; bestD = d; }
  }
  return best >= 0 ? best : cell;
}

let dragging = null; // pointerId prowadzenia palcem
function onDown(event) {
  if (game.solved) return;
  event.preventDefault();
  const cell = target(boardPoint(event));
  if (cell < 0) return;
  const onPath = game.path.includes(cell);
  const changed = apply(cell);
  if (changed) draw();
  if (opts.drag === "on" && (onPath || changed)) {
    dragging = event.pointerId;
    $("board").setPointerCapture(event.pointerId);
  }
}
function onMove(event) {
  if (dragging !== event.pointerId || game.solved) return;
  const cell = cellAt(boardPoint(event));
  if (cell < 0 || cell === end()) return;
  // Cofnięcie palca na poprzednią kratkę drogi ucina drogę; wejście w wolną kratkę obok końca ją przedłuża.
  if (apply(cell)) draw();
}
function onUp(event) {
  if (dragging === event.pointerId) dragging = null;
}

function canCheck() {
  return !game.solved && game.dirty && end() === goal();
}

/** Kratki drogi dziecka, których liczba nie jest następną po poprzedniej kratce drogi. */
function brokenSteps() {
  const v = game.card.v, step = game.level.step;
  const out = [];
  for (let i = 1; i < game.path.length; i += 1) {
    if (v[game.path[i]] !== v[game.path[i - 1]] + step) out.push(game.path[i]);
  }
  return out;
}

function check() {
  if (!canCheck()) return;
  game.dirty = false;
  const broken = brokenSteps();
  if (broken.length === 0) {
    game.solved = true;
    game.wrong.clear();
    game.tailFrom = -1;
    praise();
  } else if (opts.marks === "every") {
    game.wrong = new Set(broken);
  } else {
    game.wrong = new Set([broken[0]]);
    game.tailFrom = opts.marks === "tail" ? broken[0] : -1;
  }
  draw();
}

function praise() {
  const cheer = $("cheer");
  if (opts.character) {
    cheer.src = "/characters/" + opts.character + ".webp";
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

function draw() {
  const { level, card } = game;
  const { cols, rows } = level;
  const svg = $("board");
  const band = bandH();
  const { w, h } = boardSize();
  if (svg.dataset.card !== String(game.id) + opts.labels) {
    svg.dataset.card = String(game.id) + opts.labels;
    svg.innerHTML = "";
    svg.setAttribute("viewBox", -PAD + " " + -PAD + " " + w + " " + h);
    svg.style.touchAction = opts.drag === "on" ? "none" : "manipulation";
    el("rect", { x: 0, y: band, width: cols * C, height: rows * C, fill: "var(--card)" }, svg);
    el("g", { id: "tint" }, svg);
    const grid = el("g", { fill: "none", stroke: "var(--foreground)", "stroke-width": 0.18 }, svg);
    for (let c = 1; c < cols; c += 1) el("line", { x1: c * C, y1: band, x2: c * C, y2: band + rows * C }, grid);
    for (let r = 1; r < rows; r += 1) el("line", { x1: 0, y1: band + r * C, x2: cols * C, y2: band + r * C }, grid);
    el("rect", { x: 0, y: band, width: cols * C, height: rows * C, fill: "none", stroke: "var(--foreground)", "stroke-width": 0.45 }, svg);
    for (const cell of [0, cols * rows - 1]) {
      const x = (cell % cols) * C, y = Math.floor(cell / cols) * C + band;
      el("rect", { x: x + 0.45, y: y + 0.45, width: C - 0.9, height: C - 0.9, rx: 0.7, fill: "none", stroke: "var(--foreground)", "stroke-width": 0.75 }, svg);
    }
    if (band > 0) {
      const t1 = el("text", { x: C / 2, y: band - 1.4, "font-size": 3.4, "text-anchor": "middle", "font-weight": 700, fill: "var(--foreground)" }, svg);
      t1.textContent = "Start";
      const t2 = el("text", { x: cols * C - C / 2, y: band + rows * C + 4, "font-size": 3.4, "text-anchor": "middle", "font-weight": 700, fill: "var(--foreground)" }, svg);
      t2.textContent = "Meta";
    }
    el("g", { id: "route" }, svg);
    const nums = el("g", { id: "nums", "font-weight": 700, "text-anchor": "middle", fill: "var(--foreground)",
    }, svg);
    card.v.forEach((value, cell) => {
      const { x, y } = centre(cell);
      const size = value >= 100 ? 3.3 : 4.1;
      const t = el("text", { x, y: y + size * 0.36, "font-size": size }, nums);
      t.textContent = String(value);
    });
    el("g", { id: "marks" }, svg);
  }
  // Droga i ramki rysują się przy każdej zmianie, liczby raz na kartę.
  const tint = document.getElementById("tint");
  tint.innerHTML = "";
  if (opts.look === "cells") {
    for (const cell of game.path) {
      const x = (cell % cols) * C, y = Math.floor(cell / cols) * C + band;
      el("rect", { x, y, width: C, height: C, fill: "var(--primary)", opacity: 0.16 }, tint);
    }
  }
  const route = document.getElementById("route");
  route.innerHTML = "";
  const lineW = 2.6;
  const tailAt = game.tailFrom >= 0 ? game.path.indexOf(game.tailFrom) : -1;
  const pts = game.path.map(centre);
  const good = tailAt >= 0 ? pts.slice(0, tailAt + 1) : pts;
  const lineAttrs = { fill: "none", "stroke-width": lineW, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-opacity": 0.65 };
  if (good.length > 1) el("polyline", { ...lineAttrs, points: good.map((p) => p.x + "," + p.y).join(" "), stroke: "var(--primary)" }, route);
  if (tailAt >= 0) {
    el("polyline", { ...lineAttrs, points: pts.slice(tailAt - 1).map((p) => p.x + "," + p.y).join(" "), stroke: "var(--destructive)", class: "wrong" }, route);
  }
  const s = centre(0);
  el("circle", { cx: s.x, cy: s.y, r: lineW * 0.9, fill: "var(--primary)" }, route);
  // Koniec drogi: kółko, które mówi „stąd dalej”; na mecie zostaje pełne.
  const e = centre(end());
  if (!game.solved && end() !== goal()) {
    el("circle", { cx: e.x, cy: e.y, r: C * 0.36, fill: "none", stroke: "var(--primary)", "stroke-width": 0.8, class: "pulse" }, route);
  }
  el("circle", { cx: e.x, cy: e.y, r: lineW * 0.9, fill: tailAt >= 0 ? "var(--destructive)" : "var(--primary)" }, route);
  const marks = document.getElementById("marks");
  marks.innerHTML = "";
  for (const cell of game.wrong) {
    const x = (cell % cols) * C, y = Math.floor(cell / cols) * C + band;
    el("rect", { x: x + 0.6, y: y + 0.6, width: C - 1.2, height: C - 1.2, rx: 0.8, fill: "none", stroke: "var(--destructive)", "stroke-width": 1.1, class: "wrong" }, marks);
  }
  $("check").hidden = game.solved;
  $("check").disabled = !canCheck();
  $("next").hidden = !game.solved;
}

const board = $("board");
board.addEventListener("pointerdown", onDown);
board.addEventListener("pointermove", onMove);
board.addEventListener("pointerup", onUp);
board.addEventListener("pointercancel", onUp);
$("start").addEventListener("click", () => { readSetup(); newGame(); });
$("resume").addEventListener("click", () => { readSetup(); showGame(); });
$("solve").addEventListener("click", () => { readSetup(); game.path = [...game.card.p]; game.dirty = true; game.wrong.clear(); game.tailFrom = -1; showGame(); });
$("exit").addEventListener("click", showSetup);
$("check").addEventListener("click", check);
$("next").addEventListener("click", newGame);
window.addEventListener("resize", () => { if (!$("game").hidden) requestAnimationFrame(measure); });
showSetup();
`;

const html = `<!doctype html>
<!-- Tymczasowa makieta „Labiryntu liczbowego” na ekranie. Nie jest częścią produktu; usunąć przed wydaniem na prod.
     Generowana przez context/changes/number-maze-on-screen/mockup.mts; nie edytuj ręcznie. -->
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Makieta: „Labirynt liczbowy” na ekranie</title>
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

      #setup { max-width: 40rem; margin: 0 auto; padding: 16px 16px 40px; -webkit-user-select: text; user-select: text; }
      #setup h1 { font-size: 1.4rem; margin: 8px 0; }
      .lead, .note { color: var(--muted-foreground); line-height: 1.45; }
      #measure { color: var(--foreground); font-weight: 600; }
      fieldset { border: 1px solid var(--border); border-radius: 12px; margin: 12px 0; padding: 8px 12px 12px; background: var(--card); }
      legend { font-weight: 600; padding: 0 6px; }
      .opt { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
      .opt input { width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--primary); flex: none; }
      .opt small { display: block; color: var(--muted-foreground); }
      .row { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0; }
      .row button { padding: 10px 18px; border-radius: 10px; border: 1px solid var(--border); background: var(--card); }
      .row .primary { background: var(--primary); color: var(--primary-foreground); border-color: var(--primary); }

      /* Układ jak PlayShell: strzałka, plansza, przyciski; w poziomie plansza na środku, przyciski z prawej. */
      #game {
        position: fixed; inset: 0; display: grid; gap: 8px; overflow: hidden;
        grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto;
        padding: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left));
      }
      #exit { width: 44px; height: 44px; border: none; background: none; padding: 8px; color: var(--muted-foreground); }
      #exit svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
      #boardWrap { position: relative; min-height: 0; min-width: 0; container-type: size; }
      #board { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; font-family: system-ui, sans-serif; cursor: pointer; }
      #bottom { display: flex; align-items: center; justify-content: center; }
      @media (orientation: landscape) and (min-aspect-ratio: 5/4) {
        #game { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); }
        #exit { position: absolute; top: max(6px, env(safe-area-inset-top)); left: max(6px, env(safe-area-inset-left)); }
        #boardWrap { grid-column: 2; height: 100%; aspect-ratio: var(--board-aspect); }
        #bottom { grid-column: 3; }
      }
      .pulse { transform-box: fill-box; transform-origin: center; animation: pulse 1.1s ease-in-out infinite; }
      .wrong { animation: blink 0.45s 2; }
      #check, #next { width: 64px; height: 64px; border-radius: 50%; border: none; background: var(--primary); padding: 0; box-shadow: 0 2px 6px rgb(0 0 0 / 0.2); }
      @media (orientation: landscape) and (min-aspect-ratio: 5/4) { #check, #next { width: 80px; height: 80px; } }
      #check svg, #next svg { width: 100%; height: 100%; }
      #check path, #next path { fill: none; stroke: var(--primary-foreground); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }
      #check:disabled { opacity: 0.25; cursor: default; }
      #next { animation: pop 0.4s ease-out; }
      #cheer { position: absolute; top: 50%; left: 50%; width: 55cqmin; height: 55cqmin; object-fit: contain; pointer-events: none;
        transform: translate(-50%, -50%); filter: drop-shadow(0 4px 8px rgb(0 0 0 / 0.25)); animation: cheer 2.2s ease-out both; }
      #stars { position: absolute; inset: 0; pointer-events: none; }
      .star { position: absolute; top: 50%; left: 50%; width: 7cqmin; height: 7cqmin; opacity: 0;
        clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
        animation: star 1.1s ease-out both; }
      @keyframes pulse { 50% { transform: scale(1.2); opacity: 0.45; } }
      @keyframes blink { 50% { opacity: 0.15; } }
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
      @media (prefers-reduced-motion: reduce) { .pulse, .wrong, #next, #cheer, .star { animation: none; } .star { display: none; } }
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
console.log(`public/mockup-number-maze.html: ${data.levels.map((l) => `${l.id} ${l.cards.length}`).join(", ")}`);
