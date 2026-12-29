// Makieta historyczna sprzed zmiany redraw-flat-pictures; uruchomi się na kodzie z commitu 2b9649d0, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Próbne kartki „Policz” z rysunkami karty „Cienie” zamiast prostych ikon. Nie jest kodem produktu.
// Pisze do tego folderu:
//   probne-kartki.pdf i probne-*.png: cztery poziomy, każdy w kolorze i bez koloru (ta sama karta),
//   rysunki-14mm.pdf i rysunki-14mm-*.png: wszystkie rysunki w najmniejszym rozmiarze karty, z nazwami, do wyboru.
// Liczby, rozrzucanie, pola i wymiary bierze z produktu (src/lib/count), rysunki z src/components/ShadowPicture.tsx.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/count-shadow-pictures/mockup.mts
// Drukuj w skali 100% („Rzeczywisty rozmiar”).
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { createServer } from "vite";
import { t } from "../../../src/i18n/t.ts";
import {
  countAnswerModeById,
  countLevelById,
  type CountAnswerMode,
  type CountLevel,
  type CountLevelId,
  type CountSize,
} from "../../../src/lib/count/levels.ts";
import { keepsGap, placeSpots } from "../../../src/lib/count/placement.ts";
import { COUNT_SHEET } from "../../../src/lib/count/sheet.ts";
import { seeded } from "../../../src/lib/count/test-random.ts";
import { PICTURE_CATEGORIES, picturesOfCategory } from "../../../src/lib/shadows/categories.ts";
import { pick, shuffle } from "../../../src/lib/sequence/random.ts";
import { PICTURE_BOX } from "../../../src/lib/shadows/picture-format.ts";
import { shadowPictureById } from "../../../src/lib/shadows/families.ts";
import { characterContentLeft, characterContentRight, characterSheetSrc } from "../../../src/lib/sheet/character.ts";
import { layoutSpeechBand, SPEECH_BAND } from "../../../src/lib/sheet/speech.ts";
import { drawingBounds } from "../../../src/lib/shadows/bounds.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(OUT, "../../..");
const FONT = 'font-family="ui-sans-serif, system-ui, sans-serif"';
const INK = "#111";
const S = COUNT_SHEET;
const RIGHT = S.pageWidth - S.inset;
const TOP = S.inset + S.bandHeight + S.bandGap;

const vite = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
  resolve: { alias: { "@": resolve(ROOT, "src") } },
});
const { PictureInField } = await vite.ssrLoadModule("/src/components/ShadowPicture.tsx");

function boundsOf(id: string) {
  const bounds = drawingBounds(id);
  if (bounds === null) throw new Error(`Rysunek ${id} nie ma obrysu`);
  return bounds;
}

function sizeOf(id: string, side: number): CountSize {
  const b = boundsOf(id);
  const k = side / Math.max(b.x1 - b.x0, b.y1 - b.y0);
  return { width: (b.x1 - b.x0) * k, height: (b.y1 - b.y0) * k };
}

/** Rysunek, którego obrys ma lewy górny róg w (x, y), a dłuższy bok `side` mm. */
function drawingSvg(id: string, x: number, y: number, side: number, colors: boolean): string {
  const picture = shadowPictureById(id);
  const b = boundsOf(id);
  const k = side / Math.max(b.x1 - b.x0, b.y1 - b.y0);
  const field = { x: x - b.x0 * k, y: y - b.y0 * k, size: PICTURE_BOX * k };
  return renderToStaticMarkup(createElement(PictureInField, { picture, field, shadow: !colors }));
}

