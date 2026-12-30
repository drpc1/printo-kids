// Makieta historyczna sprzed zmiany replace-simple-icons; uruchomi się na kodzie z commitu 7b1ba72f, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Makieta karty „Policz” (S-79) przed US i FR. Nie jest kodem produktu. Pisze do tego folderu mockup-*.png
// i jeden mockup.pdf (A4, 1:1) z prawdziwych ikon „Który nie pasuje” i pasa postaci z produktu.
// Poziom mówi, co dziecko liczy: 1 do 5 i 2 do 10 (jeden rodzaj w rzędzie), 3 do 10 i 4 do 20 (rodzaje wymieszane,
// identyczne obrazki). „Odpowiedź” to osobny wybór na Poziomach 1–2 (decyzja użytkowniczki 2026-12-27): kropki (nie zna
// cyfr), zakresl (zna cyfry, nie pisze ich), wpisz (pisze cyfry). Na Poziomach 3–4 dziecko zawsze wpisuje liczbę.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/count-card/mockup.mts
// Drukuj w skali 100% („Rzeczywisty rozmiar”).
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { iconById, type Icon, type IconFigure } from "../../../src/lib/odd-one-out/icons.ts";
import { characterContentLeft, characterContentRight, characterSheetSrc } from "../../../src/lib/sheet/character.ts";
import { layoutSpeechBand, SPEECH_BAND } from "../../../src/lib/sheet/speech.ts";
import { iconBounds } from "../../../src/lib/size-order/layout.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(OUT, "../../..");
const PAGE = { w: 210, h: 297, inset: 10 };
const TOP = PAGE.inset + SPEECH_BAND.characterSize + 8;
const RIGHT = PAGE.w - PAGE.inset;
const FONT = 'font-family="ui-sans-serif, system-ui, sans-serif"';
const INK = "#111";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function icon(id: string): Icon {
  const found = iconById(id);
  if (found === undefined) throw new Error(`Nie ma ikony ${id}`);
  return found;
}

