// Klikalna makieta karty „Cienie” rozwiązywanej na ekranie (S-65, PRD US-48, Open Questions 27). Bierze prawdziwe
// karty z generatora (src/lib/shadows/generate.ts), tylko te, których obrazki są rastrowe (PNG z public/shadows/),
// i kolory motywu (src/styles/global.css), a pisze jedną samodzielną stronę bez frameworka i bez skryptów z zewnątrz:
// public/mockup-shadows.html (tymczasowa; usunięta w fazie 3 S-65, decyzje w mockup-decisions.md). Żeby ją
// odtworzyć, uruchom skrypt poniżej i nie commituj strony.
// Strona nie zapisuje niczego poza wybranym wariantem w localStorage tego urządzenia. To nie jest kod produktu.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/shadows-on-screen/mockup.mts
import { readFileSync, writeFileSync } from "node:fs";
import { shadowPictureById } from "../../../src/lib/shadows/families.ts";
import { generateShadowsCard } from "../../../src/lib/shadows/generate.ts";
import { SHADOWS_LEVELS } from "../../../src/lib/shadows/levels.ts";

const OUT = new URL("../../../public/mockup-shadows.html", import.meta.url);
const CSS = readFileSync(new URL("../../../src/styles/global.css", import.meta.url), "utf8");
const CARDS_PER_LEVEL = 25;
const LEVEL_LABELS: Record<string, string> = {
  latwy: "Poziom 1 (4 pary)",
  sredni: "Poziom 2 (5 par)",
  trudny: "Poziom 3 (6 par)",
  pozy: "Poziom 4 (6 par)",
};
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
      /^--(background|foreground|card|primary|primary-foreground|muted|muted-foreground|border|symmetry-[a-z]+):/.test(
        line,
      ),
    )
    .map((line) => `${line};`)
    .join("\n        ");
}

/** Karta makiety: obrazki lewej kolumny, ich cienie (w kolejności obrazków) i kolejność cieni w prawej kolumnie. */
type Compact = { i: string[]; h: string[]; o: number[] };

function cardsFor(levelIndex: number): Compact[] {
  const level = SHADOWS_LEVELS[levelIndex];
  const cards: Compact[] = [];
  const keys = new Set<string>();
  for (let guard = 0; cards.length < CARDS_PER_LEVEL && guard < CARDS_PER_LEVEL * 40; guard += 1) {
    const card = generateShadowsCard(Math.random, level);
    if (card === null) continue;
    const rasters = card.pictures.map((id) => shadowPictureById(id)?.raster);
    const key = card.pictures.join(",");
    if (keys.has(key) || rasters.some((raster) => raster === undefined)) continue;
    keys.add(key);
    cards.push({ i: rasters.map((r) => r!.image), h: rasters.map((r) => r!.shadow!), o: card.shadowOrder });
  }
  if (cards.length < CARDS_PER_LEVEL) throw new Error(`za mało kart ${level.id}: ${cards.length}`);
  return cards;
}

