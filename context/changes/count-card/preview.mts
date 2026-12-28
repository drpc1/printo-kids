// Makieta historyczna: rysuje kartę „Policz” z prostymi ikonami, sprzed zmiany count-shadow-pictures. Uruchomi się
// na kodzie z commitu d21f53ee; nie jest sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Podgląd karty „Policz” (S-79, faza 1) z prawdziwego generatora i układu, do akceptacji przed budową strony.
// Pisze do tego folderu preview-*.png i jeden preview.pdf (A4, 1:1). Strona i arkusz produktu powstają w fazie 2.
// Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/count-card/preview.mts
// Drukuj w skali 100% („Rzeczywisty rozmiar”).
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { t } from "../../../src/i18n/t.ts";
import { countCardProblems, type CountCard } from "../../../src/lib/count/card.ts";
import { generateCountCard } from "../../../src/lib/count/generate.ts";
import { layoutCountSheet, type CountPicture, type CountRect } from "../../../src/lib/count/layout.ts";
import {
  countAnswerModeById,
  countLevelById,
  type CountAnswerMode,
  type CountLevelId,
} from "../../../src/lib/count/levels.ts";
import { COUNT_SHEET } from "../../../src/lib/count/sheet.ts";
import { seeded } from "../../../src/lib/count/test-random.ts";
import { iconBounds } from "../../../src/lib/odd-one-out/icon-bounds.ts";
import { iconById, type IconFigure } from "../../../src/lib/odd-one-out/icons.ts";
import { characterContentLeft, characterContentRight, characterSheetSrc } from "../../../src/lib/sheet/character.ts";
import { layoutSpeechBand, SPEECH_BAND } from "../../../src/lib/sheet/speech.ts";

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(OUT, "../../..");
const FONT = 'font-family="ui-sans-serif, system-ui, sans-serif"';
const INK = "#111";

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

function pictureSvg(picture: CountPicture): string {
  const icon = iconById(picture.iconId);
  if (icon === undefined) throw new Error(`Nie ma ikony ${picture.iconId}`);
  const b = iconBounds(icon);
  const k = picture.width / (b.x1 - b.x0);
  const figures = icon.figures.map(figureSvg).join("");
  return `<g transform="translate(${(picture.x - b.x0 * k).toFixed(2)} ${(picture.y - b.y0 * k).toFixed(2)}) scale(${k.toFixed(4)})">${figures}</g>`;
}

const frame = (r: CountRect, radius: number) =>
  `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="${radius}" fill="none" stroke="${INK}" stroke-width="${COUNT_SHEET.boxStroke}"/>`;

function band(text: string, characterId: string): string {
  const {
    character: c,
    bubble: b,
    tail,
    text: tx,
  } = layoutSpeechBand({
    pageWidth: COUNT_SHEET.pageWidth,
    inset: COUNT_SHEET.inset,
    top: COUNT_SHEET.inset,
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

function sheetSvg(card: CountCard, mode: CountAnswerMode, characterId: string): string {
  const level = countLevelById(card.levelId);
  const problems = countCardProblems(card, level);
  if (problems.length > 0) throw new Error(`Karta łamie reguły: ${problems.join(", ")}`);
  const layout = layoutCountSheet(card, mode);
  const key = level.mixed ? COUNT_SHEET.mixedInstructionKey : countAnswerModeById(mode).instructionKey;
  const { stroke, dash } = COUNT_SHEET.rowDivider;
  const right = COUNT_SHEET.pageWidth - COUNT_SHEET.inset;
  const parts = [
    band(t("pl", key), characterId),
    ...layout.dividers.map(
      (y) =>
        `<line x1="${COUNT_SHEET.inset}" y1="${y}" x2="${right}" y2="${y}" stroke="#ccc" stroke-width="${stroke}" stroke-dasharray="${dash} ${dash}"/>`,
    ),
    ...(layout.pile ? [frame(layout.pile, layout.pile.radius)] : []),
    ...[...layout.pictures, ...layout.keys].map(pictureSvg),
    ...layout.answers.map((answer) => frame(answer, answer.radius)),
    ...layout.numbers.map(
      (n) =>
        `<text x="${n.x}" y="${n.y}" ${FONT} font-size="${COUNT_SHEET.choiceBox.fontSize}" text-anchor="middle" fill="${INK}">${n.value}</text>`,
    ),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.page.width} ${layout.page.height}">${parts.join("")}</svg>`;
}

function draw(levelId: CountLevelId, seed: number): CountCard {
  const card = generateCountCard(seeded(seed), countLevelById(levelId));
  if (card === null) throw new Error("Generator nie dał karty");
  return card;
}

/** Pierwsze ziarno, przy którym Poziom 4 ma największe liczby (20, 19, 18). */
function fullest(): CountCard {
  for (let seed = 1; ; seed += 1) {
    const card = draw("poziom4", seed);
    if (card.groups.reduce((sum, group) => sum + group.count, 0) === 57) return card;
  }
}

const SHEETS: readonly (readonly [string, CountCard, CountAnswerMode, string])[] = [
  ["poziom-1-kropki", draw("poziom1", 5), "kropki", "kot"],
  ["poziom-1-zakresl", draw("poziom1", 8), "zakresl", "pies"],
  ["poziom-1-wpisz", draw("poziom1", 13), "wpisz", "jednorozec"],
  ["poziom-2-kropki", draw("poziom2", 21), "kropki", "dinozaur"],
  ["poziom-2-zakresl", draw("poziom2", 34), "zakresl", "smok"],
  ["poziom-2-wpisz", draw("poziom2", 55), "wpisz", "wrozka"],
  ["poziom-3", draw("poziom3", 3), "wpisz", "robot"],
  ["poziom-4", draw("poziom4", 4), "wpisz", "rakieta"],
  ["poziom-4-najwiecej", fullest(), "wpisz", "rakieta"],
];

const svgs = SHEETS.map(([, card, mode, character]) => sheetSvg(card, mode, character));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
await page.setContent(
  `<!doctype html><meta charset="utf-8"><style>@page{size:A4;margin:0}body{margin:0}svg{display:block;width:210mm;height:297mm;break-after:page}svg:last-child{break-after:auto}</style>${svgs.join("")}`,
);
await page.pdf({ path: resolve(OUT, "preview.pdf"), preferCSSPageSize: true, printBackground: true });
for (const [index, [file]] of SHEETS.entries()) {
  await page
    .locator("svg")
    .nth(index)
    .screenshot({ path: resolve(OUT, `preview-${file}.png`) });
}
await browser.close();
console.log(`Zapisano preview.pdf i ${SHEETS.length} PNG`);
