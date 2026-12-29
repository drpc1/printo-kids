// Makieta historyczna sprzed zmiany redraw-flat-pictures; uruchomi się na kodzie z commitu 2f461455, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Próbne kartki nowych kart: „Waga” (dwa poziomy), „Splątane sznurki”, „Budowle z klocków”, „Brakujący kawałek”.
// Nie jest kodem produktu. Pisze do tego folderu *.png (A4, 150 dpi).
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/new-cards-mockups/mockup.mts [nazwy kartek]
import { readFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build } from "esbuild";
import sharp from "sharp";
import { seeded } from "../../../src/lib/count/test-random.ts";
import { drawingBounds } from "../../../src/lib/shadows/bounds.ts";
import { shadowPictureById } from "../../../src/lib/shadows/families.ts";
import { PICTURE_BOX } from "../../../src/lib/shadows/picture-format.ts";
import { characterContentLeft, characterContentRight, characterSheetSrc } from "../../../src/lib/sheet/character.ts";
import { layoutSpeechBand, SPEECH_BAND } from "../../../src/lib/sheet/speech.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(OUT, "../../..");
const FONT = 'font-family="ui-sans-serif, system-ui, sans-serif"';
const INK = "#111";
const INSET = 10;
const RIGHT = 200;
const BOTTOM = 287;
const TOP = 44;

