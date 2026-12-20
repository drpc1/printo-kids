// Klikalna makieta sudoku rozwiązywanego na ekranie (framing: frame.md w tym folderze). Bierze prawdziwe plansze
// z generatora (src/lib/sudoku/generate.ts), prawdziwe kształty (shapes.ts), kredki (colors.ts) i kolory motywu
// (src/styles/global.css), a pisze jedną samodzielną stronę bez frameworka i bez skryptów z zewnątrz:
// public/mockup-sudoku.html (tymczasowa, jak public/print-probe.html; usunąć przed wydaniem na prod).
// Strona trzyma ustawienia, trwającą grę i wyniki tylko w localStorage tego urządzenia. To nie jest kod produktu.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/interactive-cards-sudoku/mockup.mts
import { readFileSync, writeFileSync } from "node:fs";
import { sudokuBlock } from "../../../src/lib/sudoku/block.ts";
import { SUDOKU_SHAPE_COLORS } from "../../../src/lib/sudoku/colors.ts";
import { generateSudokuCard, type SudokuCard } from "../../../src/lib/sudoku/generate.ts";
import type { SudokuSettings } from "../../../src/lib/sudoku/levels.ts";
import { SUDOKU_SHAPES, sudokuShapePath, type SudokuShapeId } from "../../../src/lib/sudoku/shapes.ts";

const OUT = new URL("../../../public/mockup-sudoku.html", import.meta.url);
const CSS = readFileSync(new URL("../../../src/styles/global.css", import.meta.url), "utf8");

/** Plansze makiety: rozmiary wybrane przez użytkowniczkę 2026-11-29. */
const BOARDS: readonly { id: string; label: string; settings: SudokuSettings; count: number }[] = [
  { id: "4", label: "4×4", settings: { size: 4, level: "latwy", symbols: "shapes" }, count: 40 },
  { id: "6", label: "6×6 łatwy", settings: { size: 6, level: "latwy", symbols: "shapes" }, count: 40 },
  { id: "9", label: "9×9 łatwy", settings: { size: 9, level: "latwy", symbols: "shapes" }, count: 30 },
];
const CHARACTERS = [
  { id: "kot", label: "Kot" },
  { id: "pies", label: "Pies" },
  { id: "dinozaur", label: "Dinozaur" },
  { id: "jednorozec", label: "Jednorożec" },
  { id: "rakieta", label: "Rakieta" },
  { id: "", label: "Brak" },
];
/** Bok kształtu względem pola, jak na karcie (SUDOKU_SHEET.shapeScale). */
const SHAPE_SIDE = 65;

/** Kolory motywu jasnego (:root) i kredki, przepisane z global.css, żeby strona nie miała własnych kolorów. */
function themeTokens(): string {
  const root = /:root\s*\{([^}]*)\}/.exec(CSS);
  if (root === null) throw new Error("global.css: brak bloku :root");
  const lines = root[1]
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(";")
    .map((line) => line.trim())
    .filter((line) => /^--(background|foreground|card|primary|primary-foreground|muted|muted-foreground|border|symmetry-[a-z]+):/.test(line));
  return lines.map((line) => `${line};`).join("\n        ");
}

type Compact = { s: SudokuShapeId[]; g: number[]; a: number[] };

function compact(card: SudokuCard): Compact {
  return {
    s: [...card.shapes],
    g: card.givens.flat().map((value) => (value === null ? -1 : value)),
    a: card.solution.flat(),
  };
}

function cardsFor(settings: SudokuSettings, count: number): Compact[] {
  const cards: Compact[] = [];
  const keys = new Set<string>();
  let previous: string | null = null;
  for (let guard = 0; cards.length < count && guard < count * 20; guard += 1) {
    const card = generateSudokuCard(Math.random, previous, settings);
    if (card === null || keys.has(card.key)) continue;
    keys.add(card.key);
    previous = card.key;
    cards.push(compact(card));
  }
  if (cards.length < count) throw new Error(`za mało plansz ${settings.size}×${settings.size}: ${cards.length}`);
  return cards;
}

