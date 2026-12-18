// Klikalna makieta liczb na karcie Sekwencji rozwiązywanej na ekranie (GitHub 636, PRD US-47). Bierze prawdziwe karty
// Poziomu 4 z generatora (src/lib/sequence/generate.ts), kształty z src/lib/sequence/shapes.ts, dzisiejsze paski z
// src/lib/sequence/play.ts i kolory motywu z src/styles/global.css, a pisze jedną samodzielną stronę bez frameworka i bez
// skryptów z zewnątrz: public/mockup-sequence-numbers.html (tymczasowa; usunąć przed wydaniem na prod, patrz change.md).
// Strona nie zapisuje niczego poza wybranym wariantem w localStorage tego urządzenia. To nie jest kod produktu.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/sequence-numbers-on-screen/mockup.mts
import { readFileSync, writeFileSync } from "node:fs";
import { generateSequenceCard } from "../../../src/lib/sequence/generate.ts";
import { sequenceLevelById } from "../../../src/lib/sequence/levels.ts";
import { sequencePalette, startPlay } from "../../../src/lib/sequence/play.ts";
import { shuffle } from "../../../src/lib/sequence/random.ts";
import { SEQUENCE_NUMBER_MAX } from "../../../src/lib/sequence/rules.ts";
import { SEQUENCE_SHAPES, sequenceShapeOutline, type SequenceShape } from "../../../src/lib/sequence/shapes.ts";

const OUT = new URL("../../../public/mockup-sequence-numbers.html", import.meta.url);
const CSS = readFileSync(new URL("../../../src/styles/global.css", import.meta.url), "utf8");
const CARDS = 40;
/** Obce liczby dokładane do odpowiedzi karty w zestawie „liczby karty”. */
const DISTRACTORS = 3;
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

/** Kształt jako znacznik SVG z miejscami na kolor ({INK}, {FILL}) i grubość ({SW}); środek i bok jak w widoku gry. */
function outlineSvg(shape: SequenceShape, size: number): string {
  const outline = sequenceShapeOutline(shape, 50, 50, size);
  const paint = 'fill="{FILL}" stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round"';
  switch (outline.kind) {
    case "circle":
      return `<circle cx="${outline.cx}" cy="${outline.cy}" r="${outline.r}" ${paint}/>`;
    case "polygon":
      return `<polygon points="${outline.points}" ${paint}/>`;
    case "path":
      return `<path d="${outline.d}" ${paint}/>`;
  }
}

/** Odpowiedzi karty i obce liczby: najpierw dziury między najmniejszą a największą odpowiedzią, potem brzegi. */
function cardNumbers(answers: readonly number[]): number[] {
  const set = new Set(answers);
  const low = Math.min(...answers);
  const high = Math.max(...answers);
  const holes = shuffle(
    Math.random,
    Array.from({ length: high - low + 1 }, (_, i) => low + i).filter((n) => !set.has(n)),
  );
  const edges: number[] = [];
  for (let step = 1; step <= SEQUENCE_NUMBER_MAX; step += 1) {
    for (const n of [high + step, low - step]) if (n >= 1 && n <= SEQUENCE_NUMBER_MAX) edges.push(n);
  }
  for (const n of [...holes, ...edges]) {
    if (set.size >= answers.length + DISTRACTORS) break;
    set.add(n);
  }
  return [...set].sort((a, b) => a - b);
}

/** Ciągły zakres od najmniejszej odpowiedzi − 1 do największej + 1, w granicach 1–20. */
function rangeNumbers(answers: readonly number[]): number[] {
  const low = Math.max(1, Math.min(...answers) - 1);
  const high = Math.min(SEQUENCE_NUMBER_MAX, Math.max(...answers) + 1);
  return Array.from({ length: high - low + 1 }, (_, i) => low + i);
}