// Komponenty kartek składa esbuild: serwer Vite wstawał kilkanaście sekund i zawieszał się na src/lib/money/colors.ts.
const bundle = resolve(OUT, ".komponenty.mjs");
await build({
  stdin: {
    contents: `export { PictureInField } from "@/components/ShadowPicture";
export { MoneyPile } from "@/components/MoneyPile";
export { MONEY_SHEET } from "@/lib/money/sheet";`,
    resolveDir: ROOT,
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  packages: "external",
  alias: { "@": resolve(ROOT, "src") },
  outfile: bundle,
});
const { PictureInField, MoneyPile, MONEY_SHEET } = await import(pathToFileURL(bundle).href);
rmSync(bundle);

const boundsOf = (id: string) => {
  const b = drawingBounds(id);
  if (b === null) throw new Error(`Rysunek ${id} nie ma obrysu`);
  return b;
};
const inField = (id: string, x: number, y: number, size: number) =>
  renderToStaticMarkup(
    createElement(PictureInField, { picture: shadowPictureById(id), field: { x, y, size }, shadow: false }),
  );
/** Rysunek stojący na (cx, bottom), dłuższy bok `side` mm. */
function standing(id: string, cx: number, bottom: number, side: number): string {
  const b = boundsOf(id);
  const k = side / Math.max(b.x1 - b.x0, b.y1 - b.y0);
  return inField(id, cx - ((b.x0 + b.x1) / 2) * k, bottom - b.y1 * k, PICTURE_BOX * k);
}
const box = (x: number, y: number, w: number, h: number, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="none" stroke="${INK}" stroke-width="0.5" ${extra}/>`;
const divider = (y: number) =>
  `<line x1="${INSET}" y1="${y}" x2="${RIGHT}" y2="${y}" stroke="#ccc" stroke-width="0.25" stroke-dasharray="1.5 1.5"/>`;
const sheet = (parts: string[]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297">${parts.join("")}</svg>`;

function band(text: string, id: string): string {
  const { character: c, bubble: b, tail, text: tx } = layoutSpeechBand({
    pageWidth: 210,
    inset: INSET,
    top: INSET,
    text,
    contentLeft: characterContentLeft(id),
    contentRight: characterContentRight(id),
  });
  const s = SPEECH_BAND.bubbleStroke;
  return [
    `<image href="${characterSheetSrc(id)}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}"/>`,
    `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="${b.radius}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<path d="M ${tail.baseX} ${tail.baseTopY} L ${tail.tipX} ${tail.tipY} L ${tail.baseX} ${tail.baseBottomY}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<line x1="${tail.baseX + s}" y1="${tail.baseTopY + s}" x2="${tail.baseX + s}" y2="${tail.baseBottomY - s}" stroke="#fff" stroke-width="${s * 2.5}"/>`,
    ...tx.lines.map(
      (l) =>
        `<text x="${tx.x}" y="${l.y + l.size * SPEECH_BAND.baselineShift}" ${FONT} font-size="${l.size}" text-anchor="middle" fill="${INK}">${l.text}</text>`,
    ),
  ].join("");
}

// --- Waga ---------------------------------------------------------------------------------------------------------
type Load = { fruits?: string[]; cubes?: number };

/** Waga w równowadze: podstawa na `base`, szalki `arm` mm od środka. */
function scale(cx: number, base: number, arm: number, pan: number, fruit: number, left: Load, right: Load): string {
  const panY = base - 25;
  const beamY = base - 17;
  const line = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round" stroke-linecap="round"`;
  const parts = [
    `<path d="M ${cx - 13} ${base} L ${cx + 13} ${base} L ${cx + 9} ${base - 3.5} L ${cx - 9} ${base - 3.5} Z" fill="#ddd" ${line}/>`,
    `<path d="M ${cx - 2} ${base - 3.5} L ${cx - 1.3} ${beamY} L ${cx + 1.3} ${beamY} L ${cx + 2} ${base - 3.5} Z" fill="#ddd" ${line}/>`,
    `<rect x="${cx - arm - 1}" y="${beamY - 1.4}" width="${2 * arm + 2}" height="2.8" rx="1.4" fill="#ddd" ${line}/>`,
    `<circle cx="${cx}" cy="${beamY}" r="2.4" fill="#fff" ${line}/>`,
  ];
  for (const [side, load] of [[-1, left], [1, right]] as const) {
    const x = cx + side * arm;
    parts.push(
      `<line x1="${x}" y1="${beamY - 1.4}" x2="${x}" y2="${panY + 3}" ${line}/>`,
      `<path d="M ${x - pan / 2} ${panY} L ${x + pan / 2} ${panY} Q ${x + pan / 2 - 3} ${panY + 4} ${x} ${panY + 4} Q ${x - pan / 2 + 3} ${panY + 4} ${x - pan / 2} ${panY} Z" fill="#ddd" ${line}/>`,
    );
    const fruits = load.fruits ?? [];
    const cubes = load.cubes ?? 0;
    const cube = 6;
    const perRow = Math.min(cubes, 3);
    const cubesWidth = perRow * cube;
    const total = fruits.length * fruit + cubesWidth + (fruits.length > 0 && cubes > 0 ? 2 : 0);
    let at = x - total / 2;
    for (const id of fruits) {
      parts.push(standing(id, at + fruit / 2, panY - 0.4, fruit - 1));
      at += fruit;
    }
    if (fruits.length > 0) at += 2;
    for (let i = 0; i < cubes; i++) {
      const row = Math.floor(i / 3);
      parts.push(
        `<rect x="${at + (i % 3) * cube}" y="${panY - 0.3 - (row + 1) * cube}" width="${cube}" height="${cube}" rx="0.6" fill="#fff" ${line}/>`,
      );
    }
  }
  return parts.join("");
}

const PEACH = "owoce-lata-8";
const BANANA = "owoce-lata-3";
const PINEAPPLE = "owoce-lata-7";
const STRAWBERRY = "owoce-lata-1";
const APRICOT = "owoce-lata-4";
const BERRIES = "owoce-lata-6";
const ROW = (BOTTOM - TOP) / 3;
const times = (id: string, n: number) => Array<string>(n).fill(id);

function scaleEasy(): string {
  const rows: [string, number, number][] = [
    [BANANA, 2, 2],
    [PEACH, 3, 2],
    [STRAWBERRY, 1, 3],
  ];
  return sheet([
    band("Ile klocków trzeba położyć na pustej szalce? Dorysuj je.", "kot"),
    ...rows.flatMap(([id, weight, n], index) => {
      const base = TOP + (index + 1) * ROW - 10;
      return [
        index > 0 ? divider(TOP + index * ROW) : "",
        scale(54, base, 23, 38, 17, { fruits: [id] }, { cubes: weight }),
        scale(152, base, 24, 44, n > 2 ? 13.5 : 17, { fruits: times(id, n) }, {}),
      ];
    }),
  ]);
}

function scaleHard(): string {
  const rows: [Load, Load, Load, Load, string][] = [
    [{ fruits: times(PEACH, 2) }, { cubes: 6 }, { fruits: [PEACH, BANANA] }, { cubes: 5 }, BANANA],
    [{ fruits: [BERRIES] }, { cubes: 2 }, { fruits: [PINEAPPLE] }, { fruits: times(BERRIES, 2), cubes: 1 }, PINEAPPLE],
    [{ fruits: times(STRAWBERRY, 2) }, { cubes: 2 }, { fruits: [APRICOT, STRAWBERRY] }, { cubes: 5 }, APRICOT],
  ];
  return sheet([
    band("Ile klocków waży owoc? Wpisz liczbę.", "robot"),
    ...rows.flatMap(([a, b, c, d, asked], index) => {
      const base = TOP + (index + 1) * ROW - 16;
      const middle = base - 17;
      return [
        index > 0 ? divider(TOP + index * ROW) : "",
        scale(43, base, 17, 31, 13, a, b),
        scale(114, base, 18, 33, 12, c, d),
        standing(asked, 161, middle + 8, 16),
        `<text x="173.5" y="${middle + 3}" ${FONT} font-size="9" text-anchor="middle" fill="${INK}">=</text>`,
        box(179, middle - 11, 21, 23),
      ];
    }),
  ]);
}

// --- Splątane sznurki ---------------------------------------------------------------------------------------------
function strings(): string {
  const random = seeded(12);
  const n = 4;
  const slots = [33, 81, 129, 177];
  const [top, bottom] = [82, 250];
  const swaps = [[0, 2], [1], [0, 2], [1], [0], [2]];
  const order = [0, 1, 2, 3];
  const points = order.map((s) => [{ x: slots[s], y: top }]);
  const layer = (bottom - top) / swaps.length;
  swaps.forEach((pairs, index) => {
    for (const p of pairs) [order[p], order[p + 1]] = [order[p + 1], order[p]];
    const last = index === swaps.length - 1;
    order.forEach((s, slot) => {
      const jitter = last ? 0 : (random() - 0.5) * 16;
      points[s].push({ x: slots[slot] + jitter, y: top + (index + 1) * layer });
    });
  });
  const paths = points.map((ps) =>
    ps.slice(1).reduce((d, p, i) => {
      const q = ps[i];
      const bend = (p.y - q.y) * 0.55;
      return `${d} C ${q.x} ${q.y + bend} ${p.x} ${p.y - bend} ${p.x} ${p.y}`;
    }, `M ${ps[0].x} ${ps[0].y}`),
  );
  const animals = ["zwierzatka-2", "zwierzatka-8", "zwierzatka-1", "zwierzatka-4"];
  const houses = ["owoce-lata-1", "owoce-lata-7", "owoce-lata-2", "owoce-lata-3"];
  console.log("sznurki:", order.map((s, slot) => `${animals[s]} → ${houses[slot]}`).join(", "));
  return sheet([
    band("Dokąd prowadzi każdy sznurek? Pokoloruj każdy innym kolorem.", "smok"),
    ...[2, 0, 3, 1].map(
      (s) =>
        `<path d="${paths[s]}" fill="none" stroke="${INK}" stroke-width="5.4"/><path d="${paths[s]}" fill="none" stroke="#fff" stroke-width="4.4"/>`,
    ),
    ...Array.from({ length: n }, (_, i) => standing(animals[i], slots[i], top - 1, 29) + standing(houses[i], slots[i], bottom + 31, 28)),
  ]);
}

// --- Budowle z klocków --------------------------------------------------------------------------------------------
function building(heights: number[][], cx: number, bottom: number, c: number): string {
  const w = c * Math.cos(Math.PI / 6);
  const cells = heights.flatMap((row, j) => row.map((h, i) => ({ i, j, h }))).filter(({ h }) => h > 0);
  const px = (i: number, j: number) => (i - j) * w;
  const py = (i: number, j: number, z: number) => (i + j) * (c / 2) - z * c;
  const xs = cells.flatMap(({ i, j }) => [px(i + 1, j), px(i, j + 1)]);
  const ys = cells.map(({ i, j }) => py(i + 1, j + 1, 0));
  const dx = cx - (Math.min(...xs) + Math.max(...xs)) / 2;
  const dy = bottom - Math.max(...ys);
  const face = (points: [number, number, number][], fill: string) =>
    `<polygon points="${points.map(([i, j, z]) => `${px(i, j) + dx},${py(i, j, z) + dy}`).join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round"/>`;
  return cells
    .sort((a, b) => a.i + a.j - (b.i + b.j))
    .flatMap(({ i, j, h }) =>
      Array.from({ length: h }, (_, z) =>
        [
          face([[i, j + 1, z], [i + 1, j + 1, z], [i + 1, j + 1, z + 1], [i, j + 1, z + 1]], "#d4d4d4"),
          face([[i + 1, j, z], [i + 1, j + 1, z], [i + 1, j + 1, z + 1], [i + 1, j, z + 1]], "#a3a3a3"),
          face([[i, j, z + 1], [i + 1, j, z + 1], [i + 1, j + 1, z + 1], [i, j + 1, z + 1]], "#fff"),
        ].join(""),
      ),
    )
    .join("");
}

function buildings(): string {
  const maps = [[[2, 1]], [[3, 1], [1, 0]], [[2, 2], [2, 1]], [[3, 2, 1], [2, 1, 0]]];
  console.log("budowle:", maps.map((m) => m.flat().reduce((a, b) => a + b, 0)).join(", "));
  const h = (BOTTOM - TOP) / 2;
  return sheet([
    band("Z ilu klocków jest każda budowla? Wpisz liczbę.", "rakieta"),
    divider(TOP + h),
    `<line x1="105" y1="${TOP}" x2="105" y2="${BOTTOM}" stroke="#ccc" stroke-width="0.25" stroke-dasharray="1.5 1.5"/>`,
    ...maps.flatMap((map, index) => {
      const cx = index % 2 === 0 ? 57.5 : 152.5;
      const top = TOP + Math.floor(index / 2) * h;
      return [building(map, cx, top + 84, 16), box(cx - 14, top + 91, 28, 24)];
    }),
  ]);
}

// --- Brakujący kawałek --------------------------------------------------------------------------------------------
/** Kawałek (kolumna, rząd) z siatki 3×3 nałożonej na kwadrat wokół rysunku. */
function tile(id: string, col: number, row: number, x: number, y: number, size: number): string {
  const b = boundsOf(id);
  const side = Math.max(b.x1 - b.x0, b.y1 - b.y0) + 4;
  const left = (b.x0 + b.x1 - side) / 2;
  const topEdge = (b.y0 + b.y1 - side) / 2;
  const t = side / 3;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${left + col * t} ${topEdge + row * t} ${t} ${t}">${inField(id, 0, 0, PICTURE_BOX)}</svg>`;
}

function missingPiece(): string {
  type Piece = [string, number, number];
  const puzzles: { id: string; hole: [number, number]; pieces: Piece[] }[] = [
    {
      id: "ptaki-5",
      hole: [2, 0],
      pieces: [["ptaki-5", 0, 0], ["ptaki-5", 1, 1], ["ptaki-5", 2, 0], ["ptaki-5", 2, 1]],
    },
    {
      id: "lokomotywy-3",
      hole: [0, 1],
      pieces: [["lokomotywy-8", 0, 1], ["lokomotywy-3", 0, 1], ["lokomotywy-3", 1, 1], ["lokomotywy-1", 0, 1]],
    },
  ];
  const h = (BOTTOM - TOP) / 2;
  const s = 30;
  return sheet([
    band("Którego kawałka brakuje? Zakreśl go.", "kot"),
    divider(TOP + h),
    ...puzzles.flatMap(({ id, hole, pieces }, index) => {
      const x = 14;
      const y = TOP + index * h + (h - 3 * s) / 2;
      const parts: string[] = [];
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 3; col++)
          if (col !== hole[0] || row !== hole[1]) parts.push(tile(id, col, row, x + col * s, y + row * s, s + 0.05));
      parts.push(
        box(x, y, 3 * s, 3 * s),
        box(x + hole[0] * s, y + hole[1] * s, s, s, 'stroke-dasharray="1.5 1.2"'),
        `<text x="${x + (hole[0] + 0.5) * s}" y="${y + (hole[1] + 0.5) * s + 5}" ${FONT} font-size="14" text-anchor="middle" fill="${INK}">?</text>`,
        ...pieces.map(([pid, col, row], i) => {
          const px = 121 + (i % 2) * (s + 12);
          const py = y + 9 + Math.floor(i / 2) * (s + 12);
          return tile(pid, col, row, px, py, s) + box(px, py, s, s);
        }),
      );
      return parts;
    }),
  ]);
}

// --- Zapamiętaj ----------------------------------------------------------------------------------------------------
/** Rysunek na środku pola, dłuższy bok `side` mm. */
function centred(id: string, cx: number, cy: number, side: number): string {
  const b = boundsOf(id);
  const k = side / Math.max(b.x1 - b.x0, b.y1 - b.y0);
  return standing(id, cx, cy + ((b.y1 - b.y0) * k) / 2, side);
}

function memory(): string {
  const seen = ["psy-1", "lodki-1", "owoce-lata-1", "korony-3", "kaktusy-4", "ptaki-7"];
  const below = [
    "czajniki-1", "ptaki-7", "autka-5", "owoce-lata-1",
    "lodki-1", "zwierzatka-1", "kapelusze-3", "psy-1",
    "motyle-3", "korony-3", "owoce-lata-7", "kaktusy-4",
  ];
  if (below.filter((id) => seen.includes(id)).length !== seen.length) throw new Error("Zapamiętaj: zła odpowiedź");
  const fold = 148.5;
  return sheet([
    band("Zapamiętaj obrazki i zegnij kartkę. Zakreśl te, które pamiętasz.", "kot"),
    box(INSET, TOP, RIGHT - INSET, 98),
    ...seen.map((id, i) => centred(id, INSET + 190 * ((i % 3) + 0.5) / 3, TOP + 98 * (Math.floor(i / 3) + 0.5) / 2, 36)),
    `<line x1="0" y1="${fold}" x2="210" y2="${fold}" stroke="${INK}" stroke-width="0.4" stroke-dasharray="4 2.5"/>`,
    ...below.map((id, i) => centred(id, INSET + 190 * ((i % 4) + 0.5) / 4, 154 + 133 * (Math.floor(i / 4) + 0.5) / 3, 31)),
  ]);
}

// --- Obrazkowa wyszukiwanka ----------------------------------------------------------------------------------------
function pictureSearch(): string {
  const n = 7;
  const kinds = ["owoce-lata-1", "zwierzatka-1", "autka-1", "ptaki-9", "korony-1"];
  const targets = [[0, 1, 2], [3, 4, 0], [2, 3, 1]];
  const same = (a: number[], b: number[]) => a.every((v, i) => v === b[i]);
  /** Ile razy trójka stoi w kratkach w prawo, w lewo, w dół albo w górę. */
  const count = (grid: number[][], target: number[]) => {
    let found = 0;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++)
        for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          if (r + 2 * dr < 0 || r + 2 * dr >= n || c + 2 * dc < 0 || c + 2 * dc >= n) continue;
          if (same(target, [0, 1, 2].map((k) => grid[r + k * dr][c + k * dc]))) found++;
        }
    return found;
  };
  const random = seeded(7);
  const spots = [[1, 3, 0, 1], [3, 1, 1, 0], [5, 3, 0, 1]];
  for (let attempt = 1; attempt <= 20000; attempt++) {
    const grid = Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(random() * kinds.length)));
    targets.forEach((target, t) => {
      const [r, c, dr, dc] = spots[t];
      target.forEach((kind, k) => (grid[r + k * dr][c + k * dc] = kind));
    });
    if (!targets.every((target) => count(grid, target) === 1)) continue;
    console.log("wyszukiwanka: każda trójka raz, próba", attempt);
    const cell = 25;
    const left = 105 - (n * cell) / 2;
    const top = BOTTOM - n * cell;
    return sheet([
      band("Gdzie w kratkach ukryły się te rządki? Zakreśl je.", "smok"),
      ...targets.flatMap((target, t) => {
        const x = left + t * 61;
        return [box(x, 60, 53, 22), ...target.map((kind, k) => centred(kinds[kind], x + 10.5 + k * 16, 71, 14))];
      }),
      ...Array.from({ length: n + 1 }, (_, i) =>
        `<path d="M ${left} ${top + i * cell} H ${left + n * cell} M ${left + i * cell} ${top} V ${BOTTOM}" stroke="#999" stroke-width="0.3"/>`),
      ...grid.flatMap((row, r) => row.map((kind, c) => centred(kinds[kind], left + (c + 0.5) * cell, top + (r + 0.5) * cell, 18))),
    ]);
  }
  throw new Error("Wyszukiwanka: brak układu");
}

