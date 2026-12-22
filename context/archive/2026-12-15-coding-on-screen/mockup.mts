// Klikalna makieta karty kodowania rozwiązywanej na ekranie (S-68, PRD US-50, Open Questions 30). Bierze prawdziwe
// karty z generatora (src/lib/coding/generate.ts) i kolory motywu (src/styles/global.css), a pisze jedną samodzielną
// stronę bez frameworka i bez skryptów z zewnątrz: public/mockup-coding.html (tymczasowa; usunięta w fazie
// implementacji S-68, decyzje w mockup-decisions.md).
// Strona nie zapisuje niczego poza wybranym wariantem w localStorage tego urządzenia. To nie jest kod produktu.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/coding-on-screen/mockup.mts
import { readFileSync, writeFileSync } from "node:fs";
import { t } from "../../../src/i18n/t.ts";
import { levelLabel } from "../../../src/lib/level-text.ts";
import { codingKey, groupSteps, type CodingCard } from "../../../src/lib/coding/card.ts";
import { generateCodingCard } from "../../../src/lib/coding/generate.ts";
import { CODING_LEVELS, CODING_MODES, type CodingLevel, type CodingMode } from "../../../src/lib/coding/levels.ts";

const OUT = new URL("../../../public/mockup-coding.html", import.meta.url);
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

/**
 * Karta makiety: przeszkody (wiersze jako „0101”), start i meta [kolumna, wiersz], polecenia drogi [liczba, kierunek]
 * (na Poziomach 1–3 każde ma liczbę 1) i obrazki trybu Wykonaj.
 */
type Compact = {
  b: string[];
  s: [number, number];
  g: [number, number];
  c: [number, string][];
  t: { k: string; at: [number, number]; goal: boolean }[];
};

function compact(card: CodingCard, level: CodingLevel): Compact {
  return {
    b: card.blocked.map((row) => row.map((blocked) => (blocked ? "1" : "0")).join("")),
    s: [card.start[0], card.start[1]],
    g: [card.goal[0], card.goal[1]],
    c: level.grouped ? groupSteps(card.path) : card.path.map((dir) => [1, dir]),
    t: card.targets.map((t) => ({ k: t.kind, at: [t.cell[0], t.cell[1]], goal: t.isGoal })),
  };
}

function cardsFor(level: CodingLevel, mode: CodingMode): Compact[] {
  const cards: Compact[] = [];
  let previous: string | null = null;
  for (let guard = 0; cards.length < CARDS_PER_LEVEL && guard < CARDS_PER_LEVEL * 5; guard += 1) {
    const card = generateCodingCard(Math.random, previous, level, mode);
    if (card === null) continue;
    previous = codingKey(card);
    cards.push(compact(card, level));
  }
  if (cards.length < CARDS_PER_LEVEL) throw new Error(`za mało kart ${level.id} ${mode.id}: ${cards.length}`);
  return cards;
}