const data = {
  levels: SHADOWS_LEVELS.map((level, index) => ({
    id: level.id,
    label: LEVEL_LABELS[level.id],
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
  <h1>Makieta: „Cienie” na ekranie</h1>
  <p class="lead">Dziecko stuka kropkę przy obrazku, potem kropkę przy cieniu (albo odwrotnie); między nimi pojawia się kreska. Bez przeciągania. ✓ jest aktywny, gdy każdy obrazek ma kreskę. Ustaw wariant, stuknij „Start” i daj urządzenie dziecku; strzałka w lewym górnym rogu wraca tutaj (w aplikacji przy trwającej grze zapyta „Gra trwa. Wyjść?”).</p>
  <fieldset><legend>Poziom</legend>${radios(
    "level",
    data.levels.map((level) => ({ id: level.id, label: level.label })),
  )}</fieldset>
  <fieldset><legend>Stuknięcie kropki, która ma już kreskę</legend>${radios("retap", [
    {
      id: "remove",
      label: "A. Zdejmuje kreskę",
      hint: "kreska znika od razu; żeby połączyć inaczej, stuka się dwie kropki od nowa",
    },
    {
      id: "move",
      label: "B. Zaznacza kropkę, kreska czeka na przeniesienie",
      hint: "kreska zostaje (blednie), stuknięcie kropki po drugiej stronie ją przenosi, drugie stuknięcie tej samej kropki ją zdejmuje",
    },
  ])}</fieldset>
  <fieldset><legend>Kolor kreski</legend>${radios("color", [
    { id: "primary", label: "Kolor akcentu (zielony)", hint: "jak obwódka w „Który nie pasuje”" },
    { id: "pencil", label: "Ciemna jak ołówek", hint: "jak kreska na papierze" },
    { id: "crayons", label: "Każda kreska inną kredką", hint: "łatwiej rozróżnić kreski, które się krzyżują" },
  ])}</fieldset>
  <fieldset><legend>Grubość kreski</legend>${radios("width", [
    { id: "thin", label: "Cienka", hint: "ok. 3 px na telefonie w pionie" },
    { id: "thick", label: "Gruba", hint: "ok. 6–7 px na telefonie w pionie" },
  ])}</fieldset>
  <fieldset><legend>Gdzie można stuknąć</legend>${radios("target", [
    { id: "picture", label: "Obrazek albo kropka", hint: "cała połowa rzędu: obrazek (cień) i jego kropka" },
    { id: "dot", label: "Tylko kropka", hint: "pole wokół kropki, na całą wysokość rzędu" },
  ])}</fieldset>
  <fieldset><legend>Po złym sprawdzeniu</legend>${radios("marks", [
    { id: "lines", label: "Pokaż złe kreski", hint: "zła kreska staje się przerywana; dobrej pary nie widać" },
    { id: "shake", label: "Tylko że coś nie gra", hint: "plansza się trzęsie, żadna kreska nie jest wskazana" },
  ])}</fieldset>
  <fieldset><legend>Postać przy pochwale</legend>${radios("character", CHARACTERS)}</fieldset>
  <div class="row"><button id="start" class="primary">Start</button><button id="resume" hidden>Wróć do gry</button></div>
  <p class="note">Strona tymczasowa, nie jest częścią PrintoKids. Zapamiętuje tylko wybrany wariant (localStorage tego urządzenia).</p>
</section>`;

const game = `
<section id="game" hidden>
  <button id="exit" aria-label="Wyjdź"><svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg></button>
  <div id="boardWrap"><svg id="board" aria-label="Karta"></svg><img id="cheer" alt="" hidden /><div id="stars"></div></div>
  <div id="bottom">
    <button id="check" aria-label="Sprawdź"><svg viewBox="0 0 100 100"><path d="M24 52 L43 70 L77 32" /></svg></button>
    <button id="next" aria-label="Nowa karta" hidden><svg viewBox="0 0 100 100"><path d="M22 50 H74 M54 28 L76 50 L54 72" /></svg></button>
  </div>
</section>`;

const script = `
const DATA = ${JSON.stringify(data)};
// Jednostki planszy: obrazek P×P, kropka D od pola, środek M między kropkami, rząd R.
const P = 30, D = 5, M = 44, R = 34, PAD = 3;
const W = P + D + M + D + P;
const LX = P + D, RX = P + D + M; // kropka lewa i prawa
const CRAYONS = ["red", "blue", "green", "orange", "purple", "brown"];
const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const KEY = "mockup-shadows-v1";
const opts = Object.assign(
  { level: "latwy", retap: "remove", color: "primary", width: "thick", target: "picture", marks: "lines", character: "kot" },
  JSON.parse(localStorage.getItem(KEY) || "{}"),
);
let game = null;
let gameId = 0;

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
  const n = card.i.length;
  // links[l] = prawy rząd połączony z obrazkiem l albo null; answer[l] = rząd jego cienia.
  game = { id: ++gameId, card, n, links: Array(n).fill(null), sel: null, wrong: new Set(), dirty: true, solved: false,
    answer: card.i.map((_, l) => card.o.indexOf(l)) };
  $("cheer").hidden = true;
  $("stars").innerHTML = "";
  showGame();
}

function showGame() {
  $("setup").hidden = true;
  $("game").hidden = false;
  document.body.style.setProperty("--board-aspect", String((W + 2 * PAD) / (game.n * R + 2 * PAD)));
  draw();
}

const leftOf = (row) => game.links.indexOf(row); // lewy obrazek połączony z prawym rzędem
const connected = (side, row) => (side === "L" ? game.links[row] !== null : leftOf(row) >= 0);

function link(left, right) {
  const old = leftOf(right);
  if (old >= 0) game.links[old] = null;
  game.links[left] = right;
  touched(left);
  if (old >= 0) touched(old);
}
function unlink(side, row) {
  const left = side === "L" ? row : leftOf(row);
  if (left < 0) return;
  game.links[left] = null;
  touched(left);
}
function touched(left) {
  game.dirty = true;
  game.wrong.delete(left);
}

function tap(side, row) {
  if (game.solved) return;
  const sel = game.sel;
  if (sel === null) {
    if (connected(side, row) && opts.retap === "remove") unlink(side, row);
    else game.sel = { side, row };
  } else if (sel.side === side && sel.row === row) {
    if (opts.retap === "move" && connected(side, row)) unlink(side, row);
    game.sel = null;
  } else if (sel.side === side) {
    game.sel = { side, row };
  } else {
    const left = side === "L" ? row : sel.row;
    const right = side === "R" ? row : sel.row;
    link(left, right);
    game.sel = null;
  }
  draw();
}

function canCheck() {
  return !game.solved && game.dirty && game.links.every((r) => r !== null);
}

function check() {
  if (!canCheck()) return;
  game.dirty = false;
  const wrong = game.links.flatMap((r, l) => (r === game.answer[l] ? [] : [l]));
  if (wrong.length === 0) {
    game.solved = true;
    game.sel = null;
    game.wrong.clear();
    praise();
  } else if (opts.marks === "lines") {
    game.wrong = new Set(wrong);
  } else {
    const board = $("board");
    board.classList.remove("shake");
    void board.getBoundingClientRect();
    board.classList.add("shake");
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

function lineColor(left) {
  if (opts.color === "pencil") return "var(--foreground)";
  if (opts.color === "crayons") return "var(--symmetry-" + CRAYONS[left % CRAYONS.length] + ")";
  return "var(--primary)";
}

function draw() {
  const { card, n } = game;
  const svg = $("board");
  // Obrazki rysują się raz na kartę; kreski, kropki i pola stuknięcia przy każdej zmianie.
  if (svg.dataset.card !== String(game.id)) {
    svg.innerHTML = "";
    svg.dataset.card = String(game.id);
    svg.setAttribute("viewBox", -PAD + " " + -PAD + " " + (W + 2 * PAD) + " " + (n * R + 2 * PAD));
    const pics = el("g", {}, svg);
    for (let row = 0; row < n; row += 1) {
      const cy = row * R + R / 2;
      el("image", { href: card.i[row], x: 0, y: cy - P / 2, width: P, height: P }, pics);
      el("image", { href: card.h[card.o[row]], x: W - P, y: cy - P / 2, width: P, height: P }, pics);
    }
    el("g", { id: "marks" }, svg);
  }
  const board = document.getElementById("marks");
  board.innerHTML = "";
  const lineW = opts.width === "thick" ? 2.8 : 1.3;
  const moving = game.sel !== null && opts.retap === "move" && connected(game.sel.side, game.sel.row)
    ? (game.sel.side === "L" ? game.sel.row : leftOf(game.sel.row)) : -1;
  // Kreski pod kropkami.
  game.links.forEach((right, left) => {
    if (right === null) return;
    const wrong = game.wrong.has(left);
    el("line", {
      x1: LX, y1: left * R + R / 2, x2: RX, y2: right * R + R / 2,
      stroke: lineColor(left), "stroke-width": lineW, "stroke-linecap": "round",
      "stroke-dasharray": wrong ? lineW * 1.2 + " " + lineW * 2.4 : "none",
      opacity: left === moving ? 0.35 : 1,
      class: wrong ? "wrong" : "",
    }, board);
  });
  for (const side of ["L", "R"]) {
    for (let row = 0; row < n; row += 1) {
      const cy = row * R + R / 2;
      const cx = side === "L" ? LX : RX;
      const selected = game.sel !== null && game.sel.side === side && game.sel.row === row;
      if (selected) {
        el("rect", { x: side === "L" ? -1.5 : W - P - 1.5, y: cy - P / 2 - 1.5, width: P + 3, height: P + 3, rx: 4,
          fill: "none", stroke: "var(--primary)", "stroke-width": 1.2, opacity: 0.6 }, board);
        el("circle", { cx, cy, r: 5.5, fill: "none", stroke: "var(--primary)", "stroke-width": 1.6, class: "pulse" }, board);
      }
      el("circle", { cx, cy, r: 2.6, fill: connected(side, row) || selected ? "var(--primary)" : "var(--foreground)" }, board);
      // Pole stuknięcia: cała połowa rzędu (obrazek i kropka) albo pas wokół kropki.
      const hit = opts.target === "picture"
        ? (side === "L" ? { x: -PAD, width: LX + 11 + PAD } : { x: RX - 11, width: W - RX + 11 + PAD })
        : { x: cx - 11, width: 22 };
      const t = el("rect", { ...hit, y: row * R, height: R, fill: "transparent", class: "hit" }, board);
      t.addEventListener("pointerdown", (event) => { event.preventDefault(); tap(side, row); });
    }
  }
  $("check").hidden = game.solved;
  $("check").disabled = !canCheck();
  $("next").hidden = !game.solved;
}

$("start").addEventListener("click", () => { readSetup(); newGame(); });
$("resume").addEventListener("click", () => { readSetup(); showGame(); });
$("exit").addEventListener("click", showSetup);
$("check").addEventListener("click", check);
$("next").addEventListener("click", newGame);
showSetup();
`;

const html = `<!doctype html>
<!-- Tymczasowa makieta „Cieni” na ekranie. Nie jest częścią produktu; usunąć przed wydaniem na prod.
     Generowana przez context/changes/shadows-on-screen/mockup.mts; nie edytuj ręcznie. -->
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Makieta: „Cienie” na ekranie</title>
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
      #board { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
      #bottom { display: flex; align-items: center; justify-content: center; }
      @media (orientation: landscape) and (min-aspect-ratio: 5/4) {
        #game { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); }
        #exit { position: absolute; top: max(6px, env(safe-area-inset-top)); left: max(6px, env(safe-area-inset-left)); }
        #boardWrap { grid-column: 2; height: 100%; aspect-ratio: var(--board-aspect); }
        #bottom { grid-column: 3; }
      }
      .hit { cursor: pointer; }
      .pulse { transform-box: fill-box; transform-origin: center; animation: pulse 1.1s ease-in-out infinite; }
      .wrong { animation: blink 0.45s 2; }
      .shake { animation: shake 0.45s; }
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
      @keyframes pulse { 50% { transform: scale(1.25); opacity: 0.5; } }
      @keyframes blink { 50% { opacity: 0.15; } }
      @keyframes shake { 20%, 60% { transform: translateX(-2%); } 40%, 80% { transform: translateX(2%); } }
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
      @media (prefers-reduced-motion: reduce) { .pulse, .wrong, .shake, #next, #cheer, .star { animation: none; } .star { display: none; } }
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
console.log(`public/mockup-shadows.html: ${data.levels.map((l) => `${l.id} ${l.cards.length}`).join(", ")}`);