// --- Dwa takie same ------------------------------------------------------------------------------------------------
function twins(): string {
  const fields = [
    ["korony-1", "korony-4", "korony-7", "korony-2", "korony-5", "korony-9", "korony-4", "korony-8"],
    ["psy-3", "psy-7", "psy-1", "psy-4", "psy-8", "psy-4", "psy-2", "psy-5"],
  ];
  if (fields.some((ids) => new Set(ids).size !== ids.length - 1)) throw new Error("Takie same: ma być jedna para");
  const h = (BOTTOM - TOP) / 2;
  return sheet([
    band("Które dwa obrazki są takie same? Zakreśl je.", "robot"),
    divider(TOP + h),
    ...fields.flatMap((ids, f) =>
      ids.map((id, i) => centred(id, INSET + 190 * ((i % 4) + 0.5) / 4, TOP + f * h + 6 + (h - 12) * (Math.floor(i / 4) + 0.5) / 2, 38)),
    ),
  ]);
}

// --- Tabelka -------------------------------------------------------------------------------------------------------
function matrix(): string {
  const s = 30;
  const line = `fill="none" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"`;
  const animals = ["zwierzatka-2", "zwierzatka-1", "zwierzatka-8"];
  const fruits = ["owoce-lata-1", "owoce-lata-3", "owoce-lata-8"];
  const framed = (row: number, col: number, x: number, y: number) =>
    [
      `<circle cx="${x + 15}" cy="${y + 15}" r="12.5" ${line}/>`,
      `<rect x="${x + 3}" y="${y + 3}" width="24" height="24" ${line}/>`,
      `<path d="M ${x + 15} ${y + 2} L ${x + 28.5} ${y + 27.5} L ${x + 1.5} ${y + 27.5} Z" ${line}/>`,
    ][col] + centred(animals[row], x + 15, y + (col === 2 ? 20.5 : 15), col === 2 ? 12.5 : 17);
  const counted = (row: number, col: number, x: number, y: number) =>
    [[[15, 15]], [[9, 15], [21, 15]], [[15, 8.5], [9, 21], [21, 21]]][col]
      .map(([dx, dy]) => centred(fruits[row], x + dx, y + dy, 10.5))
      .join("");
  const tasks = [
    { cell: framed, hole: [1, 2], options: [[1, 0], [2, 2], [1, 2], [0, 2]] },
    { cell: counted, hole: [2, 1], options: [[2, 1], [2, 2], [1, 1], [2, 0]] },
  ];
  const h = (BOTTOM - TOP) / 2;
  return sheet([
    band("Co pasuje do pustego pola? Zakreśl.", "rakieta"),
    divider(TOP + h),
    ...tasks.flatMap(({ cell, hole, options }, index) => {
      const x = 14;
      const y = TOP + index * h + (h - 3 * s) / 2;
      const parts: string[] = [];
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 3; col++) {
          const [px, py] = [x + col * s, y + row * s];
          parts.push(`<rect x="${px}" y="${py}" width="${s}" height="${s}" fill="none" stroke="#999" stroke-width="0.3"/>`);
          parts.push(
            row === hole[0] && col === hole[1]
              ? `<text x="${px + 15}" y="${py + 20}" ${FONT} font-size="14" text-anchor="middle" fill="${INK}">?</text>`
              : cell(row, col, px, py),
          );
        }
      options.forEach(([row, col], i) => {
        const px = 121 + (i % 2) * (s + 12);
        const py = y + 9 + Math.floor(i / 2) * (s + 12);
        parts.push(cell(row, col, px, py), box(px, py, s, s));
      });
      return parts;
    }),
  ]);
}