const data = {
  levels: CODING_LEVELS.map((level) => ({
    id: level.id,
    label: `${levelLabel("pl", level.name)} (${t("pl", level.descriptionKey)})`,
    cols: level.cols,
    rows: level.rows,
    grouped: level.grouped,
    example: level.exampleCells,
    cards: Object.fromEntries(CODING_MODES.map((mode) => [mode.id, cardsFor(level, mode)])),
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
  <h1>Makieta: kodowanie na ekranie</h1>
  <p class="lead">Zapisz: dziecko wstawia strzałki w pola pod kratką jak symbole w sudoku: strzałka z palety, potem pola (stempel; ponowne stuknięcie tą samą strzałką czyści pole), albo pole, potem strzałka. Szare pola przykładu są podane i nie da się ich zmienić. ✓ jest aktywny, gdy każde pole jest pełne. Wykonaj: dziecko stuka obrazek, do którego doszło (obwódka), ✓ sprawdza; zły obrazek dostaje bordową ramkę. Ustaw wariant, stuknij „Start” i daj urządzenie dziecku; strzałka w lewym górnym rogu wraca tutaj.</p>
  <p class="lead" id="measure" hidden></p>
  <fieldset><legend>Tryb</legend>${radios("mode", [
    { id: "zapisz", label: "Zapisz", hint: "dziecko zapisuje drogę do mety" },
    { id: "wykonaj", label: "Wykonaj", hint: "dziecko idzie za strzałkami i stuka obrazek" },
  ])}</fieldset>
  <fieldset><legend>Poziom</legend>${radios(
    "level",
    data.levels.map((level) => ({ id: level.id, label: level.label })),
  )}</fieldset>
  <fieldset><legend>Zapisz: po złym sprawdzeniu</legend>${radios("marks", [
    {
      id: "every",
      label: "A. Każde złe pole",
      hint: "bordowa ramka na każdym polu, które różni się od drogi karty na tym miejscu (po jednym zgubionym kroku często prawie wszystkie dalsze)",
    },
    {
      id: "first",
      label: "B. Pierwsze złe pole",
      hint: "bordowa ramka na jednym polu: tu droga dziecka rozchodzi się z dobrą",
    },
    {
      id: "walk",
      label: "C. Postać idzie po strzałkach dziecka",
      hint: "postać idzie po kratce krok po kroku według pól (bieżące pole podświetlone); droga za nią w kolorze akcentu, od pierwszego złego kroku bordowa; staje przed przeszkodą albo brzegiem i się trzęsie; pole, na którym stanęła (albo pierwsze złe pole, gdy doszła nie tam), dostaje bordową ramkę. Po dobrym sprawdzeniu dochodzi do mety",
    },
  ])}</fieldset>
  <fieldset><legend>Zapisz, Poziom 4: wpisanie „n →”</legend>${radios("entry", [
    {
      id: "strip",
      label: "A. Strzałka z palety, liczba z paska liczb",
      hint: "paleta jak na Poziomach 1–3 (strzałki i stempel); przy zaznaczonym polu pod paletą pasek liczb 1–9, liczba trafia tylko w zaznaczone pole (jak liczby w Sekwencjach)",
    },
    {
      id: "count",
      label: "B. Każde stuknięcie strzałki to jedna kratka",
      hint: "zaznaczone pole: pierwsze stuknięcie → daje „1 →”, każde następne tą samą strzałką „2 →”, „3 →”…; inna strzałka zaczyna od 1; stempel: stuknięcie pola z tą samą strzałką dodaje kratkę; gumka czyści pole",
    },
    {
      id: "two",
      label: "C. Dwie palety: liczby i strzałki",
      hint: "pod polami zawsze rząd liczb 1–9 i rząd strzałek; pole ma dwie części; liczbę i strzałkę wstawia się osobno, stemplem albo pole, potem symbol",
    },
  ])}</fieldset>
  <fieldset><legend>Zapisz: pole, potem strzałka</legend>${radios("advance", [
    { id: "off", label: "Zaznaczenie znika", hint: "jak w sudoku: po wstawieniu pole nie jest już zaznaczone" },
    {
      id: "on",
      label: "Zaznaczenie przechodzi na następne puste pole",
      hint: "droga pisze się po kolei, jak w zeszycie; w wariancie B Poziomu 4 zaznaczenie zostaje (liczenie stuknięć)",
    },
  ])}</fieldset>
  <fieldset><legend>Postać na starcie i przy pochwale</legend>${radios("character", CHARACTERS)}</fieldset>
  <div class="row"><button id="start" class="primary">Start</button><button id="resume" hidden>Wróć do gry</button><button id="solve" hidden>Dla testu: wpisz dobrą drogę</button><button id="spoil" hidden>Dla testu: wpisz drogę z błędem</button></div>
  <p class="note">Strona tymczasowa, nie jest częścią PrintoKids. Zapamiętuje tylko wybrany wariant (localStorage tego urządzenia).</p>
</section>`;

const ARROW_PATH = "M-3.2 0 H3.2 M1 -2.2 L3.2 0 L1 2.2";

const game = `
<section id="game" hidden>
  <button id="exit" aria-label="Wyjdź"><svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg></button>
  <div id="boardWrap"><svg id="board" aria-label="Plansza"></svg><img id="cheer" alt="" hidden /><div id="stars"></div></div>
  <div id="panel">
    <div id="boxes"></div>
    <div id="controls">
      <div id="palettes"><div id="numbers" class="palette"></div><div id="arrows" class="palette"></div></div>
      <button id="check" aria-label="Sprawdź"><svg viewBox="0 0 100 100"><path d="M24 52 L43 70 L77 32" /></svg></button>
      <button id="next" aria-label="Nowa karta" hidden><svg viewBox="0 0 100 100"><path d="M22 50 H74 M54 28 L76 50 L54 72" /></svg></button>
    </div>
  </div>
</section>`;

const script = `
const DATA = ${JSON.stringify(data)};
const C = 10, PAD = 1.2;
const DIRS = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
const ROT = { R: 0, D: 90, L: 180, U: 270 };
const ARROW = "${ARROW_PATH}";
const CRAYONS = ["red", "blue", "green", "orange", "purple", "brown"];
const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const KEY = "mockup-coding-v1";
const opts = Object.assign(
  { mode: "zapisz", level: "poziom1", marks: "first", entry: "strip", advance: "off", character: "kot" },
  JSON.parse(localStorage.getItem(KEY) || "{}"),
);
let game = null;
let gameId = 0;
let lastPx = null;
let walkTimer = null;

function el(name, attrs, parent) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}
function arrowSvg(dir, cls) {
  return '<svg class="' + (cls || "arrow") + '" viewBox="-4 -4 8 8"><path transform="rotate(' + ROT[dir] + ')" d="' + ARROW + '" /></svg>';
}

function showSetup() {
  stopWalk();
  for (const [name, value] of Object.entries(opts)) {
    const input = document.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (input) input.checked = true;
  }
  const live = game !== null && !game.solved;
  $("resume").hidden = !live;
  $("solve").hidden = !live;
  $("spoil").hidden = !live || game.mode !== "zapisz";
  if (lastPx !== null) {
    $("measure").hidden = false;
    $("measure").textContent = "Ostatnia plansza (" + lastPx.what + ") miała na tym ekranie kratkę ok. " + lastPx.cell
      + " px i pole odpowiedzi ok. " + lastPx.box + " px (ekran " + lastPx.screen + "). Cel z innych kart: co najmniej 44–56 px.";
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
  stopWalk();
  const level = DATA.levels.find((l) => l.id === opts.level);
  const mode = opts.mode;
  const list = level.cards[mode];
  const card = list[Math.floor(Math.random() * list.length)];
  // boxes: pola odpowiedzi {n, d, given}; Poziomy 1–3 mają zawsze n = 1.
  const boxes = card.c.map(([n, d], i) => {
    const given = mode === "wykonaj" || i < level.example;
    return given ? { n, d, given: true } : { n: level.grouped ? null : 1, d: null, given: false };
  });
  game = { id: ++gameId, level, mode, card, boxes, tool: null, selected: null, dirty: true, solved: false,
    wrong: new Set(), walk: null, pick: -1, wrongPick: false, at: card.s.slice(), shake: false, current: -1 };
  $("cheer").hidden = true;
  $("stars").innerHTML = "";
  showGame();
}

function showGame() {
  $("setup").hidden = true;
  $("game").hidden = false;
  const { cols, rows } = game.level;
  document.body.style.setProperty("--board-aspect", String((cols * C + 2 * PAD) / (rows * C + 2 * PAD)));
  document.body.dataset.grouped = String(game.level.grouped);
  document.body.dataset.mode = game.mode;
  $("board").dataset.card = "";
  buildPalette();
  draw();
  requestAnimationFrame(() => { layoutBoxes(); measure(); });
}

// ---- zasady wstawiania ----
const grouped = () => game.level.grouped;
const full = (b) => b.d !== null && b.n !== null;
function nextEmpty(from) {
  const n = game.boxes.length;
  for (let k = 1; k <= n; k += 1) {
    const i = (from + k) % n;
    if (!game.boxes[i].given && !full(game.boxes[i])) return i;
  }
  return null;
}
function changed(i) {
  game.dirty = true;
  game.wrong.delete(i);
  if (opts.marks === "walk") { game.wrong.clear(); resetWalk(); }
}
function afterWrite(i) {
  if (grouped() && opts.entry === "count") return; // zaznaczenie zostaje, kolejne stuknięcia liczą kratki
  if (!full(game.boxes[i])) return;
  game.selected = opts.advance === "on" ? nextEmpty(i) : null;
}
/** Wstawia symbol (strzałkę, liczbę albo gumkę) w pole; stamp: czy to stempel (ponowne stuknięcie tym samym czyści). */
function put(i, sym, stamp) {
  const b = game.boxes[i];
  if (sym === "eraser") {
    b.d = null;
    b.n = grouped() ? null : 1;
  } else if (typeof sym === "number") {
    b.n = stamp && b.n === sym ? null : sym;
  } else if (grouped() && opts.entry === "count") {
    if (b.d === sym) b.n = Math.min(9, (b.n || 0) + 1);
    else { b.d = sym; b.n = 1; }
  } else {
    b.d = stamp && b.d === sym ? null : sym;
  }
  changed(i);
}
function tapBox(i) {
  if (game.solved || game.walk || game.mode !== "zapisz") return;
  const b = game.boxes[i];
  if (b.given) { game.selected = null; draw(); return; }
  if (game.tool === null) {
    game.selected = game.selected === i ? null : i;
  } else {
    put(i, game.tool, true);
  }
  draw();
}
function tapTool(sym) {
  if (game.solved || game.walk) return;
  if (game.selected !== null && game.tool === null) {
    const i = game.selected;
    put(i, sym, false);
    if (sym === "eraser") game.selected = null;
    else afterWrite(i);
  } else if (typeof sym === "number" && grouped() && opts.entry === "strip") {
    // liczby z paska trafiają tylko w zaznaczone pole
  } else {
    game.selected = null;
    game.tool = game.tool === sym ? null : sym;
  }
  draw();
}

// ---- sprawdzenie ----
function canCheck() {
  if (game.solved || game.walk || !game.dirty) return false;
  if (game.mode === "wykonaj") return game.pick >= 0;
  return game.boxes.every(full);
}
function blockedAt(x, y) {
  const { cols, rows } = game.level;
  return x < 0 || y < 0 || x >= cols || y >= rows || game.card.b[y][x] === "1";
}
function check() {
  if (!canCheck()) return;
  game.dirty = false;
  game.selected = null;
  game.tool = null;
  if (game.mode === "wykonaj") {
    const ok = game.card.t[game.pick].goal;
    game.wrongPick = !ok;
    if (ok) { game.solved = true; praise(); }
    draw();
    return;
  }
  const wrong = [];
  game.boxes.forEach((b, i) => { const [n, d] = game.card.c[i]; if (b.n !== n || b.d !== d) wrong.push(i); });
  if (opts.marks === "walk") { startWalk(wrong); return; }
  if (wrong.length === 0) { game.solved = true; praise(); }
  else game.wrong = new Set(opts.marks === "every" ? wrong : [wrong[0]]);
  draw();
}

// ---- wariant C: postać idzie po strzałkach dziecka ----
function steps() {
  const out = [];
  game.boxes.forEach((b, i) => { for (let k = 0; k < b.n; k += 1) out.push({ d: b.d, box: i }); });
  return out;
}
function resetWalk() { stopWalk(); game.walk = null; game.trail = null; game.at = game.card.s.slice(); game.shake = false; game.current = -1; }
function stopWalk() { if (walkTimer !== null) { clearInterval(walkTimer); walkTimer = null; } }
function startWalk(wrong) {
  const list = steps();
  const firstWrongBox = wrong.length ? wrong[0] : -1;
  // Krok, od którego droga jest bordowa: pierwszy krok pierwszego złego pola, który odchodzi od drogi karty.
  const good = [];
  game.card.c.forEach(([n, d]) => { for (let k = 0; k < n; k += 1) good.push(d); });
  let badFrom = list.findIndex((s, k) => s.d !== good[k]);
  game.trail = [game.card.s.slice()];
  game.badFrom = badFrom; // indeks w trail, od którego linia jest bordowa (-1: cała dobra)
  game.walk = true;
  game.at = game.card.s.slice();
  let k = 0;
  draw();
  walkTimer = setInterval(() => {
    if (k >= list.length) {
      stopWalk();
      game.walk = null;
      game.current = -1;
      if (wrong.length === 0) { game.solved = true; praise(); }
      else game.wrong = new Set([firstWrongBox]);
      draw();
      return;
    }
    const s = list[k];
    game.current = s.box;
    const [dx, dy] = DIRS[s.d];
    const nx = game.at[0] + dx, ny = game.at[1] + dy;
    if (blockedAt(nx, ny)) {
      stopWalk();
      game.walk = null;
      game.shake = true;
      game.current = -1;
      game.wrong = new Set([s.box]);
      draw();
      return;
    }
    game.at = [nx, ny];
    game.trail.push([nx, ny]);
    k += 1;
    draw();
  }, 320);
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

// ---- rysowanie ----
function picture(kind, cx, cy, r, parent, attrs) {
  const common = Object.assign({ fill: "none", stroke: "var(--foreground)", "stroke-width": 0.9, "stroke-linejoin": "round" }, attrs || {});
  if (kind === "circle") return el("circle", Object.assign({ cx, cy, r: r * 0.8 }, common), parent);
  if (kind === "star") {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.42 : r;
      pts.push((cx + rr * Math.cos(a)) + "," + (cy + rr * Math.sin(a)));
    }
    return el("polygon", Object.assign({ points: pts.join(" ") }, common), parent);
  }
  const s = r * 0.95;
  return el("path", Object.assign({}, common, { transform: "translate(" + cx + " " + cy + ") scale(" + s + ")",
    d: "M 0 0.85 C -1.3 0 -0.7 -1 0 -0.4 C 0.7 -1 1.3 0 0 0.85 Z", "stroke-width": 0.9 / s }), parent);
}
function flag(cx, cy, size, parent) {
  const g = el("g", {}, parent);
  const pole = cx - size * 0.3, top = cy - size / 2, w = size * 0.75, h = size * 0.5;
  el("line", { x1: pole, y1: top, x2: pole, y2: cy + size / 2, stroke: "var(--foreground)", "stroke-width": 0.5, "stroke-linecap": "round" }, g);
  el("rect", { x: pole, y: top, width: w, height: h, fill: "var(--card)", stroke: "var(--foreground)", "stroke-width": 0.25 }, g);
  for (let i = 0; i < 4; i += 1) for (let j = 0; j < 2; j += 1)
    if ((i + j) % 2 === 0) el("rect", { x: pole + (i * w) / 4, y: top + (j * h) / 2, width: w / 4, height: h / 2, fill: "var(--foreground)" }, g);
}
const centre = ([x, y]) => ({ x: x * C + C / 2, y: y * C + C / 2 });

function draw() {
  const { level, card } = game;
  const { cols, rows } = level;
  const svg = $("board");
  if (svg.dataset.card !== String(game.id)) {
    svg.dataset.card = String(game.id);
    svg.innerHTML = "";
    svg.setAttribute("viewBox", -PAD + " " + -PAD + " " + (cols * C + 2 * PAD) + " " + (rows * C + 2 * PAD));
    for (let y = 0; y < rows; y += 1) for (let x = 0; x < cols; x += 1)
      el("rect", { x: x * C, y: y * C, width: C, height: C, fill: card.b[y][x] === "1" ? "var(--muted-foreground)" : "var(--card)",
        stroke: "var(--foreground)", "stroke-width": 0.22 }, svg);
    el("rect", { x: 0, y: 0, width: cols * C, height: rows * C, fill: "none", stroke: "var(--foreground)", "stroke-width": 0.5 }, svg);
    if (game.mode === "zapisz") { const g = centre(card.g); flag(g.x, g.y, C * 0.66, svg); }
    const picks = el("g", { id: "picks" }, svg);
    card.t.forEach((t, i) => {
      const c = centre(t.at);
      const hit = el("rect", { x: t.at[0] * C, y: t.at[1] * C, width: C, height: C, fill: "transparent", class: "hit" }, picks);
      hit.addEventListener("click", () => tapPicture(i));
      picture(t.k, c.x, c.y, C * 0.32, picks, { "pointer-events": "none" });
    });
    el("g", { id: "trail", "pointer-events": "none" }, svg);
    el("g", { id: "ring", "pointer-events": "none" }, svg);
    el("g", { id: "who", "pointer-events": "none" }, svg);
  }
  // Ślad wariantu C.
  const trail = document.getElementById("trail");
  trail.innerHTML = "";
  if (game.trail && game.trail.length > 1) {
    const pts = game.trail.map(centre);
    const attrs = { fill: "none", "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-opacity": 0.6 };
    const bad = game.badFrom >= 0 && game.badFrom < pts.length - 1 ? game.badFrom : -1;
    const good = bad >= 0 ? pts.slice(0, bad + 1) : pts;
    if (good.length > 1) el("polyline", Object.assign({ points: good.map((p) => p.x + "," + p.y).join(" "), stroke: "var(--primary)" }, attrs), trail);
    if (bad >= 0) el("polyline", Object.assign({ points: pts.slice(bad).map((p) => p.x + "," + p.y).join(" "), stroke: "var(--destructive)" }, attrs), trail);
  }
  // Obwódka wybranego obrazka (Wykonaj).
  const ring = document.getElementById("ring");
  ring.innerHTML = "";
  if (game.pick >= 0) {
    const c = centre(card.t[game.pick].at);
    el("circle", { cx: c.x, cy: c.y, r: C * 0.44, fill: "none", stroke: game.wrongPick ? "var(--destructive)" : "var(--primary)", "stroke-width": 1.1, class: game.wrongPick ? "wrong" : "" }, ring);
  }
  // Postać na starcie (albo tam, dokąd doszła w wariancie C).
  const who = document.getElementById("who");
  who.innerHTML = "";
  const p = centre(game.at);
  const g = el("g", { class: game.shake ? "shake" : "" }, who);
  if (opts.character) {
    const size = C * 0.88;
    el("image", { href: "/characters/" + opts.character + ".webp", x: p.x - size / 2, y: p.y - size / 2, width: size, height: size }, g);
  } else {
    el("circle", { cx: p.x, cy: p.y, r: C * 0.36, fill: "var(--card)", stroke: "var(--foreground)", "stroke-width": 0.5 }, g);
    const t = el("text", { x: p.x, y: p.y + 2.2 * 0.36, "font-size": 2.2, "text-anchor": "middle", "font-weight": 700, fill: "var(--foreground)" }, g);
    t.textContent = "Start";
  }
  drawBoxes();
  drawPalette();
  $("check").hidden = game.solved;
  $("check").disabled = !canCheck();
  $("next").hidden = !game.solved;
}

function tapPicture(i) {
  if (game.solved || game.mode !== "wykonaj") return;
  game.pick = game.pick === i ? -1 : i;
  game.wrongPick = false;
  game.dirty = true;
  draw();
}

function drawBoxes() {
  const host = $("boxes");
  host.innerHTML = "";
  game.boxes.forEach((b, i) => {
    const btn = document.createElement("button");
    btn.className = "box" + (b.given ? " given" : "") + (game.selected === i ? " selected" : "") + (game.wrong.has(i) ? " wrong" : "")
      + (game.current === i ? " current" : "");
    btn.setAttribute("aria-label", "Pole " + (i + 1));
    let inner = "";
    if (grouped()) {
      const two = opts.entry === "two" && !b.given;
      inner += '<span class="num' + (two && b.n === null ? " slot" : "") + '">' + (b.n === null ? (two ? "" : (b.d !== null ? "?" : "")) : b.n) + "</span>";
      inner += b.d === null ? (two ? '<span class="slot dirslot"></span>' : "") : arrowSvg(b.d);
    } else if (b.d !== null) {
      inner = arrowSvg(b.d);
    }
    btn.innerHTML = inner;
    btn.addEventListener("click", () => tapBox(i));
    host.appendChild(btn);
  });
}

function buildPalette() {
  const arrows = $("arrows"), numbers = $("numbers");
  arrows.innerHTML = "";
  numbers.innerHTML = "";
  if (game.mode !== "zapisz") return;
  for (const d of ["L", "R", "U", "D"]) {
    const btn = document.createElement("button");
    btn.className = "tool";
    btn.dataset.sym = d;
    btn.innerHTML = arrowSvg(d);
    btn.addEventListener("click", () => tapTool(d));
    arrows.appendChild(btn);
  }
  const eraser = document.createElement("button");
  eraser.className = "tool";
  eraser.dataset.sym = "eraser";
  eraser.setAttribute("aria-label", "Gumka");
  eraser.innerHTML = '<svg class="arrow" viewBox="0 0 24 24"><path d="M4 16 L12 8 L19 15 L14 20 H8 Z M9 11 L16 18 M3 21 H21" /></svg>';
  eraser.addEventListener("click", () => tapTool("eraser"));
  arrows.appendChild(eraser);
  if (game.level.grouped && opts.entry !== "count") {
    for (let n = 1; n <= 9; n += 1) {
      const btn = document.createElement("button");
      btn.className = "tool num";
      btn.dataset.sym = String(n);
      btn.textContent = String(n);
      btn.addEventListener("click", () => tapTool(n));
      numbers.appendChild(btn);
    }
  }
}

function drawPalette() {
  for (const btn of document.querySelectorAll(".tool")) {
    const sym = btn.dataset.sym;
    btn.classList.toggle("on", String(game.tool) === sym);
    btn.disabled = game.solved || !!game.walk;
  }
  // Pasek liczb wariantu A: tylko przy zaznaczonym polu.
  const strip = game.mode === "zapisz" && grouped() && opts.entry === "strip";
  $("numbers").hidden = game.mode !== "zapisz" || !grouped() || opts.entry === "count" || (strip && game.selected === null);
  $("numbers").classList.toggle("strip", strip);
}

/** Rozmiar pól: jak największe (do 56 px), w tylu rzędach, ile trzeba, żeby pole miało co najmniej 44 px. */
function layoutBoxes() {
  const host = $("boxes");
  const n = game.boxes.length;
  const W = host.clientWidth;
  const gap = 6;
  const ratio = grouped() ? 1.55 : 1;
  let rowsN = 1, size = 0;
  for (rowsN = 1; rowsN <= 4; rowsN += 1) {
    const perRow = Math.ceil(n / rowsN);
    size = Math.min(56, Math.floor((W - gap * (perRow - 1)) / perRow / ratio));
    if (size >= 44) break;
  }
  host.style.setProperty("--box", size + "px");
  host.style.setProperty("--box-w", Math.floor(size * ratio) + "px");
  return size;
}

function measure() {
  const svg = $("board");
  const box = svg.getBoundingClientRect();
  const { cols, rows } = game.level;
  const scale = Math.min(box.width / (cols * C + 2 * PAD), box.height / (rows * C + 2 * PAD));
  const b = document.querySelector(".box");
  lastPx = {
    what: game.level.id.replace("poziom", "Poziom ") + ", " + (game.mode === "zapisz" ? "Zapisz" : "Wykonaj"),
    cell: Math.round(scale * C),
    box: b ? Math.round(b.getBoundingClientRect().height) : 0,
    screen: window.innerWidth + "×" + window.innerHeight,
  };
}

function fillAnswer(spoil) {
  stopWalk();
  if (game.mode === "wykonaj") { game.pick = game.card.t.findIndex((t) => t.goal); }
  else {
    game.boxes.forEach((b, i) => { if (!b.given) { b.n = game.card.c[i][0]; b.d = game.card.c[i][1]; } });
    if (spoil) {
      const free = game.boxes.map((b, i) => (b.given ? -1 : i)).filter((i) => i >= 0);
      const i = free[Math.floor(free.length / 2)];
      const b = game.boxes[i];
      const others = ["R", "L", "U", "D"].filter((d) => d !== b.d);
      b.d = others[Math.floor(Math.random() * others.length)];
    }
  }
  game.wrong.clear();
  game.wrongPick = false;
  game.dirty = true;
  game.selected = null;
  game.trail = null;
  game.at = game.card.s.slice();
  game.shake = false;
}

$("start").addEventListener("click", () => { readSetup(); newGame(); });
$("resume").addEventListener("click", () => { readSetup(); showGame(); });
$("solve").addEventListener("click", () => { readSetup(); fillAnswer(false); showGame(); });
$("spoil").addEventListener("click", () => { readSetup(); fillAnswer(true); showGame(); });
$("exit").addEventListener("click", showSetup);
$("check").addEventListener("click", check);
$("next").addEventListener("click", newGame);
window.addEventListener("resize", () => { if (!$("game").hidden) requestAnimationFrame(() => { layoutBoxes(); measure(); }); });
showSetup();
`;

const html = `<!doctype html>
<!-- Tymczasowa makieta kodowania na ekranie. Nie jest częścią produktu; usunąć przed wydaniem na prod.
     Generowana przez context/changes/coding-on-screen/mockup.mts; nie edytuj ręcznie. -->
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Makieta: kodowanie na ekranie</title>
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

      /* Układ jak PlayShell: strzałka, plansza, pola i paleta; w poziomie plansza z lewej, panel z prawej. */
      #game {
        position: fixed; inset: 0; display: grid; gap: 8px; overflow: hidden;
        grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto;
        padding: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left));
      }
      #exit { width: 44px; height: 44px; border: none; background: none; padding: 8px; color: var(--muted-foreground); }
      #exit svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
      #boardWrap { position: relative; min-height: 0; min-width: 0; container-type: size; }
      #board { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; font-family: system-ui, sans-serif; }
      #board .hit { cursor: pointer; }
      #panel { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
      @media (orientation: landscape) and (min-aspect-ratio: 5/4) {
        #game { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); padding-left: 56px; }
        #exit { position: absolute; top: max(6px, env(safe-area-inset-top)); left: max(6px, env(safe-area-inset-left)); }
        #panel { justify-content: center; overflow: auto; }
      }

      #boxes { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
      .box { width: var(--box-w, 48px); height: var(--box, 48px); border-radius: 8px; border: 2px solid var(--foreground); background: var(--card);
        display: flex; align-items: center; justify-content: center; gap: 2px; padding: 0; position: relative; }
      .box.given { background: var(--muted); border-color: var(--muted-foreground); color: var(--muted-foreground); cursor: default; }
      .box.selected { outline: 4px solid var(--primary); outline-offset: 1px; }
      .box.current { outline: 4px solid var(--primary); outline-offset: 1px; }
      .box.wrong { border-color: var(--destructive); box-shadow: 0 0 0 3px var(--destructive); animation: blink 0.45s 2; }
      .box .arrow { width: 62%; height: 62%; }
      [data-grouped="true"] .box .arrow { width: 46%; height: 70%; }
      .box .num { font-weight: 700; font-size: calc(var(--box, 48px) * 0.5); line-height: 1; min-width: 0.7em; text-align: center; }
      .box .slot { display: inline-block; width: 34%; height: 62%; border: 1.5px dashed var(--muted-foreground); border-radius: 4px; }
      .box .num.slot { min-width: 0; }
      .arrow path { fill: none; stroke: currentColor; stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; }
      .tool .arrow path { stroke-width: 1.3; }
      .tool svg[viewBox="0 0 24 24"] path { stroke-width: 2; }

      #controls { display: flex; align-items: center; justify-content: center; gap: 10px; }
      #palettes { display: flex; flex-direction: column; gap: 6px; align-items: center; min-width: 0; }
      .palette { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
      .tool { width: 48px; height: 48px; border-radius: 10px; border: 2px solid var(--border); background: var(--card); padding: 0;
        display: flex; align-items: center; justify-content: center; }
      .tool .arrow { width: 62%; height: 62%; }
      .tool.num { width: 40px; height: 44px; font-weight: 700; font-size: 1.25rem; }
      .tool.on { background: var(--primary); color: var(--primary-foreground); border-color: var(--primary); }
      .tool:disabled { opacity: 0.35; cursor: default; }
      [data-mode="wykonaj"] #palettes { display: none; }
      #check, #next { width: 64px; height: 64px; flex: none; border-radius: 50%; border: none; background: var(--primary); padding: 0; box-shadow: 0 2px 6px rgb(0 0 0 / 0.2); }
      @media (orientation: landscape) and (min-aspect-ratio: 5/4) { #check, #next { width: 80px; height: 80px; } .tool { width: 56px; height: 56px; } }
      #check svg, #next svg { width: 100%; height: 100%; }
      #check path, #next path { fill: none; stroke: var(--primary-foreground); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }
      #check:disabled { opacity: 0.25; cursor: default; }
      #next { animation: pop 0.4s ease-out; }

      .wrong { animation: blink 0.45s 2; }
      .shake { animation: shake 0.4s 2; transform-box: fill-box; transform-origin: center; }
      #cheer { position: absolute; top: 50%; left: 50%; width: 55cqmin; height: 55cqmin; object-fit: contain; pointer-events: none;
        transform: translate(-50%, -50%); filter: drop-shadow(0 4px 8px rgb(0 0 0 / 0.25)); animation: cheer 2.2s ease-out both; }
      #stars { position: absolute; inset: 0; pointer-events: none; }
      .star { position: absolute; top: 50%; left: 50%; width: 7cqmin; height: 7cqmin; opacity: 0;
        clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
        animation: star 1.1s ease-out both; }
      @keyframes blink { 50% { opacity: 0.25; } }
      @keyframes shake { 25% { transform: translateX(-1.2px); } 75% { transform: translateX(1.2px); } }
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
      @media (prefers-reduced-motion: reduce) { .wrong, .shake, #next, #cheer, .star { animation: none; } .star { display: none; } }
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
console.log(
  `public/mockup-coding.html: ${data.levels
    .map((l) => `${l.id} ${Object.values(l.cards).map((c) => c.length).join("/")}`)
    .join(", ")}`,
);