const level = sequenceLevelById("lat7");
const cards: unknown[] = [];
let previous: string | null = null;
for (let guard = 0; cards.length < CARDS && guard < CARDS * 10; guard += 1) {
  const card = generateSequenceCard(Math.random, previous, level);
  if (card === null) continue;
  previous = card.key;
  const play = startPlay(card, Math.random);
  const answers = [...new Set(play.fields.map(({ row, gap }) => card.rows[row].values[gap]))].filter(
    (value): value is number => typeof value === "number",
  );
  if (answers.length === 0) continue;
  cards.push({
    rows: card.rows.map((row) => ({ v: row.values, g: row.gaps })),
    colors: card.shapeColors,
    palette: sequencePalette(card),
    // Dzisiejszy pasek każdego pustego pola (w kolejności czytania), null dla pola z kształtem.
    strips: [], // wariant „Dziś” (paski na pole) usunięty z kodu 2026-12-18; makieta zostaje do usunięcia przed wydaniem
    card: cardNumbers(answers),
    range: rangeNumbers(answers),
  });
}
if (cards.length < CARDS) throw new Error(`za mało kart: ${cards.length}`);

const data = {
  cols: level.fieldsPerRow,
  shapes: Object.fromEntries(
    SEQUENCE_SHAPES.map((shape) => [shape, { board: outlineSvg(shape, 60), tool: outlineSvg(shape, 70) }]),
  ),
  cards,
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
  <h1>Makieta: liczby w Sekwencjach na ekranie</h1>
  <p class="lead">Karty Poziomu 4 z prawdziwego generatora. Kształty działają jak dziś: kształt, potem pola (stempel), albo pole, potem kształt. Wariant zmienia tylko liczby. Ustaw wariant, stuknij „Start” i daj urządzenie dziecku; strzałka w lewym górnym rogu wraca tutaj. Sprawdź w pionie i w poziomie: w poziomie wszystkie przyciski stoją po prawej stronie planszy.</p>
  <p class="lead" id="measure" hidden></p>
  <fieldset><legend>Wariant liczb</legend>${radios("variant", [
    {
      id: "dzis",
      label: "Dziś (do porównania)",
      hint: "pasek 5 kolejnych liczb tylko przy zaznaczonym polu z liczbą, inny w każdym polu; bez zaznaczenia puste miejsce",
    },
    {
      id: "A",
      label: "A. Stały pasek liczb karty",
      hint: "jeden pasek dla całej karty, rosnąco, zawsze w nowym rzędzie pod kształtami (w poziomie też z prawej strony)",
    },
    {
      id: "B",
      label: "B. Liczby w palecie",
      hint: "jedna paleta: kształty, liczby karty, gumka, w pionie i w poziomie jednym blokiem",
    },
    { id: "C", label: "C. Stały pasek 1–20", hint: "cała oś liczb, zawsze widoczna; zestaw nie zależy od karty" },
    {
      id: "D",
      label: "D. Klawiatura cyfr",
      hint: "jak w krzyżówce matematycznej: zaznacz pole, wpisz cyfry (14 = 1, 4), ↵ kończy; bez zaznaczenia klawiatura jest szara",
    },
  ])}</fieldset>
  <fieldset><legend>Zestaw liczb (A i B)</legend>${radios("set", [
    {
      id: "card",
      label: "Liczby karty i 3 obce",
      hint: "każda odpowiedź karty raz, obce liczby wypełniają dziury między nimi, potem brzegi; zwykle 8–13 liczb",
    },
    {
      id: "range",
      label: "Ciągły zakres",
      hint: "od najmniejszej odpowiedzi − 1 do największej + 1; zwykle 10–18 liczb",
    },
  ])}</fieldset>
  <fieldset><legend>Liczba z paska (A, B, C)</legend>${radios("stamp", [
    {
      id: "on",
      label: "Stempel albo pole, potem liczba",
      hint: "jak kształty: liczba bez zaznaczonego pola staje się stemplem i wchodzi w każde stuknięte pole",
    },
    {
      id: "off",
      label: "Tylko pole, potem liczba",
      hint: "liczba bez zaznaczonego pola nic nie robi (jak dziś)",
    },
  ])}</fieldset>
  <fieldset><legend>Kolory</legend>${radios("colors", [
    { id: "on", label: "Kolory włączone" },
    { id: "off", label: "Czarno-białe" },
  ])}</fieldset>
  <fieldset><legend>Postać przy pochwale</legend>${radios("character", CHARACTERS)}</fieldset>
  <div class="row"><button id="start" class="primary">Start</button><button id="resume" hidden>Wróć do gry</button><button id="solve" hidden>Podpowiedź dla testu: wypełnij dobrze</button></div>
  <p class="note">Strona tymczasowa, nie jest częścią PrintoKids. Zapamiętuje tylko wybrany wariant (localStorage tego urządzenia).</p>
</section>`;

const game = `
<section id="game" hidden>
  <button id="exit" aria-label="Wyjdź"><svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg></button>
  <div id="boardWrap"><svg id="board" aria-label="Plansza"></svg><img id="cheer" alt="" hidden /><div id="stars"></div></div>
  <div id="controls">
    <div id="palette"></div>
    <div id="numbers"></div>
    <div id="action">
      <button id="check" aria-label="Sprawdź"><svg viewBox="0 0 100 100"><path d="M24 52 L43 70 L77 32" /></svg></button>
      <button id="next" aria-label="Nowa karta" hidden><svg viewBox="0 0 100 100"><path d="M22 50 H74 M54 28 L76 50 L54 72" /></svg></button>
    </div>
  </div>
</section>`;

const script = `
const DATA = ${JSON.stringify(data)};
// Jednostki planszy jak w SequencePlayBoard: pole 100, odstęp w rzędzie 20, między rzędami 30, margines 8.
const CELL = 100, GAP = 20, ROW_GAP = 30, MARGIN = 8;
const CRAYONS = ["red", "blue", "green", "orange", "purple", "brown"];
const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const KEY = "mockup-sequence-numbers-v1";
const opts = Object.assign(
  { variant: "A", set: "card", stamp: "on", colors: "on", character: "kot" },
  JSON.parse(localStorage.getItem(KEY) || "{}"),
);
let game = null;
let lastMeasure = null;

function el(name, attrs, parent) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

function ink(shape) {
  const crayon = game.card.colors[shape];
  return opts.colors === "on" && crayon ? "var(--symmetry-" + crayon + ")" : "var(--foreground)";
}

function shapeMarkup(shape, kind, sw) {
  const color = ink(shape);
  return DATA.shapes[shape][kind]
    .split("{INK}").join(color)
    .split("{FILL}").join(opts.colors === "on" ? color : "none")
    .split("{SW}").join(String(sw));
}

function numberMarkup(value, size) {
  return '<text x="50" y="' + (50 + size * 0.35) + '" fill="var(--foreground)" font-size="' + size +
    '" font-weight="700" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif">' + value + "</text>";
}

function showSetup() {
  for (const [name, value] of Object.entries(opts)) {
    const input = document.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (input) input.checked = true;
  }
  $("resume").hidden = game === null || game.solved;
  $("solve").hidden = game === null || game.solved;
  if (lastMeasure !== null) {
    $("measure").hidden = false;
    $("measure").textContent = lastMeasure;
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
  const card = DATA.cards[Math.floor(Math.random() * DATA.cards.length)];
  const fields = [];
  card.rows.forEach((row, r) => row.g.forEach((gap) => fields.push({ row: r, gap: gap, answer: row.v[gap] })));
  // entries: element dziecka w każdym pustym polu; text: wpisane cyfry (wariant D); replace: pierwsza cyfra zastępuje liczbę.
  game = { card, fields, entries: fields.map(() => null), text: fields.map(() => ""), selected: null, tool: null,
    replace: false, dirty: true, solved: false, wrong: new Set() };
  $("cheer").hidden = true;
  $("stars").innerHTML = "";
  render();
}

function numbersShown() {
  const v = opts.variant;
  if (v === "C") return Array.from({ length: 20 }, (_, i) => i + 1);
  if (v === "A" || v === "B") return opts.set === "range" ? game.card.range : game.card.card;
  return [];
}

function todayStrip() {
  return game.selected === null ? null : game.card.strips[game.selected];
}

function setEntry(index, value) {
  if (game.solved || game.entries[index] === value) return;
  game.entries[index] = value;
  game.text[index] = typeof value === "number" ? String(value) : "";
  game.dirty = true;
  game.wrong.delete(index);
}

function tapField(index) {
  if (game.solved) return;
  if (game.tool === null) {
    game.selected = game.selected === index ? null : index;
    game.replace = game.selected !== null && typeof game.entries[index] === "number";
  } else if (game.tool === "eraser") {
    setEntry(index, null);
  } else {
    setEntry(index, game.entries[index] === game.tool ? null : game.tool);
  }
  render();
}

// Kształt, gumka albo (ze stemplem liczb) liczba: z zaznaczonym polem i bez stempla wchodzi raz; inaczej włącza stempel.
function tapTool(tool) {
  if (game.solved) return;
  if (game.selected !== null && game.tool === null) {
    setEntry(game.selected, tool === "eraser" ? null : tool);
    game.selected = null;
  } else if (typeof tool === "number" && (opts.stamp === "off" || opts.variant === "dzis")) {
    // Liczba bez zaznaczonego pola nic nie robi.
  } else {
    game.tool = game.tool === tool ? null : tool;
    game.selected = null;
  }
  render();
}

function typeDigit(d) {
  const i = game.selected;
  if (game.solved || i === null) return;
  let text = game.replace || game.text[i] === "0" || typeof game.entries[i] !== "number" ? d : game.text[i] + d;
  if (text.length > 2) return;
  game.replace = false;
  setEntry(i, Number(text));
  game.text[i] = text;
  render();
}

function eraseDigit() {
  const i = game.selected;
  if (game.solved || i === null) return;
  const text = typeof game.entries[i] === "number" ? game.text[i].slice(0, -1) : "";
  game.replace = false;
  setEntry(i, text === "" ? null : Number(text));
  game.text[i] = text;
  render();
}

function canCheck() {
  return !game.solved && game.dirty && game.entries.every((e) => e !== null);
}

function check() {
  if (!canCheck()) return;
  game.dirty = false;
  game.wrong = new Set(game.fields.map((f, i) => (game.entries[i] === f.answer ? -1 : i)).filter((i) => i >= 0));
  if (game.wrong.size === 0) {
    game.solved = true;
    game.selected = null;
    game.tool = null;
    praise();
  }
  render();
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

function element(item, x, y) {
  const g = el("g", { transform: "translate(" + x + " " + y + ")" });
  g.innerHTML = typeof item === "number" ? numberMarkup(item, 50) : shapeMarkup(item, "board", 5);
  return g;
}

function drawBoard() {
  const svg = $("board");
  const cols = DATA.cols, rows = game.card.rows.length;
  const w = cols * CELL + (cols - 1) * GAP, h = rows * CELL + (rows - 1) * ROW_GAP;
  svg.setAttribute("viewBox", -MARGIN + " " + -MARGIN + " " + (w + 2 * MARGIN) + " " + (h + 2 * MARGIN));
  svg.innerHTML = "";
  const fx = (i) => i * (CELL + GAP), ry = (r) => r * (CELL + ROW_GAP);
  game.card.rows.forEach((row, r) => row.v.forEach((item, i) => {
    if (row.g.includes(i)) return;
    el("rect", { x: fx(i), y: ry(r), width: CELL, height: CELL, fill: "var(--card)", stroke: "var(--foreground)", "stroke-width": 2 }, svg);
    svg.appendChild(element(item, fx(i), ry(r)));
  }));
  game.fields.forEach((f, index) => {
    const row = game.card.rows[f.row], k = row.g.indexOf(f.gap);
    const x = fx(f.gap), y = ry(f.row), center = x + CELL / 2;
    const prev = k > 0 ? fx(row.g[k - 1]) + CELL / 2 : null;
    const next = k < row.g.length - 1 ? fx(row.g[k + 1]) + CELL / 2 : null;
    const left = prev === null ? -MARGIN : (prev + center) / 2;
    const right = next === null ? w + MARGIN : (center + next) / 2;
    const top = Math.max(-MARGIN, y - ROW_GAP / 2), bottom = Math.min(h + MARGIN, y + CELL + ROW_GAP / 2);
    const g = el("g", { class: "field" }, svg);
    el("rect", { x: left, y: top, width: right - left, height: bottom - top, fill: "transparent" }, g);
    el("rect", { x, y, width: CELL, height: CELL, fill: "var(--card)", stroke: "var(--foreground)", "stroke-width": 3,
      "stroke-dasharray": "12 9", "pointer-events": "none" }, g);
    const entry = game.entries[index];
    if (entry !== null) {
      const e = element(entry, x, y);
      e.setAttribute("pointer-events", "none");
      if (game.wrong.has(index)) e.setAttribute("class", "wrong");
      g.appendChild(e);
    }
    if (game.wrong.has(index)) {
      el("rect", { x: x - 2, y: y - 2, width: CELL + 4, height: CELL + 4, fill: "none", stroke: "var(--destructive)",
        "stroke-width": 7, "pointer-events": "none" }, g);
    }
    if (game.selected === index) {
      el("rect", { x: x + 4, y: y + 4, width: CELL - 8, height: CELL - 8, rx: 10, fill: "none", stroke: "var(--primary)",
        "stroke-width": 8, "pointer-events": "none" }, g);
    }
    g.addEventListener("click", () => tapField(index));
  });
}

function toolButton(tool, inner, opts2) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pb" + (game.tool === tool ? " active" : "") + (opts2 && opts2.hidden ? " invisible" : "");
  b.disabled = game.solved || Boolean(opts2 && opts2.disabled);
  b.innerHTML = inner;
  b.addEventListener("click", () => tapTool(tool));
  return b;
}

const ERASER = '<svg viewBox="0 0 24 24" class="icon"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>';

function numberButton(n, extra) {
  return toolButton(n, '<svg viewBox="0 0 100 100">' + numberMarkup(n, 56) + "</svg>", extra);
}

function keypad() {
  const wrap = document.createElement("div");
  wrap.className = "keypad";
  const off = game.solved || game.selected === null;
  const keys = ["1", "2", "3", "4", "5", "erase", "6", "7", "8", "9", "0", "done"];
  keys.forEach((key) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "key";
    b.disabled = off || (key === "erase" && typeof game.entries[game.selected] !== "number");
    b.innerHTML = key === "erase"
      ? '<svg viewBox="0 0 24 24" class="icon"><path d="M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/><path d="m12 9 6 6"/><path d="m18 9-6 6"/></svg>'
      : key === "done"
        ? '<svg viewBox="0 0 24 24" class="icon"><path d="M20 4v7a4 4 0 0 1-4 4H4"/><path d="m9 10-5 5 5 5"/></svg>'
        : key;
    b.addEventListener("pointerdown", (e) => e.preventDefault());
    b.addEventListener("click", () => {
      if (key === "erase") eraseDigit();
      else if (key === "done") { game.selected = null; render(); }
      else typeDigit(key);
    });
    wrap.appendChild(b);
  });
  return wrap;
}

function drawControls() {
  const v = opts.variant;
  const game_ = $("game");
  const palette = $("palette"), numbers = $("numbers");
  palette.innerHTML = "";
  numbers.innerHTML = "";
  game_.dataset.variant = v;
  const shapes = game.card.palette;
  shapes.forEach((shape) => palette.appendChild(toolButton(shape, '<svg viewBox="0 0 100 100">' + shapeMarkup(shape, "tool", 7) + "</svg>")));
  const list = numbersShown();
  if (v !== "B") {
    // W poziomie wszystko stoi w jednym bloku po prawej; liczby (pasek, klawiatura) zaczynają nowy rząd pod kształtami.
    const brk = document.createElement("span");
    brk.className = "break";
    numbers.appendChild(brk);
  }
  if (v === "B") {
    // Liczby stoją w tym samym bloku co kształty; gumka na końcu palety.
    list.forEach((n) => palette.appendChild(numberButton(n)));
  } else if (v === "A" || v === "C") {
    list.forEach((n) => numbers.appendChild(numberButton(n)));
  } else if (v === "dzis") {
    const strip = todayStrip();
    const shown = strip || [1, 2, 3, 4, 5];
    shown.forEach((n) => numbers.appendChild(numberButton(n, { hidden: strip === null, disabled: strip === null })));
  } else if (v === "D") {
    numbers.appendChild(keypad());
  }
  palette.appendChild(toolButton("eraser", ERASER));
  game_.style.setProperty("--tools", String(Math.max(shapes.length + 1, 5)));
  game_.style.setProperty("--rcols", String(rightColumns(v, shapes.length + 1, list.length)));
  $("check").disabled = !canCheck();
  $("check").hidden = game.solved;
  $("next").hidden = !game.solved;
}

// Kolumna po prawej w poziomie: dziś 3 przyciski w rzędzie; inne warianty co najmniej 6, a więcej, gdy rzędy nie
// mieszczą się w wysokości ekranu (wtedy plansza się zwęża). tools: kształty z gumką; ✓ zajmuje miejsce przycisku.
function rightColumns(v, tools, numbers) {
  if (v === "dzis") return 3;
  const H = window.innerHeight - 12;
  const pb = Math.min(80, Math.max(56, 0.13 * window.innerHeight));
  for (let c = 6; c < 12; c += 1) {
    const rows = v === "B"
      ? Math.ceil((tools + numbers + 1) / c)
      : v === "D"
        ? Math.ceil(tools / c) + 3
        : Math.ceil(tools / c) + Math.ceil((numbers + 1) / c);
    // Rząd przycisków z odstępem; podział przed liczbami dokłada jeden odstęp.
    if (rows * (pb + 8) + 8 <= H + 8) return c;
  }
  return 12;
}

function render() {
  drawBoard();
  drawControls();
  requestAnimationFrame(measure);
}

function measure() {
  if ($("game").hidden || game === null) return;
  const svg = $("board"), box = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
  const scale = Math.min(box.width / vb.width, box.height / vb.height);
  const cell = Math.round(CELL * scale);
  const pb = document.querySelector("#game .pb, #game .key");
  const btn = pb ? Math.round(pb.getBoundingClientRect().height) : 0;
  const W = window.innerWidth, H = window.innerHeight;
  const out = [...$("game").querySelectorAll("button")].some((b) => {
    if (b.offsetParent === null) return false;
    const r = b.getBoundingClientRect();
    return r.bottom > H + 1 || r.right > W + 1 || r.top < -1 || r.left < -1;
  });
  const names = { dzis: "Dziś", A: "A", B: "B", C: "C", D: "D" };
  lastMeasure = "Ostatnia gra (wariant " + names[opts.variant] + ", ekran " + W + " × " + H + (W > H ? ", poziomo" : ", pionowo") +
    "): pole planszy ok. " + cell + " px, przycisk " + btn + " px" + (out ? "; UWAGA: część przycisków poza ekranem." : ".") +
    " Dziś na 360 × 780 pole ma ok. 36 px.";
}

$("start").addEventListener("click", () => { readSetup(); $("setup").hidden = true; $("game").hidden = false; newGame(); });
$("resume").addEventListener("click", () => { readSetup(); $("setup").hidden = true; $("game").hidden = false; render(); });
$("solve").addEventListener("click", () => {
  game.fields.forEach((f, i) => setEntry(i, f.answer));
  $("setup").hidden = true; $("game").hidden = false; render();
});
$("exit").addEventListener("click", () => { measure(); showSetup(); });
$("check").addEventListener("click", check);
$("next").addEventListener("click", newGame);
window.addEventListener("resize", () => { if (!$("game").hidden) render(); });
showSetup();
`;

const html = `<!doctype html>
<!-- Tymczasowa makieta liczb w Sekwencjach na ekranie (GitHub 636). Nie jest częścią produktu; usunąć przed wydaniem na prod.
     Generowana przez context/changes/sequence-numbers-on-screen/mockup.mts; nie edytuj ręcznie. -->
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Makieta: liczby w Sekwencjach na ekranie</title>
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

      /* Układ jak PlayShell: w pionie strzałka, plansza, a pod nią paleta, liczby i ✓; w poziomie plansza i wszystkie przyciski w jednym bloku z prawej. */
      #game {
        position: fixed; inset: 0; display: grid; gap: 8px; overflow: hidden; justify-items: center;
        --pb: clamp(56px, calc((100vw - 12px - (var(--tools) - 1) * 8px) / var(--tools)), 88px);
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto minmax(0, 1fr) auto;
        grid-template-areas: "exit" "board" "controls";
        padding: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left));
      }
      #exit { grid-area: exit; justify-self: start; width: 44px; height: 44px; border: none; background: none; padding: 8px; color: var(--muted-foreground); }
      #exit svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
      #boardWrap { grid-area: board; position: relative; min-height: 0; min-width: 0; width: 100%; height: 100%; container-type: size; }
      #board { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; font-family: system-ui, sans-serif; }
      #board .field { cursor: pointer; }
      #controls { grid-area: controls; display: flex; flex-direction: column; align-items: center; gap: 8px; max-width: 100%; }
      #palette, #numbers { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; max-width: 100%; }
      #numbers:not(:has(:not(.break))) { display: none; }
      .break { display: none; }
      #action { display: flex; align-items: center; justify-content: center; }
      .pb { width: var(--pb); height: var(--pb); display: flex; align-items: center; justify-content: center; padding: 6px;
        background: var(--card); border: 3px solid var(--border); border-radius: 16px; transition: transform 0.15s; }
      .pb svg { width: 100%; height: 100%; }
      .pb.active { border-color: var(--primary); transform: scale(1.05); box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 40%, transparent); }
      .pb:disabled { opacity: 0.4; cursor: default; }
      .pb.invisible { visibility: hidden; }
      .icon { width: 60% !important; height: 60% !important; fill: none; stroke: var(--foreground); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      .keypad { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; width: min(calc(100vw - 12px), 400px); }
      .key { height: 56px; min-width: 0; display: flex; align-items: center; justify-content: center; padding: 0;
        background: var(--card); border: 3px solid var(--border); border-radius: 16px; font-size: 26px; font-weight: 700; }
      .key .icon { width: 32px !important; height: 32px !important; }
      .key:disabled { opacity: 0.35; cursor: default; }
      .key:not(:disabled):active { border-color: var(--primary); transform: scale(0.95); }

      @media (orientation: landscape) and (min-aspect-ratio: 5/4) {
        #game {
          --pb: clamp(56px, 13vh, 80px);
          grid-template-columns: minmax(0, 1fr) auto;
          grid-template-rows: minmax(0, 1fr);
          grid-template-areas: "board controls";
        }
        #exit { position: absolute; top: max(6px, env(safe-area-inset-top)); left: max(6px, env(safe-area-inset-left)); z-index: 1; }
        /* Miejsce na strzałkę wyjścia z lewej, żeby nie zasłaniała pierwszego pola. */
        #board { left: 50px; width: calc(100% - 50px); }
        /* Jeden blok: kształty, gumka, liczby i ✓ płyną razem w --rcols kolumnach; liczby (bez B) od nowego rzędu. */
        #controls { flex-direction: row; flex-wrap: wrap; justify-content: center; align-content: center; align-self: center;
          width: calc(var(--rcols) * var(--pb) + (var(--rcols) - 1) * 8px); }
        #palette, #numbers, #action { display: contents; }
        #numbers:not(:has(:not(.break))) { display: contents; }
        .break { display: block; flex-basis: 100%; height: 0; }
        .keypad { width: 100%; }
        .key { height: clamp(52px, 13vh, 60px); }
        #check, #next { width: var(--pb) !important; height: var(--pb) !important; }
      }
      .wrong { animation: blink 0.45s 2; }
      #check, #next { width: 64px; height: 64px; border-radius: 50%; border: none; background: var(--primary); padding: 0; box-shadow: 0 2px 6px rgb(0 0 0 / 0.2); }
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
      @media (prefers-reduced-motion: reduce) { .wrong, #next, #cheer, .star { animation: none; } .star { display: none; } }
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
console.log(`public/mockup-sequence-numbers.html: ${cards.length} kart Poziomu 4`);