// --- Splątane obrysy -----------------------------------------------------------------------------------------------
/** Sam obrys rysunku; obrazek /outline/<id> powstaje z czarnego cienia przy zapisie. */
function outline(id: string, cx: number, cy: number, side: number): string {
  const b = boundsOf(id);
  const k = side / Math.max(b.x1 - b.x0, b.y1 - b.y0);
  const size = PICTURE_BOX * k;
  return `<image href="/outline/${id}" x="${cx - ((b.x0 + b.x1) / 2) * k}" y="${cy - ((b.y0 + b.y1) / 2) * k}" width="${size}" height="${size}"/>`;
}
async function outlinePng(id: string): Promise<Buffer> {
  const n = 1000;
  const alpha = await sharp(resolve(ROOT, `public/shadows/${id}-cien.png`))
    .extractChannel("alpha").resize(n, n).blur(5).raw().toBuffer();
  const out = Buffer.alloc(n * n * 4);
  for (let i = 0; i < n * n; i++) out[i * 4 + 3] = Math.max(0, Math.min(255, (75 - Math.abs(alpha[i] - 128)) * 8));
  return sharp(out, { raw: { width: n, height: n, channels: 4 } }).png().toBuffer();
}

function tangledOutlines(): string {
  const hidden: [string, number, number, number][] = [
    ["dinozaury-2", 72, 108, 92],
    ["czajniki-1", 118, 128, 84],
    ["motyle-3", 142, 92, 78],
    ["kaktusy-4", 88, 138, 74],
  ];
  const below = ["psy-1", "motyle-3", "korony-3", "dinozaury-2", "kaktusy-4", "owoce-lata-7", "czajniki-1", "lokomotywy-1"];
  return sheet([
    band("Co ukryło się w splątanych kreskach? Zakreśl cztery obrazki.", "kot"),
    box(INSET, TOP, 190, 140),
    ...hidden.map(([id, x, y, side]) => outline(id, x, y, side)),
    ...below.map((id, i) => centred(id, INSET + 190 * ((i % 4) + 0.5) / 4, 190 + 97 * (Math.floor(i / 4) + 0.5) / 2, 36)),
  ]);
}

// --- Co zniknęło ---------------------------------------------------------------------------------------------------
function vanished(): string {
  const top = ["autka-1", "owoce-lata-2", "ptaki-7", "czajniki-1", "kapelusze-3", "lodki-1", "zwierzatka-1", "kaktusy-4", "korony-3"];
  const bottom = ["kaktusy-4", "zwierzatka-1", "czajniki-1", "korony-3", "lodki-1", "owoce-lata-2", "autka-1", "ptaki-7"];
  const gone = top.filter((id) => !bottom.includes(id));
  if (gone.length !== 1 || bottom.length !== top.length - 1) throw new Error("Co zniknęło: ma brakować jednego");
  console.log("zniknęło:", gone[0]);
  const place = (ids: string[], y: number) =>
    ids.map((id, i) => {
      const inTop = Math.min(5, Math.ceil(ids.length / 2));
      const row = i < inTop ? 0 : 1;
      const cols = row === 0 ? inTop : ids.length - inTop;
      return centred(id, INSET + 190 * ((row === 0 ? i : i - inTop) + 0.5) / cols, y + 29 + row * 56, 32);
    });
  return sheet([
    band("Co zniknęło z dolnej ramki? Zakreśl to na górze.", "robot"),
    box(INSET, TOP, 190, 116),
    ...place(top, TOP),
    box(INSET, 171, 190, 116),
    ...place(bottom, 171),
  ]);
}