const frame = (x: number, y: number, w: number, h: number, r: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${INK}" stroke-width="${S.boxStroke}"/>`;

function band(text: string, characterId: string): string {
  const {
    character: c,
    bubble: b,
    tail,
    text: tx,
  } = layoutSpeechBand({
    pageWidth: S.pageWidth,
    inset: S.inset,
    top: S.inset,
    text,
    contentLeft: characterContentLeft(characterId),
    contentRight: characterContentRight(characterId),
  });
  const s = SPEECH_BAND.bubbleStroke;
  return [
    `<image href="${characterSheetSrc(characterId)}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}"/>`,
    `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="${b.radius}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<path d="M ${tail.baseX} ${tail.baseTopY} L ${tail.tipX} ${tail.tipY} L ${tail.baseX} ${tail.baseBottomY}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<line x1="${tail.baseX + s}" y1="${tail.baseTopY + s}" x2="${tail.baseX + s}" y2="${tail.baseBottomY - s}" stroke="#fff" stroke-width="${s * 2.5}"/>`,
    ...tx.lines.map(
      (l) =>
        `<text x="${tx.x}" y="${l.y + l.size * SPEECH_BAND.baselineShift}" ${FONT} font-size="${l.size}" text-anchor="middle" fill="${INK}">${l.text}</text>`,
    ),
  ].join("");
}

interface Group {
  id: string;
  count: number;
  spots: readonly { x: number; y: number }[];
}

/** Jak generator karty, tylko rodzaje są rysunkami z różnych kategorii katalogu „Cieni” (na każdym poziomie). */
function draw(level: CountLevel, seed: number): Group[] {
  const random = seeded(seed);
  const range = Array.from({ length: level.max - level.min + 1 }, (_, index) => level.min + index);
  const counts = shuffle(random, range).slice(0, level.kinds);
  const ids = shuffle(random, [...PICTURE_CATEGORIES])
    .slice(0, level.kinds)
    .map(({ id }) => {
      const pool = picturesOfCategory(id);
      return pool[pick(random, pool.length)].id;
    });
  const sizes = ids.map((id, index) => Array<CountSize>(counts[index]).fill(sizeOf(id, level.pictureMm)));
  const fields = level.mixed ? [sizes.flat()] : sizes;
  const placed = fields.map((field) => {
    const spots = placeSpots(random, field, level.field, level.gapMm);
    const boxes = spots.map((spot, index) => ({ ...spot, ...field[index] }));
    if (boxes.some((a, i) => boxes.slice(i + 1).some((b) => !keepsGap(a, b, level.gapMm)))) {
      throw new Error("Obrazki za blisko");
    }
    return spots;
  });
  const spots = placed.flat();
  let taken = 0;
  return ids.map((id, index) => {
    taken += counts[index];
    return { id, count: counts[index], spots: spots.slice(taken - counts[index], taken) };
  });
}

function sheetSvg(level: CountLevel, groups: Group[], mode: CountAnswerMode, character: string, colors: boolean) {
  const key = level.mixed ? S.mixedInstructionKey : countAnswerModeById(mode).instructionKey;
  const parts = [band(t("pl", key), character)];
  const put = (group: Group, left: number, top: number) =>
    group.spots.map((spot) => drawingSvg(group.id, left + spot.x, top + spot.y, level.pictureMm, colors));
  if (level.mixed) {
    const stripTop = S.pageHeight - S.inset - S.answers.height;
    const width = RIGHT - S.inset;
    parts.push(frame(S.inset, TOP, width, stripTop - S.pile.gapBelow - TOP, S.pile.radius));
    groups.forEach((group, index) => {
      const centre = S.inset + (width / groups.length) * (index + 0.5);
      const size = sizeOf(group.id, S.answers.pictureMm);
      const { box } = S.answers;
      parts.push(
        ...put(group, S.inset + S.pile.pad, TOP + S.pile.pad),
        drawingSvg(group.id, centre - size.width / 2, stripTop + S.answers.iconBottom - size.height, S.answers.pictureMm, colors),
        frame(centre - box.width / 2, stripTop + S.answers.boxTop, box.width, box.height, S.boxRadius),
      );
    });
  } else {
    const rowHeight = (S.pageHeight - S.inset - TOP) / level.kinds;
    groups.forEach((group, index) => {
      const rowTop = TOP + index * rowHeight;
      const middle = rowTop + rowHeight / 2;
      const { stroke, dash } = S.rowDivider;
      if (index > 0) {
        parts.push(
          `<line x1="${S.inset}" y1="${rowTop}" x2="${RIGHT}" y2="${rowTop}" stroke="#ccc" stroke-width="${stroke}" stroke-dasharray="${dash} ${dash}"/>`,
        );
      }
      const box = mode === "kropki" ? level.dots : mode === "zakresl" ? S.choiceBox : S.writeBox;
      if (box === null) throw new Error("Brak pola na kropki");
      parts.push(
        ...put(group, S.inset + S.rowFieldPad.x, rowTop + S.rowFieldPad.y),
        frame(RIGHT - box.width, middle - box.height / 2, box.width, box.height, S.boxRadius),
      );
      if (mode === "zakresl") {
        const first = Math.min(Math.max(1, group.count - (index % 3)), level.max - 2);
        [0, 1, 2].forEach((place) => {
          const x = RIGHT - box.width / 2 + (place - 1) * S.choiceBox.spacing;
          const y = middle + S.choiceBox.fontSize * S.baselineShift;
          parts.push(
            `<text x="${x}" y="${y}" ${FONT} font-size="${S.choiceBox.fontSize}" text-anchor="middle" fill="${INK}">${first + place}</text>`,
          );
        });
      }
    });
  }
  return pageSvg(parts);
}

const pageSvg = (parts: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S.pageWidth} ${S.pageHeight}">${parts.join("")}</svg>`;

/** Wszystkie rysunki kategorii w rozmiarze Poziomów 2 i 4, w kolorze i jako cień, z nazwą do wypisania. */
function catalogPages(side: number): string[] {
  const columns = 5;
  const cell = { w: 38, h: side + 6.5 };
  const pages: string[] = [];
  let parts: string[] = [];
  let y = S.inset;
  const flush = () => {
    if (parts.length > 0) pages.push(pageSvg(parts));
    parts = [];
    y = S.inset;
  };
  for (const category of PICTURE_CATEGORIES) {
    if (y + 7 + cell.h > S.pageHeight - S.inset) flush();
    parts.push(`<text x="${S.inset}" y="${y + 4.5}" ${FONT} font-size="4.5" font-weight="700" fill="${INK}">${category.name}</text>`);
    y += 7;
    const pool = picturesOfCategory(category.id);
    for (let start = 0; start < pool.length; start += columns) {
      if (y + cell.h > S.pageHeight - S.inset) flush();
      pool.slice(start, start + columns).forEach((picture, column) => {
        const x = S.inset + column * cell.w;
        const size = sizeOf(picture.id, side);
        const at = (left: number) => [left + (side - size.width) / 2, y + (side - size.height) / 2] as const;
        parts.push(
          drawingSvg(picture.id, ...at(x), side, true),
          drawingSvg(picture.id, ...at(x + side + 2), side, false),
          `<text x="${x}" y="${y + side + 3.2}" ${FONT} font-size="2.8" fill="${INK}">${picture.id}</text>`,
        );
      });
      y += cell.h;
    }
    y += 2;
  }
  flush();
  return pages;
}

const SHEETS: readonly (readonly [string, CountLevelId, number, CountAnswerMode, string])[] = [
  ["poziom-1", "poziom1", 5, "kropki", "kot"],
  ["poziom-2", "poziom2", 34, "zakresl", "smok"],
  ["poziom-3", "poziom3", 3, "wpisz", "robot"],
  ["poziom-4", "poziom4", 4, "wpisz", "rakieta"],
];

const cards = SHEETS.flatMap(([file, levelId, seed, mode, character]) => {
  const level = countLevelById(levelId);
  const groups = draw(level, seed);
  console.log(`${file}: ${groups.map((group) => `${group.id} × ${group.count}`).join(", ")}`);
  return [true, false].map((colors) => ({
    file: `probne-${file}-${colors ? "kolor" : "czarne"}`,
    svg: sheetSvg(level, groups, mode, character, colors),
  }));
});
const catalog = catalogPages(14).map((svg, index) => ({ file: `rysunki-14mm-${index + 1}`, svg }));

/** Kolory rysunków wektorowych: te same tokeny co na stronie. */
const css = readFileSync(resolve(ROOT, "src/styles/global.css"), "utf8");
const tokens = [...css.matchAll(/--picture-[a-z]+:\s*#[0-9a-f]+;/gi)].map(([token]) => token).join("");

const browser = await chromium.launch();
async function save(pdf: string, sheets: { file: string; svg: string }[], pixels: number) {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
  // Obrazki z public/, zmniejszone do rozdzielczości druku, żeby PDF nie ważył kilkudziesięciu MB.
  await page.route("http://mockup.test/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html>" });
    const image = sharp(resolve(ROOT, `public${pathname}`));
    const body = await (pathname.startsWith("/shadows/") ? image.resize(pixels, pixels) : image).png().toBuffer();
    return route.fulfill({ contentType: "image/png", body });
  });
  await page.goto("http://mockup.test/");
  await page.setContent(
    `<!doctype html><meta charset="utf-8"><style>:root{--foreground:${INK};${tokens}}@page{size:A4;margin:0}body{margin:0}svg{display:block;width:210mm;height:297mm;break-after:page}svg:last-child{break-after:auto}</style>${sheets.map(({ svg }) => svg).join("")}`,
    { waitUntil: "networkidle" },
  );
  await page.pdf({ path: resolve(OUT, pdf), preferCSSPageSize: true, printBackground: true });
  for (const [index, { file }] of sheets.entries()) {
    await page
      .locator("body > svg")
      .nth(index)
      .screenshot({ path: resolve(OUT, `${file}.png`) });
  }
  await page.close();
  console.log(`${pdf}: ${sheets.length} stron`);
}
await save("probne-kartki.pdf", cards, 400);
await save("rysunki-14mm.pdf", catalog, 220);
await browser.close();
await vite.close();