function figureSvg(f: IconFigure): string {
  const fill = f.tone === "ink" ? INK : "#fff";
  const turn = (cx: number, cy: number, angle?: number) =>
    angle === undefined ? "" : ` transform="rotate(${angle} ${cx} ${cy})"`;
  switch (f.kind) {
    case "circle":
      return `<circle cx="${f.cx}" cy="${f.cy}" r="${f.r}" fill="${fill}"/>`;
    case "ellipse":
      return `<ellipse cx="${f.cx}" cy="${f.cy}" rx="${f.rx}" ry="${f.ry}" fill="${fill}"${turn(f.cx, f.cy, f.rotate)}/>`;
    case "rect":
      return `<rect x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="${f.rx ?? 0}" fill="${fill}"${turn(f.x + f.width / 2, f.y + f.height / 2, f.rotate)}/>`;
    case "polygon":
      return `<polygon points="${f.points.map((p) => p.join(",")).join(" ")}" fill="${fill}"/>`;
    case "line":
      return `<line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" stroke="${fill}" stroke-width="${f.strokeWidth}" stroke-linecap="round"/>`;
    case "path":
      return f.strokeWidth === undefined
        ? `<path d="${f.d}" fill="${fill}"/>`
        : `<path d="${f.d}" fill="none" stroke="${fill}" stroke-width="${f.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
}

/** Wymiary ikony, której dłuższy bok ma `side` mm. */
function iconSize(id: string, side: number): { w: number; h: number; k: number } {
  const b = iconBounds(icon(id));
  const k = side / Math.max(b.x1 - b.x0, b.y1 - b.y0);
  return { w: (b.x1 - b.x0) * k, h: (b.y1 - b.y0) * k, k };
}

function iconAt(id: string, box: Box, side: number): string {
  const b = iconBounds(icon(id));
  const { k } = iconSize(id, side);
  const figures = icon(id).figures.map(figureSvg).join("");
  return `<g transform="translate(${(box.x - b.x0 * k).toFixed(2)} ${(box.y - b.y0 * k).toFixed(2)}) scale(${k.toFixed(4)})">${figures}</g>`;
}

/** Rozrzuca obrazki po polu; żadne dwa nie są bliżej niż `gap` mm, więc nic się nie zasłania. */
function scatter(ids: readonly string[], area: Box, side: number, gap: number, rand: () => number): Box[] {
  for (let attempt = 0; attempt < 4000; attempt++) {
    const placed: Box[] = [];
    for (const id of ids) {
      const { w, h } = iconSize(id, side);
      for (let tries = 0; tries < 300; tries++) {
        const box = { x: area.x + rand() * (area.w - w), y: area.y + rand() * (area.h - h), w, h };
        const free = placed.every(
          (p) =>
            box.x + w + gap <= p.x || p.x + p.w + gap <= box.x || box.y + h + gap <= p.y || p.y + p.h + gap <= box.y,
        );
        if (free) {
          placed.push(box);
          break;
        }
      }
    }
    if (placed.length === ids.length) return placed;
  }
  throw new Error("Obrazki nie mieszczą się w polu");
}

function band(text: string, characterId: string): string {
  const {
    character: c,
    bubble: b,
    tail,
    text: tx,
  } = layoutSpeechBand({
    pageWidth: PAGE.w,
    inset: PAGE.inset,
    top: PAGE.inset,
    text,
    contentLeft: characterContentLeft(characterId),
    contentRight: characterContentRight(characterId),
  });
  const src = characterSheetSrc(characterId);
  if (src === null) throw new Error(`Postać ${characterId} nie ma obrazka`);
  const data = readFileSync(resolve(ROOT, `public${src}`)).toString("base64");
  const s = SPEECH_BAND.bubbleStroke;
  return [
    `<image href="data:image/webp;base64,${data}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}"/>`,
    `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="${b.radius}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<path d="M ${tail.baseX} ${tail.baseTopY} L ${tail.tipX} ${tail.tipY} L ${tail.baseX} ${tail.baseBottomY}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<line x1="${tail.baseX + s}" y1="${tail.baseTopY + s}" x2="${tail.baseX + s}" y2="${tail.baseBottomY - s}" stroke="#fff" stroke-width="${s * 2.5}"/>`,
    ...tx.lines.map(
      (l) =>
        `<text x="${tx.x}" y="${l.y + l.size * SPEECH_BAND.baselineShift}" ${FONT} font-size="${l.size}" text-anchor="middle" fill="${INK}">${l.text}</text>`,
    ),
  ].join("");
}

const frame = (b: Box, r = 1.5) =>
  `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${r}" fill="#fff" stroke="${INK}" stroke-width="0.5"/>`;

type Answer = "kropki" | "zakresl" | "wpisz";

const INSTRUCTIONS: Record<Answer, string> = {
  kropki: "Policz obrazki. Narysuj tyle samo kropek.",
  zakresl: "Policz obrazki. Zakreśl, ile ich jest.",
  wpisz: "Policz obrazki. Wpisz, ile ich jest.",
};

interface Row {
  id: string;
  count: number;
  /** Trzy liczby rosnąco dla „zakresl”; jedna to `count`. */
  choices?: readonly [number, number, number];
}

/** Pole obrazków i pole kropek poziomu. Obrazki leżą tak samo przy każdej odpowiedzi. */
const LEVEL_1 = { max: 5, side: 21, gap: 4, areaW: 98, dots: { w: 70, h: 40 } };
const LEVEL_2 = { max: 10, side: 14, gap: 3, areaW: 118, dots: { w: 62, h: 42 } };

function answerSvg(answer: Answer, row: Row, dots: { w: number; h: number }, middle: number): string {
  if (answer === "kropki") return frame({ x: RIGHT - dots.w, y: middle - dots.h / 2, ...dots });
  if (answer === "wpisz") return frame({ x: RIGHT - 32, y: middle - 14, w: 32, h: 28 });
  if (row.choices?.filter((n) => n === row.count).length !== 1) throw new Error("Rząd nie ma jednej odpowiedzi");
  // Jedna ramka oddziela liczby od obrazków; w środku jest miejsce na kółko wokół każdej liczby.
  const size = 13;
  const box = { x: RIGHT - 62, y: middle - 14, w: 62, h: 28 };
  const numbers = row.choices.map(
    (n, k) =>
      `<text x="${box.x + box.w / 2 + (k - 1) * 19.5}" y="${middle + size * SPEECH_BAND.baselineShift}" ${FONT} font-size="${size}" text-anchor="middle" fill="${INK}">${n}</text>`,
  );
  return frame(box) + numbers.join("");
}

function rowsSheet(
  level: typeof LEVEL_1,
  answer: Answer,
  characterId: string,
  rows: readonly Row[],
  seed: number,
): string {
  const rand = mulberry32(seed);
  const rowH = (PAGE.h - PAGE.inset - TOP) / rows.length;
  const parts = [band(INSTRUCTIONS[answer], characterId)];
  rows.forEach((row, r) => {
    if (row.count > level.max) throw new Error("Liczba poza zakresem poziomu");
    const top = TOP + r * rowH;
    if (r > 0) {
      parts.push(
        `<line x1="${PAGE.inset}" y1="${top}" x2="${RIGHT}" y2="${top}" stroke="#ccc" stroke-width="0.25" stroke-dasharray="1.5 1.5"/>`,
      );
    }
    const ids = Array.from({ length: row.count }, () => row.id);
    const area = { x: PAGE.inset + 2, y: top + 4, w: level.areaW, h: rowH - 8 };
    scatter(ids, area, level.side, level.gap, rand).forEach((box) => parts.push(iconAt(row.id, box, level.side)));
    parts.push(answerSvg(answer, row, level.dots, top + rowH / 2));
  });
  return parts.join("");
}

function mixedSheet(
  text: string,
  characterId: string,
  kinds: readonly { id: string; count: number }[],
  seed: number,
  side: number,
): string {
  const rand = mulberry32(seed);
  const parts = [band(text, characterId)];
  const answersH = 52;
  const pile = { x: PAGE.inset, y: TOP, w: RIGHT - PAGE.inset, h: PAGE.h - PAGE.inset - answersH - 6 - TOP };
  parts.push(frame(pile, 3));
  const ids = kinds.flatMap((kind) => Array.from({ length: kind.count }, () => kind.id));
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const inner = { x: pile.x + 5, y: pile.y + 5, w: pile.w - 10, h: pile.h - 10 };
  scatter(ids, inner, side, 3.5, rand).forEach((box, i) => parts.push(iconAt(ids[i], box, side)));
  const slot = pile.w / kinds.length;
  const top = PAGE.h - PAGE.inset - answersH;
  kinds.forEach((kind, i) => {
    const cx = pile.x + slot * (i + 0.5);
    const { w, h } = iconSize(kind.id, 19);
    parts.push(iconAt(kind.id, { x: cx - w / 2, y: top + 20 - h, w, h }, 19));
    parts.push(frame({ x: cx - 14, y: top + 25, w: 28, h: 26 }));
  });
  return parts.join("");
}

const SHEETS = [
  {
    file: "poziom-1-kropki",
    body: rowsSheet(
      LEVEL_1,
      "kropki",
      "kot",
      [
        { id: "ryba", count: 3 },
        { id: "auto", count: 5 },
        { id: "tulipan", count: 2 },
        { id: "krolik", count: 4 },
      ],
      5,
    ),
  },
  {
    file: "poziom-1-zakresl",
    body: rowsSheet(
      LEVEL_1,
      "zakresl",
      "pies",
      [
        { id: "truskawka", count: 4, choices: [3, 4, 5] },
        { id: "lodka", count: 2, choices: [2, 3, 4] },
        { id: "kaczka", count: 5, choices: [3, 4, 5] },
        { id: "domek", count: 3, choices: [2, 3, 4] },
      ],
      8,
    ),
  },
  {
    file: "poziom-1-wpisz",
    body: rowsSheet(
      LEVEL_1,
      "wpisz",
      "jednorozec",
      [
        { id: "zolw", count: 2 },
        { id: "choinka", count: 4 },
        { id: "but", count: 3 },
        { id: "slon", count: 5 },
      ],
      13,
    ),
  },
  {
    file: "poziom-2-kropki",
    body: rowsSheet(
      LEVEL_2,
      "kropki",
      "dinozaur",
      [
        { id: "biedronka", count: 6 },
        { id: "marchewka", count: 9 },
        { id: "samolot", count: 7 },
        { id: "czapka", count: 10 },
      ],
      21,
    ),
  },
  {
    file: "poziom-2-zakresl",
    body: rowsSheet(
      LEVEL_2,
      "zakresl",
      "smok",
      [
        { id: "ryba", count: 8, choices: [7, 8, 9] },
        { id: "domek", count: 6, choices: [6, 7, 8] },
        { id: "tulipan", count: 10, choices: [8, 9, 10] },
        { id: "rakieta", count: 7, choices: [6, 7, 8] },
      ],
      34,
    ),
  },
  {
    file: "poziom-2-wpisz",
    body: rowsSheet(
      LEVEL_2,
      "wpisz",
      "wrozka",
      [
        { id: "babeczka", count: 7 },
        { id: "krolik", count: 10 },
        { id: "traktor", count: 6 },
        { id: "zoladz", count: 8 },
      ],
      55,
    ),
  },
  {
    file: "poziom-3",
    body: mixedSheet(
      "Policz takie same obrazki. Wpisz, ile ich jest.",
      "robot",
      [
        { id: "auto", count: 7 },
        { id: "slon", count: 4 },
        { id: "truskawka", count: 10 },
        { id: "domek", count: 6 },
      ],
      3,
      19,
    ),
  },
  {
    file: "poziom-4",
    body: mixedSheet(
      "Policz takie same obrazki. Wpisz, ile ich jest.",
      "rakieta",
      [
        { id: "ryba", count: 14 },
        { id: "tulipan", count: 20 },
        { id: "lodka", count: 11 },
      ],
      4,
      14,
    ),
  },
];

const svgs = SHEETS.map(
  ({ body }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE.w} ${PAGE.h}">${body}</svg>`,
);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
await page.setContent(
  `<!doctype html><meta charset="utf-8"><style>@page{size:A4;margin:0}body{margin:0}svg{display:block;width:210mm;height:297mm;break-after:page}svg:last-child{break-after:auto}</style>${svgs.join("")}`,
);
await page.pdf({ path: resolve(OUT, "mockup.pdf"), preferCSSPageSize: true, printBackground: true });
for (const [index, { file }] of SHEETS.entries()) {
  await page
    .locator("svg")
    .nth(index)
    .screenshot({ path: resolve(OUT, `mockup-${file}.png`) });
}
await browser.close();
console.log(`Zapisano mockup.pdf i ${SHEETS.length} PNG`);