// --- Droga po wzorze -----------------------------------------------------------------------------------------------
function patternPath(): string {
  const n = 6;
  const kinds = ["owoce-lata-1", "zwierzatka-1", "autka-1"];
  const random = seeded(5);
  const next = (p: number) => {
    const [r, c] = [Math.floor(p / n), p % n];
    return [r > 0 ? p - n : -1, r < n - 1 ? p + n : -1, c > 0 ? p - 1 : -1, c < n - 1 ? p + 1 : -1].filter((x) => x >= 0);
  };
  const end = n * n - 1;
  for (let attempt = 1; attempt <= 50000; attempt++) {
    const path = [0];
    while (path.at(-1) !== end) {
      const free = next(path.at(-1)!).filter((p) => !path.includes(p));
      if (free.length === 0) break;
      path.push(free[Math.floor(random() * free.length)]);
    }
    if (path.at(-1) !== end || path.length < 15 || path.length > 21) continue;
    const grid = Array.from({ length: n * n }, () => Math.floor(random() * kinds.length));
    path.forEach((p, i) => (grid[p] = i % kinds.length));
    let found = 0;
    const walk = (p: number, step: number, seen: Set<number>) => {
      if (p === end) return void found++;
      for (const q of next(p))
        if (found < 2 && !seen.has(q) && grid[q] === (step + 1) % kinds.length) walk(q, step + 1, new Set(seen).add(q));
    };
    walk(0, 0, new Set([0]));
    if (found !== 1) continue;
    console.log("droga po wzorze: jedna droga, pól", path.length, "próba", attempt);
    const cell = 29;
    const left = 105 - (n * cell) / 2;
    const top = 106;
    const arrow = (x: number, y: number) =>
      `<path d="M ${x - 5} ${y} H ${x + 4} M ${x} ${y - 4} L ${x + 4.5} ${y} L ${x} ${y + 4}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    return sheet([
      band("Przejdź przez kratki tak, jak pokazuje wzór. Narysuj drogę.", "smok"),
      box(left, 52, n * cell, 30),
      ...Array.from({ length: 6 }, (_, i) => centred(kinds[i % 3], left + 15 + i * 26, 67, 17) + arrow(left + 28.5 + i * 26, 67)),
      ...Array.from({ length: n + 1 }, (_, i) =>
        `<path d="M ${left} ${top + i * cell} H ${left + n * cell} M ${left + i * cell} ${top} V ${top + n * cell}" stroke="#999" stroke-width="0.3"/>`),
      ...grid.map((kind, p) => centred(kinds[kind], left + ((p % n) + 0.5) * cell, top + (Math.floor(p / n) + 0.5) * cell, 20)),
      arrow(left - 1.5, top - 6).replace("<path", `<path transform="rotate(90 ${left + cell / 2} ${top - 6}) translate(${cell / 2 + 1.5} 0)"`),
      arrow(left + (n - 0.5) * cell, top + n * cell + 4).replace("<path", `<path transform="rotate(90 ${left + (n - 0.5) * cell} ${top + n * cell + 4})"`),
    ]);
  }
  throw new Error("Droga po wzorze: brak układu");
}

// --- Po równo ------------------------------------------------------------------------------------------------------
function share(): string {
  const rows: [string, number, string[]][] = [
    ["owoce-lata-1", 4, ["zwierzatka-1", "zwierzatka-1"]],
    ["owoce-lata-3", 6, ["zwierzatka-2", "zwierzatka-2"]],
    ["owoce-lata-2", 6, ["zwierzatka-4", "zwierzatka-4", "zwierzatka-4"]],
  ];
  return sheet([
    band("Rozdaj owoce po równo. Narysuj je na talerzach.", "rakieta"),
    ...rows.flatMap(([fruit, count, animals], index) => {
      if (count % animals.length !== 0) throw new Error("Po równo: zostaje reszta");
      const top = TOP + index * ROW;
      const cols = count / 2;
      const slot = 122 / animals.length;
      return [
        index > 0 ? divider(top) : "",
        ...Array.from({ length: count }, (_, i) => centred(fruit, 41 + ((i % cols) - (cols - 1) / 2) * 20, top + 30 + Math.floor(i / cols) * 22, 17)),
        ...animals.map((animal, i) => {
          const cx = 78 + (i + 0.5) * slot;
          return standing(animal, cx, top + 32, 25) +
            `<ellipse cx="${cx}" cy="${top + 54}" rx="${slot / 2 - 2.5}" ry="18" fill="#fff" stroke="${INK}" stroke-width="0.5"/><ellipse cx="${cx}" cy="${top + 54}" rx="${slot / 2 - 6}" ry="14.5" fill="none" stroke="#999" stroke-width="0.3"/>`;
        }),
      ];
    }),
  ]);
}

// --- Sklepik -------------------------------------------------------------------------------------------------------
function shop(goods: [string, number][], piles: number[][], colors: boolean, character: string): string {
  const sums = piles.map((pile) => pile.reduce((a, b) => a + b, 0));
  for (const [id, price] of goods)
    if (sums.filter((sum) => sum === price).length !== 1) throw new Error(`Sklepik: ${id} nie ma jednej kupki`);
  if (new Set(sums).size !== sums.length) throw new Error("Sklepik: dwie kupki po tyle samo");
  console.log("sklepik:", goods.map(([id, price]) => `${id} ${price} zł → kupka ${sums.indexOf(price) + 1}`).join(", "));
  const height = BOTTOM - TOP;
  const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${INK}"/>`;
  const pad = MONEY_SHEET.pilePadding;
  return sheet([
    band("Ile to kosztuje? Połącz rzecz z właściwymi pieniędzmi.", character),
    ...goods.map(([id, price], i) => {
      const row = height / goods.length;
      const y = TOP + (i + 0.5) * row;
      return [
        centred(id, 29, y, Math.min(36, row - 10)),
        `<path d="M 52 ${y} L 58 ${y - 8} H 82 Q 84 ${y - 8} 84 ${y - 6} V ${y + 6} Q 84 ${y + 8} 82 ${y + 8} H 58 Z" fill="#fff" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>`,
        `<circle cx="57.5" cy="${y}" r="1.1" fill="#fff" stroke="${INK}" stroke-width="0.4"/>`,
        `<text x="71.5" y="${y + 3}" ${FONT} font-size="8.5" font-weight="600" text-anchor="middle" fill="${INK}">${price} zł</text>`,
        dot(91, y),
      ].join("");
    }),
    ...piles.map((values, i) => {
      const row = height / piles.length;
      const h = Math.min(46, row - 5);
      const y = TOP + (i + 0.5) * row;
      const area = { x: 128, y: y - h / 2, width: 72, height: h, innerWidth: 72 - 2 * pad, innerHeight: h - 2 * pad };
      return dot(121, y) + renderToStaticMarkup(createElement(MoneyPile, { values, area, colors, currency: "pln" }));
    }),
  ]);
}

// --- Koło czasu ----------------------------------------------------------------------------------------------------
/** Koło nazw w kolejności zegara; pola `missing` są puste, a ich nazwy stoją pod kołem w kolejności `order`. */
function timeWheel(names: string[], missing: number[], order: number[], size: number, text: string, character: string): string {
  if ([...missing].sort().join() !== [...order].sort().join()) throw new Error("Koło czasu: nazwy nie pasują do pól");
  const [cx, cy, R, r] = [105, 127, 79, 24];
  const n = names.length;
  const at = (angle: number, radius: number) => [cx + radius * Math.sin(angle), cy - radius * Math.cos(angle)];
  const step = (2 * Math.PI) / n;
  const line = `stroke="${INK}" stroke-width="0.6"`;
  const label = (x: number, y: number, value: string) =>
    `<text x="${x}" y="${y + size * 0.34}" ${FONT} font-size="${size}" text-anchor="middle" fill="${INK}">${value}</text>`;
  const [ax, ay] = at(-2.2, 13);
  const [bx, by] = at(2.2, 13);
  const width = 190 / order.length;
  return sheet([
    band(text, character),
    `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" ${line}/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" ${line}/>`,
    ...names.flatMap((name, i) => {
      const [x1, y1] = at((i - 0.5) * step, r);
      const [x2, y2] = at((i - 0.5) * step, R);
      const [x, y] = at(i * step, n > 7 ? 61 : 54);
      return [
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${line}/>`,
        missing.includes(i) ? `<circle cx="${x}" cy="${y}" r="1.8" fill="${INK}"/>` : label(x, y, name),
      ];
    }),
    `<path d="M ${ax} ${ay} A 13 13 0 1 1 ${bx} ${by}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`,
    `<path d="M ${bx + 5.5} ${by - 0.5} L ${bx} ${by} L ${bx + 0.3} ${by - 5.5}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    ...order.flatMap((i, slot) => {
      const x = INSET + (slot + 0.5) * width;
      return [
        `<circle cx="${x}" cy="245" r="1.8" fill="${INK}"/>`,
        box(x - width / 2 + 3, 251, width - 6, 18),
        label(x, 260, names[i]),
      ];
    }),
  ]);
}
const DAYS = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"];
const MONTHS = ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"];

// --- Mój tydzień ---------------------------------------------------------------------------------------------------
function myWeek(): string {
  const week = ["sport-1", "szkola-2", "letnie-rzeczy-1", "szkola-9", "ogrod-1", "plac-zabaw-2", "letnie-rzeczy-2"];
  /** Dziś (dzień tygodnia od 0), pytanie o wczoraj (-1) albo jutro (1) i trzy obrazki do wyboru. */
  const tasks: [number, -1 | 1, number[]][] = [
    [1, 1, [0, 2, 4]],
    [4, -1, [3, 5, 1]],
    [3, 1, [2, 6, 4]],
    [6, -1, [0, 4, 5]],
  ];
  for (const [today, step, options] of tasks)
    if (options.filter((day) => day === today + step).length !== 1) throw new Error("Mój tydzień: zła odpowiedź");
  console.log("tydzień:", tasks.map(([today, step]) => `${DAYS[today]} → ${DAYS[today + step]}`).join(", "));
  const line = `stroke="${INK}" stroke-width="0.5"`;
  const label = (x: number, y: number, size: number, value: string) =>
    `<text x="${x}" y="${y}" ${FONT} font-size="${size}" text-anchor="middle" fill="${INK}">${value}</text>`;
  const rail = 78;
  const pitch = 23.2;
  const first = 38 + pitch / 2;
  const row = 47.5;
  return sheet([
    band("Co było wczoraj, a co będzie jutro? Zakreśl.", "rakieta"),
    // Lokomotywa z katalogu patrzy w prawo; odbita ciągnie pociąg w lewo, więc poniedziałek jedzie pierwszy.
    `<g transform="translate(46 0) scale(-1 1)">${standing("lokomotywy-4", 23, rail + 1, 27)}</g>`,
    `<line x1="10" y1="${rail + 1}" x2="200" y2="${rail + 1}" stroke="${INK}" stroke-width="0.8"/>`,
    ...week.map((id, i) => {
      const x = first + i * pitch;
      return [
        `<line x1="${x - pitch / 2 - 1}" y1="${rail - 5}" x2="${x - pitch / 2 + 2}" y2="${rail - 5}" stroke="${INK}" stroke-width="0.9"/>`,
        `<rect x="${x - 10.4}" y="${rail - 24}" width="20.8" height="21" rx="1.5" fill="#fff" ${line}/>`,
        ...[-6, 6].map((dx) => `<circle cx="${x + dx}" cy="${rail - 1.6}" r="2.6" fill="#ddd" ${line}/>`),
        centred(id, x, rail - 13.5, 16.5),
        label(x, rail + 6, 3.6, DAYS[i]),
      ].join("");
    }),
    ...tasks.flatMap(([today, step, options], i) => {
      const y = 95 + i * row;
      const slot = (index: number) => 28 + index * 36;
      const asked = slot(1 + step);
      return [
        divider(y - 1),
        `<rect x="${slot(1) - 14}" y="${y + 4}" width="28" height="28" rx="1.5" fill="none" stroke="${INK}" stroke-width="1.4"/>`,
        centred(week[today], slot(1), y + 18, 22),
        label(slot(1), y + 39, 5.2, "dziś"),
        box(asked - 14, y + 4, 28, 28, 'stroke-dasharray="1.5 1.2"'),
        label(asked, y + 23, 14, "?"),
        label(asked, y + 39, 5.2, step === 1 ? "jutro" : "wczoraj"),
        ...options.map((day, k) => centred(week[day], 134 + k * 27, y + 18, 21)),
      ];
    }),
  ]);
}

// --- Co kiedy? -----------------------------------------------------------------------------------------------------
type Season = "wiosna" | "lato" | "jesien" | "zima";
/** Robocze drzewo pory roku na środku (cx), stojące na `y`; docelowo rysunek w stylu katalogu. */
function seasonTree(season: Season, cx: number, y: number): string {
  const edge = `stroke="#4a2c17" stroke-width="0.6" stroke-linejoin="round"`;
  const crown = { wiosna: "#b9dd8a", lato: "#3f9a45", jesien: "#ee8f2d", zima: "" }[season];
  const spots: [number, number][] = [[-10, -34], [-3, -43], [7, -40], [11, -30], [1, -31], [-5, -25]];
  const at = (dx: number, dy: number, r: number, fill: string) => `<circle cx="${cx + dx}" cy="${y + dy}" r="${r}" fill="${fill}"/>`;
  const parts = [
    `<ellipse cx="${cx}" cy="${y}" rx="20" ry="3.5" fill="${{ wiosna: "#cfe8a6", lato: "#8cc665", jesien: "#d9b36c", zima: "#e6f1f8" }[season]}"/>`,
    `<path d="M ${cx - 3.5} ${y} L ${cx - 2} ${y - 18} L ${cx - 11} ${y - 30} L ${cx - 9.5} ${y - 31} L ${cx - 1.5} ${y - 23} L ${cx - 1} ${y - 38} L ${cx + 1} ${y - 38} L ${cx + 1.5} ${y - 23} L ${cx + 10} ${y - 32} L ${cx + 11.5} ${y - 30.5} L ${cx + 2.5} ${y - 17} L ${cx + 3.5} ${y} Z" fill="#8a5a33" ${edge}/>`,
  ];
  if (season !== "zima") {
    parts.push(
      `<path d="M ${cx - 13} ${y - 20} C ${cx - 23} ${y - 23} ${cx - 21} ${y - 36} ${cx - 13} ${y - 37} C ${cx - 13} ${y - 49} ${cx + 3} ${y - 53} ${cx + 7} ${y - 45} C ${cx + 17} ${y - 47} ${cx + 20} ${y - 36} ${cx + 16} ${y - 32} C ${cx + 23} ${y - 24} ${cx + 13} ${y - 17} ${cx + 8} ${y - 20} C ${cx + 3} ${y - 15} ${cx - 8} ${y - 15} ${cx - 13} ${y - 20} Z" fill="${crown}" ${edge}/>`,
    );
  }
  if (season === "wiosna") parts.push(...spots.map(([dx, dy]) => at(dx, dy, 2, "#f59ac0") + at(dx, dy, 0.7, "#fff2a8")));
  if (season === "lato") parts.push(standing("lato-plaza-1", cx + 18, y - 40, 15));
  if (season === "jesien")
    parts.push(
      ...spots.map(([dx, dy], i) => at(dx, dy, 1.8, i % 2 === 0 ? "#d9481f" : "#f7c948")),
      ...[[-17, -9], [15, -11], [-9, -5], [10, -3], [18, -2]].map(([dx, dy], i) => at(dx, dy, 1.5, i % 2 === 0 ? "#d9481f" : "#ee8f2d")),
    );
  if (season === "zima") {
    const snow = `fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"`;
    parts.push(
      `<path d="M ${cx - 10.5} ${y - 31} L ${cx - 3} ${y - 24} M ${cx} ${y - 38.5} L ${cx} ${y - 35} M ${cx + 3} ${y - 25} L ${cx + 10.5} ${y - 32}" fill="none" stroke="#7fb2d6" stroke-width="2.5" stroke-linecap="round"/>`,
      `<path d="M ${cx - 10.5} ${y - 31} L ${cx - 3} ${y - 24} M ${cx} ${y - 38.5} L ${cx} ${y - 35} M ${cx + 3} ${y - 25} L ${cx + 10.5} ${y - 32}" ${snow}/>`,
      ...[[-17, -40], [-14, -20], [15, -18], [17, -41], [-7, -46], [8, -47], [19, -28]].map(([dx, dy]) => at(dx, dy, 1.1, "#7fb2d6")),
    );
  }
  return parts.join("");
}
/** Robocze jesienne rzeczy, których katalog nie ma. */
function autumnThing(kind: "grzyb" | "lisc", cx: number, cy: number): string {
  const edge = `stroke="#4a2c17" stroke-width="0.7" stroke-linejoin="round"`;
  if (kind === "grzyb")
    return `<path d="M ${cx - 5} ${cy} C ${cx - 5} ${cy + 6} ${cx - 8} ${cy + 15} ${cx - 5} ${cy + 16} H ${cx + 5} C ${cx + 8} ${cy + 15} ${cx + 5} ${cy + 6} ${cx + 5} ${cy} Z" fill="#f4e3c5" ${edge}/><path d="M ${cx - 16} ${cy + 2} C ${cx - 16} ${cy - 20} ${cx + 16} ${cy - 20} ${cx + 16} ${cy + 2} C ${cx + 8} ${cy + 5} ${cx - 8} ${cy + 5} ${cx - 16} ${cy + 2} Z" fill="#8d4f26" ${edge}/>`;
  const half = [[0, -17], [3, -10], [8, -13], [8, -6], [15, -6], [12, 0], [16, 4], [8, 6], [8, 10], [2, 7]];
  const points = [...half, ...half.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => `${cx + x},${cy + y}`).join(" ");
  return `<line x1="${cx}" y1="${cy - 8}" x2="${cx}" y2="${cy + 17}" stroke="#4a2c17" stroke-width="1.4" stroke-linecap="round"/><polygon points="${points}" fill="#e8742c" ${edge}/><path d="M ${cx} ${cy - 10} V ${cy + 9} M ${cx} ${cy + 4} L ${cx + 8} ${cy - 2} M ${cx} ${cy + 4} L ${cx - 8} ${cy - 2}" fill="none" stroke="#4a2c17" stroke-width="0.6"/>`;
}

function whenSeasons(): string {
  const xs = [33, 81, 129, 177];
  const seasons: Season[] = ["wiosna", "lato", "jesien", "zima"];
  const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${INK}"/>`;
  const thing = (id: string, x: number, y: number) =>
    id === "grzyb" || id === "lisc" ? autumnThing(id, x, y) : centred(id, x, y, 36);
  return sheet([
    band("Co pasuje do której pory roku? Połącz.", "kot"),
    ...["balwanki-1", "wiosenne-kwiaty-4", "lato-plaza-3", "grzyb"].map((id, i) => thing(id, xs[i], 68) + dot(xs[i], 94)),
    ...seasons.map((season, i) => dot(xs[i], 129) + seasonTree(season, xs[i], 186) + dot(xs[i], 196)),
    ...["lato-plaza-6", "lisc", "sport-8", "bociany-1"].map((id, i) => dot(xs[i], 236) + thing(id, xs[i], 262)),
  ]);
}

function whenDay(): string {
  type Scene = { sky: [string, string]; ground: string; art: (x: number, y: number) => string; dots: number };
  const sun = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="0.4"/>`;
  const star = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="0.9" fill="#fff6c2"/>`;
  const scenes: Record<string, Scene> = {
    ranek: { sky: ["#bfe3f7", "#ffe3a6"], ground: "#a9d47f", dots: 1, art: (x, y) => sun(x + 14, y + 53, 9, "#ffd23f") },
    poludnie: { sky: ["#6fc3f2", "#cdeafb"], ground: "#8cc665", dots: 2, art: (x, y) => standing("lato-plaza-1", x + 44, y + 25, 22) },
    wieczor: { sky: ["#6a5a9c", "#f58a4b"], ground: "#7c9a5c", dots: 3, art: (x, y) => sun(x + 76, y + 55, 9, "#f2542d") + star(x + 20, y + 10) },
    noc: {
      sky: ["#14204a", "#2b3d78"], ground: "#3c5a4a", dots: 4,
      art: (x, y) =>
        `<path d="M ${x + 70} ${y + 8} A 9 9 0 1 0 ${x + 78} ${y + 21} A 8 8 0 0 1 ${x + 70} ${y + 8} Z" fill="#fff0a8" stroke="${INK}" stroke-width="0.3"/>` +
        [[10, 9], [24, 17], [40, 8], [54, 14], [14, 30], [82, 34]].map(([dx, dy]) => star(x + dx, y + dy)).join(""),
    },
  };
  const w = 90;
  const h = 76;
  return sheet([
    band("Co po kolei dzieje się w ciągu dnia? Narysuj 1, 2, 3 i 4 kropki.", "smok"),
    ...["noc", "ranek", "wieczor", "poludnie"].flatMap((name, i) => {
      const { sky, ground, art, dots } = scenes[name];
      const x = INSET + (i % 2) * 100;
      const y = TOP + 3 + Math.floor(i / 2) * 122;
      return [
        `<defs><linearGradient id="niebo-${name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`,
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#niebo-${name})"/>`,
        art(x, y),
        `<rect x="${x}" y="${y + 58}" width="${w}" height="${h - 58}" fill="${ground}"/>`,
        standing("domek-komin", x + 45, y + 67, 34),
        box(x, y, w, h),
        box(x + w / 2 - 25, y + h + 5, 50, 24),
        // Ranek ma kropkę od razu: bez początku kolejność w kółko miałaby cztery dobre odpowiedzi.
        dots === 1 ? `<circle cx="${x + w / 2}" cy="${y + h + 17}" r="3" fill="${INK}"/>` : "",
      ];
    }),
  ]);
}

// --- Co było, co będzie? -------------------------------------------------------------------------------------------
/** Historyjki: trzy etapy tej samej rzeczy w polu 100×100. Rysunki spoza katalogu są robocze. */
const EDGE = 'stroke="#3b2414" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const pot = (plant: string) =>
  `${plant}<path d="M 30 62 H 70 L 65 94 H 35 Z" fill="#e0813f" ${EDGE}/><rect x="26" y="54" width="48" height="10" rx="2" fill="#f09a55" ${EDGE}/><path d="M 31 54 Q 50 47 69 54 Z" fill="#6b4226" ${EDGE}/>`;
const apple = (bite: string) =>
  `<path d="M 50 26 Q 49 16 54 8" fill="none" stroke="#6b4226" stroke-width="4" stroke-linecap="round"/><path d="M 54 17 Q 62 5 76 10 Q 70 22 54 17 Z" fill="#5fae3f" ${EDGE}/><path d="M 50 28 C 38 18 12 24 12 52 C 12 78 32 94 42 92 Q 50 89 58 92 C 68 94 88 78 88 52 ${bite} Z" fill="#d9372c" ${EDGE}/>`;
const blocks = (n: number) =>
  ["#4a90d9", "#f2b632", "#d9483b"].slice(0, n).map((fill, i) => `<rect x="36" y="${66 - i * 29}" width="28" height="28" rx="2.5" fill="${fill}" ${EDGE}/>`).join("");
const puddle = (rx: number) => `<ellipse cx="50" cy="88" rx="${rx}" ry="8" fill="#bfe0f5" stroke="#5b93b8" stroke-width="1.6"/>`;
const STORIES: Record<string, [string, string, string]> = {
  roslina: [
    pot("") + `<ellipse cx="50" cy="47" rx="5" ry="3.6" transform="rotate(-20 50 47)" fill="#e8c98e" ${EDGE}/>`,
    pot(`<path d="M 50 54 V 36" fill="none" stroke="#4f9a35" stroke-width="4" stroke-linecap="round"/><path d="M 50 38 Q 36 38 33 26 Q 47 25 50 38 Q 53 25 67 26 Q 64 38 50 38 Z" fill="#7cc653" ${EDGE}/>`),
    pot(standing("wiosenne-kwiaty-1", 50, 58, 54)),
  ],
  kurczak: [
    `<path d="M 50 14 C 68 14 80 44 80 62 C 80 80 67 91 50 91 C 33 91 20 80 20 62 C 20 44 32 14 50 14 Z" fill="#fbf3e2" ${EDGE}/>`,
    centred("wiosna-polska-3", 50, 52, 88),
    `<image href="/characters/kurczaczek.webp" x="5" y="5" width="90" height="90"/>`,
  ],
  wieza: [blocks(1), blocks(2), blocks(3)],
  balwan: [
    centred("balwanki-1", 50, 50, 92),
    `${puddle(40)}<g transform="translate(0 37) scale(1 0.58)">${standing("balwanki-1", 50, 90, 78)}</g>`,
    `${puddle(46)}${standing("czapki-6", 40, 87, 34)}<path d="M 64 84 L 86 88 L 65 91 Z" fill="#f08a2c" ${EDGE}/>`,
  ],
  jablko: [
    apple("C 88 24 62 18 50 28"),
    apple("Q 74 58 68 46 Q 58 42 66 28 C 60 23 54 25 50 28"),
    `<path d="M 50 22 Q 49 14 54 6" fill="none" stroke="#6b4226" stroke-width="4" stroke-linecap="round"/><path d="M 30 24 Q 50 34 70 24 Q 52 52 68 88 Q 50 80 32 88 Q 48 52 30 24 Z" fill="#fdf0c8" ${EDGE}/><path d="M 30 24 Q 50 12 70 24 Q 50 34 30 24 Z M 32 88 Q 50 80 68 88 Q 50 98 32 88 Z" fill="#d9372c" ${EDGE}/><ellipse cx="50" cy="52" rx="2.4" ry="4.5" fill="#6b4226"/>`,
  ],
};
type StoryRow = { story: string; asked: 0 | 2; options: number[] };

function beforeAfter(rows: StoryRow[], text: string, character: string): string {
  const stage = (story: string, i: number, cx: number, cy: number, size: number) =>
    `<g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${size / 100})">${STORIES[story][i]}</g>`;
  const label = (x: number, y: number, size: number, value: string) =>
    `<text x="${x}" y="${y}" ${FONT} font-size="${size}" text-anchor="middle" fill="${INK}">${value}</text>`;
  return sheet([
    band(text, character),
    ...rows.flatMap(({ story, asked, options }, r) => {
      if (options.filter((i) => i === asked).length !== 1) throw new Error(`Co było, co będzie: ${story}`);
      const top = TOP + r * ROW;
      const cy = top + 36;
      const s = 35;
      const width = 66 / options.length;
      return [
        r > 0 ? divider(top) : "",
        ...["wczoraj", "dziś", "jutro"].flatMap((name, i) => {
          const cx = INSET + s / 2 + i * (s + 3);
          return [
            i === asked ? box(cx - s / 2, cy - s / 2, s, s, 'stroke-dasharray="1.8 1.4"') + label(cx, cy + 6, 17, "?") : stage(story, i, cx, cy, s - 4),
            i === asked ? "" : `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="1.5" fill="none" stroke="${INK}" stroke-width="${i === 1 ? 1.4 : 0.5}"/>`,
            label(cx, cy + s / 2 + 8, 5.6, name),
          ];
        }),
        ...options.map((i, k) => stage(story, i, 134 + (k + 0.5) * width, cy, Math.min(31, width - 1.5))),
      ];
    }),
  ]);
}

const only = new Set(process.argv.slice(2));
const sheets = [
  {
    file: "co-bylo-latwy",
    svg: beforeAfter(
      [
        { story: "roslina", asked: 2, options: [2, 0] },
        { story: "kurczak", asked: 2, options: [0, 2] },
        { story: "wieza", asked: 2, options: [0, 2] },
      ],
      "Co będzie jutro? Zakreśl.",
      "kot",
    ),
  },
  {
    file: "co-bylo-sredni",
    svg: beforeAfter(
      [
        { story: "balwan", asked: 2, options: [0, 2, 1] },
        { story: "jablko", asked: 0, options: [2, 1, 0] },
        { story: "roslina", asked: 0, options: [0, 2, 1] },
      ],
      "Co było wczoraj, a co będzie jutro? Zakreśl.",
      "robot",
    ),
  },
  { file: "moj-tydzien", svg: myWeek() },
  { file: "co-kiedy-pory-roku", svg: whenSeasons() },
  { file: "co-kiedy-pory-dnia", svg: whenDay() },
  { file: "kolo-dni", svg: timeWheel(DAYS, [1, 3, 6], [6, 1, 3], 6.6, "Których dni brakuje w kole? Połącz je z pustymi polami.", "kot") },
  { file: "kolo-miesiecy", svg: timeWheel(MONTHS, [1, 4, 8, 11], [8, 1, 11, 4], 5.2, "Których miesięcy brakuje w kole? Połącz je z pustymi polami.", "smok") },
  {
    file: "sklepik-latwy",
    svg: shop(
      [["owoce-lata-1", 3], ["kubek", 8], ["autka-1", 10], ["kapelusze-3", 6]],
      [[5, 1], [2, 1], [5, 2, 2, 1], [5, 2, 1]],
      true,
      "kot",
    ),
  },
  {
    file: "sklepik-trudny",
    svg: shop(
      [["konewki-1", 16], ["lodki-1", 27], ["czajniki-1", 34], ["kapelusze-6", 18], ["korony-3", 45]],
      [[20, 10, 2, 2], [10, 5, 1], [20, 20, 5], [10, 5, 2], [20, 5, 2], [10, 5, 2, 1]],
      true,
      "robot",
    ),
  },
  { file: "splatane-obrysy", svg: tangledOutlines() },
  { file: "co-zniknelo", svg: vanished() },
  { file: "droga-po-wzorze", svg: patternPath() },
  { file: "po-rowno", svg: share() },
  { file: "zapamietaj", svg: memory() },
  { file: "wyszukiwanka", svg: pictureSearch() },
  { file: "dwa-takie-same", svg: twins() },
  { file: "tabelka", svg: matrix() },
  { file: "waga-latwa", svg: scaleEasy() },
  { file: "waga-trudna", svg: scaleHard() },
  { file: "splatane-sznurki", svg: strings() },
  { file: "budowle-z-klockow", svg: buildings() },
  { file: "brakujacy-kawalek", svg: missingPiece() },
].filter(({ file }) => only.size === 0 || only.has(file));

// Bez przeglądarki (jej start trwał dłużej niż reszta skryptu): kolory i obrazki wstawione w SVG, zapis przez sharp.
const css = readFileSync(resolve(ROOT, "src/styles/global.css"), "utf8");
const colors = new Map([...css.matchAll(/--(picture-[a-z]+):\s*(#[0-9a-f]+);/gi)].map(([, name, hex]) => [name, hex]));
colors.set("foreground", INK);
colors.set("card", "#fff");
const files = new Map<string, string>();
function inline(svg: string): string {
  return svg
    .replace(/var\(--([a-z-]+)\)/g, (_, name: string) => {
      const hex = colors.get(name);
      if (hex === undefined) throw new Error(`Brak koloru ${name}`);
      return hex;
    })
    .replace(/href="(\/[^"]+)"/g, (_, path: string) => {
      return `href="data:image/png;base64,${files.get(path)}"`;
    })
    .replaceAll("ui-sans-serif, system-ui, sans-serif", "Segoe UI, Arial, sans-serif");
}
// Postacie to WebP, którego librsvg nie czyta w SVG, więc każdy obrazek wchodzi jako PNG.
const paths = new Set(sheets.flatMap(({ svg }) => [...svg.matchAll(/href="(\/[^"]+)"/g)].map(([, path]) => path)));
await Promise.all(
  [...paths].map(async (path) => {
    if (path.startsWith("/outline/")) {
      files.set(path, (await outlinePng(path.slice("/outline/".length))).toString("base64"));
      return;
    }
    files.set(path, (await sharp(resolve(ROOT, `public${path}`)).png().toBuffer()).toString("base64"));
  }),
);
await Promise.all(
  sheets.map(({ file, svg }) =>
    sharp(Buffer.from(inline(svg)), { density: 440, unlimited: true })
      .resize(1240)
      .flatten({ background: "#fff" })
      .png()
      .toFile(resolve(OUT, `${file}.png`)),
  ),
);
console.log("zapisane po", Math.round(performance.now()), "ms");
process.exit(0);