const data = {
  boards: BOARDS.map((board) => ({
    id: board.id,
    label: board.label,
    size: board.settings.size,
    block: sudokuBlock(board.settings.size),
    cards: cardsFor(board.settings, board.count),
  })),
  order: SUDOKU_SHAPES,
  shapes: Object.fromEntries(SUDOKU_SHAPES.map((id) => [id, sudokuShapePath(id, 50, 50, SHAPE_SIDE)])),
  colors: Object.fromEntries(SUDOKU_SHAPES.map((id) => [id, `var(--symmetry-${SUDOKU_SHAPE_COLORS[id]})`])),
  starPath: sudokuShapePath("star", 50, 50, 90),
  characters: CHARACTERS,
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
  <h1>Makieta: sudoku na ekranie</h1>
  <p class="lead">Ustaw wariant, potem stuknij „Start” i daj urządzenie dziecku. Rodzic wraca tu przytrzymując kółko w lewym górnym rogu gry (ok. 1 s). Wstawianie działa na dwa sposoby naraz: kształt, potem pola („stempel”, drugie stuknięcie tym samym kształtem czyści pole) albo pole, potem kształt. Sprawdza przycisk ✓, aktywny przy pełnej planszy. Kształt, którego jest już tyle, ile trzeba, szarzeje.</p>
  <fieldset><legend>Plansza</legend>${radios(
    "board",
    BOARDS.map((board) => ({ id: board.id, label: board.label })),
  )}</fieldset>
  <fieldset><legend>Postać</legend>${radios("character", CHARACTERS)}</fieldset>
  <fieldset><legend>Kiedy widać postać</legend>${radios("hero", [
    { id: "praise", label: "Tylko przy pochwale", hint: "wskakuje na planszę, gdy dziecko dobrze rozwiąże" },
    { id: "always", label: "Cały czas", hint: "stoi nad planszą przez całą grę" },
  ])}</fieldset>
  <fieldset><legend>Kolory kształtów</legend>${radios("colors", [
    { id: "off", label: "Wyłączone", hint: "czarne kontury, jak domyślny druk" },
    { id: "on", label: "Włączone", hint: "każdy kształt ma swoją kredkę" },
  ])}</fieldset>
  <fieldset><legend>Po złym sprawdzeniu</legend>${radios("marks", [
    { id: "cells", label: "Pokaż złe pola", hint: "przerywana ramka na złym polu, bez dobrej odpowiedzi" },
    { id: "hint", label: "Tylko że coś nie gra", hint: "plansza się trzęsie, żadne pole nie jest wskazane" },
  ])}</fieldset>
  <div class="row"><button id="start" class="primary">Start</button><button id="resume" hidden>Wróć do gry</button></div>
  <p class="note">Wszystko zostaje na tym urządzeniu (localStorage). Strona tymczasowa, nie jest częścią PrintoKids.</p>
</section>`;

const game = `
<section id="game" hidden>
  <button id="parent" aria-label="Dla rodzica (przytrzymaj)"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" /><circle class="ring" cx="20" cy="20" r="15" /></svg></button>
  <div id="top"><img id="hero" alt="" /></div>
  <img id="cheer" alt="" hidden />
  <div id="boardWrap"><svg id="board" role="grid" aria-label="Plansza sudoku"></svg></div>
  <div id="bottom">
    <div id="palette"></div>
    <button id="check" aria-label="Sprawdź"><svg viewBox="0 0 100 100"><path d="M24 52 L43 70 L77 32" /></svg></button>
    <button id="next" aria-label="Nowa plansza" hidden><svg viewBox="0 0 100 100"><path d="M22 50 H74 M54 28 L76 50 L54 72" /></svg></button>
  </div>
</section>
<section id="panel" hidden>
  <div class="sheet">
    <h2>Jak poszło</h2>
    <div id="report"></div>
    <div class="row">
      <button id="back" class="primary">Wróć do gry</button>
      <button id="fresh">Nowa plansza</button>
      <button id="settings">Ustawienia makiety</button>
    </div>
    <h3>Wcześniej na tym urządzeniu</h3>
    <ol id="history"></ol>
    <div class="row"><button id="wipe" class="quiet">Wyczyść dane makiety</button></div>
  </div>
</section>`;

const style = `
      :root {
        ${themeTokens()}
        --wrong: var(--foreground); /* nie kredka: każda kredka zlewa się z którymś kształtem */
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
      fieldset { border: 1px solid var(--border); border-radius: 12px; margin: 12px 0; padding: 8px 12px 12px; background: var(--card); }
      legend { font-weight: 600; padding: 0 6px; }
      .opt { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
      .opt input { width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--primary); flex: none; }
      .opt small { display: block; color: var(--muted-foreground); }
      .row { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0; }
      .row button { padding: 10px 18px; border-radius: 10px; border: 1px solid var(--border); background: var(--card); }
      .row .primary { background: var(--primary); color: var(--primary-foreground); border-color: var(--primary); }
      .row .quiet { color: var(--muted-foreground); }

      #game {
        position: fixed; inset: 0; display: grid; gap: 8px;
        grid-template-areas: "top" "board" "bottom";
        grid-template-rows: auto minmax(0, 1fr) auto;
        padding: max(10px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
      }
      #top { grid-area: top; height: clamp(56px, 13vh, 120px); display: flex; justify-content: center; }
      #hero { height: 100%; transform-origin: 50% 90%; }
      #boardWrap { grid-area: board; min-height: 0; display: flex; align-items: center; justify-content: center; }
      #board { width: 100%; height: 100%; overflow: visible; }
      #bottom { grid-area: bottom; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
      #palette { --tools: 5; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; max-width: 100%; }
      .tool { width: clamp(56px, calc((100vw - 48px - var(--tools) * 8px) / var(--tools)), 92px); aspect-ratio: 1; padding: 6px; border-radius: 16px; border: 3px solid var(--border); background: var(--card); transition: transform 0.12s; }
      .tool svg { width: 100%; height: 100%; display: block; }
      .tool.on { border-color: var(--primary); box-shadow: 0 0 0 4px var(--primary); transform: scale(1.06); }
      .tool.used:not(.on) { opacity: 0.3; }
      .tool.used.on svg { opacity: 0.4; }
      #game.no-top { grid-template-areas: "board" "bottom"; grid-template-rows: minmax(0, 1fr) auto; }
      #game.no-top #top { display: none; }
      #cheer { position: fixed; z-index: 3; pointer-events: none; transform-origin: 50% 90%; animation: cheer 2.2s ease-out forwards; }
      .tool.eraser { margin-left: 10px; }
      .tool.pulse { animation: pulse 0.5s 2; }
      #check, #next { flex: none; width: clamp(64px, 17vw, 100px); aspect-ratio: 1; border-radius: 50%; border: none; background: var(--primary); padding: 0; transition: opacity 0.2s, transform 0.2s; }
      #check svg, #next svg { width: 100%; height: 100%; }
      #check path, #next path { fill: none; stroke: var(--primary-foreground); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; }
      #check:disabled { opacity: 0.25; cursor: default; }
      #next { animation: pop 0.4s; }

      #parent { position: fixed; z-index: 2; top: max(6px, env(safe-area-inset-top)); left: max(6px, env(safe-area-inset-left)); width: 40px; height: 40px; padding: 0; border: none; background: none; opacity: 0.45; }
      #parent svg { width: 100%; height: 100%; transform: rotate(-90deg); }
      #parent circle { fill: none; stroke: var(--muted-foreground); stroke-width: 3; }
      #parent .ring { stroke: var(--primary); stroke-width: 5; stroke-dasharray: 95; stroke-dashoffset: 95; }
      #parent.holding { opacity: 1; }
      #parent.holding .ring { transition: stroke-dashoffset 0.9s linear; stroke-dashoffset: 0; }

      .cell .bg { fill: var(--card); }
      .cell.given .bg { fill: var(--muted); }
      .cell .mark { fill: none; stroke: var(--wrong); stroke-width: 7; stroke-dasharray: 14 10; stroke-linecap: round; opacity: 0; }
      .cell.wrong .mark { opacity: 1; }
      .cell.wrong .shape { animation: wiggle 0.45s 2; }
      .shape { transform-box: fill-box; transform-origin: center; }
      .shape.pop { animation: pop 0.25s; }
      .cell.nope .bg { animation: flash 0.4s; }
      .grid-thin { stroke: var(--muted-foreground); stroke-width: 2; opacity: 0.55; }
      .grid-block { stroke: var(--foreground); stroke-width: 6; stroke-linecap: square; }
      #sel { fill: none; stroke: var(--primary); stroke-width: 9; pointer-events: none; }
      #board.shake { animation: shake 0.5s; }
      #board.solved .child { animation: pop 0.5s; }
      #hero.hmm { animation: hmm 0.9s; }
      #hero.yay { animation: yay 0.6s 3; }
      .star { position: fixed; z-index: 3; width: 44px; height: 44px; pointer-events: none; animation: fly 1.1s ease-out forwards; }

      #panel { position: fixed; inset: 0; z-index: 5; background: var(--background); overflow: auto; -webkit-user-select: text; user-select: text; }
      #panel .sheet { max-width: 40rem; margin: 0 auto; padding: 16px 16px 40px; }
      #panel h2 { margin: 6px 0 10px; }
      #panel h3 { margin: 22px 0 6px; font-size: 1rem; }
      #report p { margin: 6px 0; line-height: 1.45; }
      #report svg { width: min(70vw, 260px); height: auto; display: block; margin: 8px 0; }
      #history { padding-left: 22px; color: var(--muted-foreground); line-height: 1.6; }

      @media (orientation: landscape) and (min-aspect-ratio: 5/4) {
        #game { grid-template-areas: "board top" "board bottom"; grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto minmax(0, 1fr); padding-left: max(52px, env(safe-area-inset-left)); }
        #game.no-top { grid-template-areas: "board bottom"; grid-template-rows: minmax(0, 1fr); }
        #top { height: clamp(56px, 22vh, 150px); }
        #bottom { flex-direction: column; justify-content: center; max-width: 40vw; }
        #palette { max-width: 34vw; }
        .tool { width: clamp(52px, 12vh, 88px); }
      }
      @keyframes pop { 0% { transform: scale(0.6); } 70% { transform: scale(1.12); } 100% { transform: scale(1); } }
      @keyframes pulse { 50% { transform: scale(1.15); border-color: var(--primary); } }
      @keyframes wiggle { 25% { transform: rotate(-9deg); } 75% { transform: rotate(9deg); } }
      @keyframes flash { 50% { fill: var(--border); } }
      @keyframes shake { 20%, 60% { transform: translateX(-10px); } 40%, 80% { transform: translateX(10px); } }
      @keyframes hmm { 30% { transform: rotate(-10deg); } 70% { transform: rotate(10deg); } }
      @keyframes yay { 50% { transform: translateY(-22%) scale(1.08); } }
      @keyframes cheer {
        0% { transform: scale(0.2); opacity: 0; }
        15% { transform: scale(1.05); opacity: 1; }
        28%, 52%, 76% { transform: translateY(0) scale(1); }
        40%, 64% { transform: translateY(-14%) scale(1.04); }
        88% { transform: scale(1); opacity: 1; }
        100% { transform: scale(0.9); opacity: 0; }
      }
      @keyframes fly { 0% { transform: translate(0, 0) scale(0.3) rotate(0); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(1) rotate(200deg); opacity: 0; } }`;

// Kod strony: zwykły JS bez szablonów ani backticków, żeby dało się go osadzić w tym pliku.
const client = String.raw`
(function () {
  "use strict";
  var KEY = "printo-kids:mockup-sudoku";
  var NS = "http://www.w3.org/2000/svg";
  var CELL = 100;
  var SETTINGS = ["board", "character", "hero", "colors", "marks"];
  var DEFAULTS = { board: "4", character: "kot", hero: "praise", colors: "off", marks: "cells" };
  var store = load();
  var selected = null; // pole czekające na kształt (pole, potem kształt) albo kursor klawiatury
  var tool = null; // aktywny "stempel": kształt (indeks symbolu) albo "eraser"
  var cellNodes = [];

  // v2 (2026-11-29): wstawianie na oba sposoby naraz, sprawdzanie tylko przyciskiem; dane v1 przepadają.
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.v === 2) { saved.settings = Object.assign({}, DEFAULTS, saved.settings); return saved; }
    } catch (error) {}
    return { v: 2, settings: Object.assign({}, DEFAULTS), next: {}, game: null, history: [] };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (error) {}
  }
  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent) {
    var node = document.createElementNS(NS, name);
    for (var key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function boardOf(id) {
    for (var i = 0; i < DATA.boards.length; i += 1) if (DATA.boards[i].id === id) return DATA.boards[i];
    return DATA.boards[0];
  }
  function currentBoard() { return boardOf(store.game.board); }
  function currentCard() { return currentBoard().cards[store.game.index]; }
  function clock(ms) {
    var s = Math.round(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  // ---------- ustawienia ----------
  function showSetup() {
    $("game").hidden = true; $("panel").hidden = true; $("setup").hidden = false;
    var s = store.settings;
    SETTINGS.forEach(function (name) {
      var inputs = document.querySelectorAll("input[name=" + name + "]");
      for (var i = 0; i < inputs.length; i += 1) inputs[i].checked = inputs[i].value === s[name];
    });
    $("resume").hidden = !(store.game && !store.game.solved);
  }
  function readSetup() {
    SETTINGS.forEach(function (name) {
      var input = document.querySelector("input[name=" + name + "]:checked");
      if (input) store.settings[name] = input.value;
    });
  }

  // ---------- gra ----------
  function newGame() {
    var board = boardOf(store.settings.board);
    var index = (store.next[board.id] || 0) % board.cards.length;
    store.next[board.id] = index + 1;
    store.game = {
      board: board.id, index: index, key: board.cards[index].g.join(","), cells: board.cards[index].g.slice(), startedAt: Date.now(), finishedAt: null,
      events: [], checks: [], marks: [], givenTaps: 0, dirty: true, solved: false,
      variant: [store.settings.hero, store.settings.marks, store.settings.colors].join("/")
    };
    save();
    showGame();
  }

  function showGame() {
    $("setup").hidden = true; $("panel").hidden = true; $("game").hidden = false;
    selected = null; tool = null;
    var hero = $("hero");
    var always = store.settings.character && store.settings.hero === "always";
    $("game").classList.toggle("no-top", !always);
    if (always) hero.src = "/characters/" + store.settings.character + ".webp";
    else hero.removeAttribute("src");
    hero.className = "";
    $("cheer").hidden = true;
    buildBoard();
    buildPalette();
    for (var i = 0; i < cellNodes.length; i += 1) renderCell(i);
    store.game.marks.forEach(function (i) { cellNodes[i].classList.add("wrong"); });
    if (store.game.solved) $("board").classList.add("solved");
    updateButtons();
  }

  function buildBoard() {
    var board = currentBoard(), n = board.size, card = currentCard();
    var svg = $("board");
    svg.innerHTML = "";
    svg.classList.remove("solved", "shake");
    var pad = 6, side = n * CELL;
    svg.setAttribute("viewBox", -pad + " " + -pad + " " + (side + 2 * pad) + " " + (side + 2 * pad));
    cellNodes = [];
    for (var i = 0; i < n * n; i += 1) {
      var x = (i % n) * CELL, y = Math.floor(i / n) * CELL;
      var g = el("g", { "class": "cell" + (card.g[i] >= 0 ? " given" : ""), "data-i": String(i), transform: "translate(" + x + " " + y + ")" }, svg);
      el("rect", { "class": "bg", width: CELL, height: CELL }, g);
      el("g", { "class": "slot" }, g);
      el("rect", { "class": "mark", x: 9, y: 9, width: CELL - 18, height: CELL - 18, rx: 16 }, g);
      cellNodes.push(g);
    }
    for (var k = 1; k < n; k += 1) {
      var thinColumn = k % board.block.columns !== 0, thinRow = k % board.block.rows !== 0;
      el("line", { "class": thinColumn ? "grid-thin" : "grid-block", x1: k * CELL, y1: 0, x2: k * CELL, y2: side }, svg);
      el("line", { "class": thinRow ? "grid-thin" : "grid-block", x1: 0, y1: k * CELL, x2: side, y2: k * CELL }, svg);
    }
    el("rect", { "class": "grid-block", x: 0, y: 0, width: side, height: side, fill: "none" }, svg);
    el("rect", { id: "sel", x: 4, y: 4, width: CELL - 8, height: CELL - 8, rx: 10, visibility: "hidden" }, svg);
  }

  function shapeNode(symbol, card, extraClass) {
    var id = card.s[symbol];
    var colors = store.settings.colors === "on";
    var ink = colors ? DATA.colors[id] : "var(--foreground)";
    return el("path", {
      "class": "shape" + (extraClass ? " " + extraClass : ""), d: DATA.shapes[id],
      fill: colors ? ink : "none", stroke: ink, "stroke-width": 6, "stroke-linejoin": "round"
    });
  }

  function renderCell(i, popIt) {
    var card = currentCard(), slot = cellNodes[i].querySelector(".slot");
    slot.innerHTML = "";
    var value = store.game.cells[i];
    if (value < 0) return;
    var node = shapeNode(value, card, card.g[i] >= 0 ? "" : "child" + (popIt ? " pop" : ""));
    slot.appendChild(node);
  }

  function paletteOrder(card) {
    return card.s.map(function (id, symbol) { return { id: id, symbol: symbol }; })
      .sort(function (a, b) { return DATA.order.indexOf(a.id) - DATA.order.indexOf(b.id); });
  }

  function buildPalette() {
    var card = currentCard(), palette = $("palette");
    palette.innerHTML = "";
    paletteOrder(card).forEach(function (entry, position) {
      var button = document.createElement("button");
      button.className = "tool";
      button.dataset.tool = String(entry.symbol);
      button.setAttribute("aria-label", "Kształt " + (position + 1));
      var svg = el("svg", { viewBox: "0 0 100 100" }, button);
      svg.appendChild(shapeNode(entry.symbol, card, ""));
      palette.appendChild(button);
    });
    var eraser = document.createElement("button");
    eraser.className = "tool eraser";
    eraser.dataset.tool = "eraser";
    eraser.setAttribute("aria-label", "Gumka");
    var svg = el("svg", { viewBox: "0 0 100 100" }, eraser);
    var g = el("g", { transform: "rotate(-35 50 50)" }, svg);
    el("rect", { x: 18, y: 34, width: 64, height: 32, rx: 7, fill: "var(--card)", stroke: "var(--foreground)", "stroke-width": 6 }, g);
    el("rect", { x: 18, y: 34, width: 24, height: 32, rx: 7, fill: "var(--muted-foreground)", stroke: "var(--foreground)", "stroke-width": 6 }, g);
    el("line", { x1: 14, y1: 86, x2: 86, y2: 86, stroke: "var(--muted-foreground)", "stroke-width": 5, "stroke-linecap": "round", transform: "rotate(35 50 50)" }, g);
    palette.appendChild(eraser);
    palette.style.setProperty("--tools", String(card.s.length + 1));
    renderTools();
  }

  // Kształt, którego na planszy jest już tyle, ile ma rząd, szarzeje i nie da się go wybrać (wersja 3).
  function isUsedUp(value) {
    if (value === "eraser") return false;
    var n = currentBoard().size;
    return store.game.cells.filter(function (cell) { return String(cell) === String(value); }).length >= n;
  }

  function renderTools() {
    var n = currentBoard().size, cells = store.game.cells;
    if (tool !== null && isUsedUp(tool)) tool = null;
    var buttons = $("palette").querySelectorAll(".tool");
    for (var i = 0; i < buttons.length; i += 1) {
      var value = buttons[i].dataset.tool;
      buttons[i].classList.toggle("on", String(tool) === value);
      if (value !== "eraser") {
        var used = cells.filter(function (cell) { return String(cell) === value; }).length;
        buttons[i].classList.toggle("used", used >= n);
        buttons[i].disabled = used >= n;
      }
    }
    var sel = $("sel");
    if (selected === null) { sel.setAttribute("visibility", "hidden"); return; }
    sel.setAttribute("x", (selected % n) * CELL + 4);
    sel.setAttribute("y", Math.floor(selected / n) * CELL + 4);
    sel.setAttribute("visibility", "visible");
  }

  function isFull() { return store.game.cells.indexOf(-1) < 0; }

  function updateButtons() {
    var game = store.game;
    $("next").hidden = !game.solved;
    $("check").hidden = game.solved;
    $("check").disabled = !(isFull() && game.dirty);
  }

  function nope(i) {
    var node = cellNodes[i];
    node.classList.remove("nope"); void node.getBoundingClientRect(); node.classList.add("nope");
  }

  function setCell(i, value) {
    var game = store.game;
    if (game.solved) return;
    var old = game.cells[i];
    if (old === value) return;
    game.cells[i] = value;
    game.events.push({ t: Date.now() - game.startedAt, type: value < 0 ? "clear" : old < 0 ? "place" : "replace", cell: i, shape: value });
    game.dirty = true;
    var markAt = game.marks.indexOf(i);
    if (markAt >= 0) { game.marks.splice(markAt, 1); cellNodes[i].classList.remove("wrong"); }
    save();
    renderCell(i, value >= 0);
    renderTools();
    updateButtons();
  }

  // Oba sposoby naraz. Aktywny kształt: stuknięcie w pole wstawia go (drugie stuknięcie tym samym czyści).
  // Bez aktywnego kształtu: stuknięcie w pole zaznacza je, a kształt z palety trafia do zaznaczonego pola.
  function tapCell(i) {
    var game = store.game, card = currentCard();
    if (game.solved) return;
    if (card.g[i] >= 0) { game.givenTaps = (game.givenTaps || 0) + 1; save(); nope(i); return; }
    if (tool === null) { selected = selected === i ? null : i; renderTools(); return; }
    if (tool === "eraser") setCell(i, -1);
    else setCell(i, game.cells[i] === tool ? -1 : tool);
  }

  function tapTool(value) {
    if (store.game.solved) return;
    var picked = value === "eraser" ? "eraser" : Number(value);
    if (isUsedUp(picked)) return;
    if (selected !== null && tool === null) {
      var at = selected;
      selected = null;
      setCell(at, picked === "eraser" ? -1 : picked);
      return;
    }
    selected = null;
    tool = tool === picked ? null : picked;
    renderTools();
  }

  function check() {
    var game = store.game, card = currentCard();
    var wrong = [];
    for (var i = 0; i < game.cells.length; i += 1) if (card.g[i] < 0 && game.cells[i] !== card.a[i]) wrong.push(i);
    game.checks.push({ t: Date.now() - game.startedAt, wrong: wrong, cells: game.cells.slice() });
    game.dirty = false;
    var hero = $("hero");
    hero.className = "";
    void hero.offsetWidth;
    if (wrong.length === 0) {
      game.solved = true; game.finishedAt = Date.now(); game.marks = [];
      store.history.unshift(summary(game));
      store.history = store.history.slice(0, 50);
      selected = null; tool = null; renderTools();
      if (store.settings.hero === "always") hero.className = "yay";
      else if (store.settings.character) cheer();
      $("board").classList.add("solved");
      stars();
    } else {
      hero.className = "hmm";
      if (store.settings.marks === "cells") {
        game.marks = wrong.slice();
        wrong.forEach(function (k) { cellNodes[k].classList.add("wrong"); });
      } else {
        var board = $("board");
        board.classList.remove("shake"); void board.getBoundingClientRect(); board.classList.add("shake");
      }
    }
    save();
    updateButtons();
  }

  // Postać wskakuje na środek planszy, podskakuje i znika (wariant "tylko przy pochwale").
  function cheer() {
    var box = $("board").getBoundingClientRect(), img = $("cheer");
    var side = Math.min(box.width, box.height) * 0.55;
    img.src = "/characters/" + store.settings.character + ".webp";
    img.style.width = side + "px"; img.style.height = side + "px";
    img.style.left = box.left + box.width / 2 - side / 2 + "px";
    img.style.top = box.top + box.height / 2 - side / 2 + "px";
    img.hidden = true; void img.offsetWidth; img.hidden = false;
    setTimeout(function () { img.hidden = true; }, 2300);
  }

  function stars() {
    var box = $("board").getBoundingClientRect();
    var cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    var inks = DATA.order.map(function (id) { return DATA.colors[id]; });
    for (var i = 0; i < 16; i += 1) {
      var angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      var reach = Math.min(box.width, box.height) * (0.45 + Math.random() * 0.35);
      var svg = el("svg", { "class": "star", viewBox: "0 0 100 100" });
      el("path", { d: DATA.starPath, fill: inks[i % inks.length] }, svg);
      svg.style.left = cx - 22 + "px"; svg.style.top = cy - 22 + "px";
      svg.style.setProperty("--dx", Math.cos(angle) * reach + "px");
      svg.style.setProperty("--dy", Math.sin(angle) * reach + "px");
      svg.style.animationDelay = Math.random() * 0.25 + "s";
      document.body.appendChild(svg);
      setTimeout(function (node) { node.remove(); }, 1600, svg);
    }
  }

  // ---------- dla rodzica ----------
  function counts(game) {
    var placed = 0, fixes = 0;
    game.events.forEach(function (event) { if (event.type === "place") placed += 1; else fixes += 1; });
    return { placed: placed, fixes: fixes };
  }
  function summary(game) {
    var c = counts(game);
    return {
      board: boardOf(game.board).label, ms: (game.finishedAt || Date.now()) - game.startedAt, checks: game.checks.length,
      firstWrong: game.checks.length ? game.checks[0].wrong.length : 0, placed: c.placed, fixes: c.fixes,
      variant: game.variant, at: new Date().toLocaleString("pl-PL")
    };
  }
  function p(text, parent) { var node = document.createElement("p"); node.textContent = text; parent.appendChild(node); return node; }

  function miniBoard(cells, wrong) {
    var board = currentBoard(), n = board.size, card = currentCard(), side = n * CELL;
    var svg = el("svg", { viewBox: "-6 -6 " + (side + 12) + " " + (side + 12) });
    for (var i = 0; i < n * n; i += 1) {
      var g = el("g", { "class": "cell" + (card.g[i] >= 0 ? " given" : "") + (wrong.indexOf(i) >= 0 ? " wrong" : ""), transform: "translate(" + (i % n) * CELL + " " + Math.floor(i / n) * CELL + ")" }, svg);
      el("rect", { "class": "bg", width: CELL, height: CELL }, g);
      if (cells[i] >= 0) g.appendChild(shapeNode(cells[i], card, ""));
      el("rect", { "class": "mark", x: 9, y: 9, width: CELL - 18, height: CELL - 18, rx: 16 }, g);
    }
    for (var k = 1; k < n; k += 1) {
      el("line", { "class": k % board.block.columns ? "grid-thin" : "grid-block", x1: k * CELL, y1: 0, x2: k * CELL, y2: side }, svg);
      el("line", { "class": k % board.block.rows ? "grid-thin" : "grid-block", x1: 0, y1: k * CELL, x2: side, y2: k * CELL }, svg);
    }
    el("rect", { "class": "grid-block", x: 0, y: 0, width: side, height: side, fill: "none" }, svg);
    return svg;
  }

  function openPanel() {
    var game = store.game, report = $("report");
    report.innerHTML = "";
    if (game) {
      var c = counts(game), s = summary(game);
      p("Plansza " + s.board + (game.solved ? ", rozwiązana w " + clock(s.ms) : ", w trakcie: " + clock(s.ms)) + ".", report);
      p("Wstawione kształty: " + c.placed + ". Poprawki (zmiana albo wyczyszczenie pola): " + c.fixes + ". Stuknięcia w podane (szare) pola: " + (game.givenTaps || 0) + ".", report);
      if (game.checks.length === 0) p("Jeszcze bez sprawdzenia.", report);
      game.checks.forEach(function (entry, k) {
        p("Sprawdzenie " + (k + 1) + " po " + clock(entry.t) + ": " + (entry.wrong.length === 0 ? "wszystko dobrze." : entry.wrong.length + " " + (entry.wrong.length === 1 ? "złe pole" : entry.wrong.length < 5 ? "złe pola" : "złych pól") + "."), report);
      });
      var firstBad = game.checks.filter(function (entry) { return entry.wrong.length > 0; })[0];
      if (firstBad) {
        p("Pierwsze sprawdzenie z błędem (złe pola w ramce):", report);
        report.appendChild(miniBoard(firstBad.cells, firstBad.wrong));
      }
      var names = [
        { praise: "postać przy pochwale", always: "postać cały czas" },
        { cells: "pokazuje złe pola", hint: "tylko że coś nie gra" },
        { on: "kolory", off: "bez kolorów" }
      ];
      p("Wariant: " + game.variant.split("/").map(function (part, k) { return names[k][part]; }).join(", ") + ".", report);
    } else p("Nie ma jeszcze żadnej gry.", report);
    var list = $("history");
    list.innerHTML = "";
    store.history.forEach(function (entry) {
      var item = document.createElement("li");
      item.textContent = entry.at + " · " + entry.board + " · " + clock(entry.ms) + " · sprawdzeń: " + entry.checks + " · złych przy 1. sprawdzeniu: " + entry.firstWrong + " · poprawek: " + entry.fixes;
      list.appendChild(item);
    });
    if (!store.history.length) { var none = document.createElement("li"); none.textContent = "Brak rozwiązanych plansz."; list.appendChild(none); }
    $("back").hidden = !game;
    $("panel").hidden = false;
  }

  // ---------- zdarzenia ----------
  $("board").addEventListener("click", function (event) {
    var cell = event.target.closest && event.target.closest(".cell");
    if (cell) tapCell(Number(cell.getAttribute("data-i")));
  });
  $("palette").addEventListener("click", function (event) {
    var button = event.target.closest(".tool");
    if (button) tapTool(button.dataset.tool);
  });
  $("check").addEventListener("click", function () { if (!$("check").disabled) check(); });
  $("next").addEventListener("click", newGame);
  $("start").addEventListener("click", function () { readSetup(); save(); newGame(); });
  $("resume").addEventListener("click", function () { readSetup(); save(); showGame(); });
  $("back").addEventListener("click", function () { $("panel").hidden = true; });
  $("fresh").addEventListener("click", newGame);
  $("settings").addEventListener("click", showSetup);
  $("wipe").addEventListener("click", function () {
    if (!confirm("Usunąć ustawienia, grę i wyniki makiety z tego urządzenia?")) return;
    localStorage.removeItem(KEY); store = load(); showSetup();
  });

  var hold = null, parent = $("parent");
  function endHold() { clearTimeout(hold); hold = null; parent.classList.remove("holding"); }
  parent.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    parent.classList.add("holding");
    hold = setTimeout(function () { endHold(); openPanel(); }, 900);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (name) { parent.addEventListener(name, endHold); });
  parent.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  document.addEventListener("contextmenu", function (event) { if (!$("game").hidden) event.preventDefault(); });

  document.addEventListener("keydown", function (event) {
    if ($("game").hidden || !$("panel").hidden || !store.game) return;
    var n = currentBoard().size;
    var moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n };
    if (moves[event.key] !== undefined) {
      event.preventDefault();
      var at = selected === null ? 0 : selected + moves[event.key];
      if (event.key === "ArrowLeft" && selected !== null && selected % n === 0) at = selected;
      if (event.key === "ArrowRight" && selected !== null && selected % n === n - 1) at = selected;
      if (at >= 0 && at < n * n) { selected = at; renderTools(); }
      return;
    }
    var digit = Number(event.key);
    if (event.key >= "1" && event.key <= String(n)) {
      // Na klawiaturze cyfra wstawia kształt w pole pod kursorem.
      var entry = paletteOrder(currentCard())[digit - 1];
      if (selected !== null && currentCard().g[selected] < 0 && !isUsedUp(entry.symbol)) setCell(selected, entry.symbol);
    } else if (event.key === "Backspace" || event.key === "Delete" || event.key === "0") {
      if (selected !== null && currentCard().g[selected] < 0) setCell(selected, -1);
    } else if (event.key === " " && selected !== null) {
      event.preventDefault();
      tapCell(selected);
    } else if (event.key === "Enter" && !$("check").hidden && !$("check").disabled) {
      check();
    }
  });

  // Po ponownym wygenerowaniu strony plansze są inne: zapisana gra na nieistniejącej planszy przepada.
  if (store.game) {
    var saved = boardOf(store.game.board).cards[store.game.index];
    if (!saved || saved.g.join(",") !== store.game.key) { store.game = null; save(); }
  }
  if (store.game) showGame(); else showSetup();
})();
`;

const html = `<!doctype html>
<!-- Tymczasowa makieta sudoku na ekranie. Nie jest częścią produktu; usunąć przed wydaniem na prod.
     Generowana przez context/changes/interactive-cards-sudoku/mockup.mts; nie edytuj ręcznie. -->
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Makieta: sudoku na ekranie</title>
    <style>${style}
    </style>
  </head>
  <body>
${setup}
${game}
    <script>
      var DATA = ${JSON.stringify(data)};
${client}
    </script>
  </body>
</html>
`;

writeFileSync(OUT, html);
console.log(`public/mockup-sudoku.html: ${Math.round(html.length / 1024)} kB, plansze ${data.boards.map((board) => `${board.label} ×${board.cards.length}`).join(", ")}`);
