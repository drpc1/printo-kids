// Makieta kształtów „Który nie pasuje” do akceptacji: preview-ksztalty.png (każdy z 9 kształtów sam, duży i mały),
// preview-grupy.png (grupy 2-6 jak kropki na kostce), preview-rzedy.png (wiersze jak na karcie). Kolor i czarny druk.
// Skala: 1 mm karty = 5 px. Z korzenia repo: node --experimental-strip-types context/changes/gh555-ksztalty-ktory-nie-pasuje/render-preview.mts
import nodePath from "node:path";
import sharp from "sharp";
import { groupLayout, layoutOddOneOutSheet, shapeDrawSize } from "../../../src/lib/odd-one-out/layout.ts";
import { ODD_ONE_OUT_LEVELS } from "../../../src/lib/odd-one-out/levels.ts";
import { ODD_ONE_OUT_SHEET as S } from "../../../src/lib/odd-one-out/sheet.ts";
import { t } from "../../../src/i18n/t.ts";
import { SUDOKU_SHAPES, SUDOKU_SHAPE_KEYS, sudokuShapePath, type SudokuShapeId } from "../../../src/lib/sudoku/shapes.ts";

const dir = import.meta.dirname;
const K = 5;
const CRAYON: Record<string, string> = { red: "#c8362c", blue: "#2d62c4", green: "#2f9a52", orange: "#e4852a", purple: "#6a3fa8", yellow: "#e8c52a", brown: "#6e4a30" };
const CRAYONS = Object.keys(CRAYON);
const hard = ODD_ONE_OUT_LEVELS[2];
const slotOf = (level: (typeof ODD_ONE_OUT_LEVELS)[number]) =>
  layoutOddOneOutSheet({ pageWidth: S.pageWidth, pageHeight: S.pageHeight, inset: S.inset, rowCount: level.rowCount, itemCount: level.itemCount, bandHeight: S.bandHeight, bandGap: S.bandGap, rowGap: S.rowGap, slotPadding: S.slotPadding }).slot;

function picture(shape: SudokuShapeId, count: number, slot: number, scale: number, cx: number, cy: number, crayon: string | null): string {
  const g = groupLayout(count, slot, scale);
  const sw = crayon ? S.filledStroke : Math.max(S.shapeStrokeMin, g.unit * S.shapeStrokeRatio);
  return g.points
    .map((p) => `<path d="${sudokuShapePath(shape, (cx + p.x) * K, (cy + p.y) * K, shapeDrawSize(shape, g.unit) * K)}" fill="${crayon ? CRAYON[crayon] : "#fff"}" stroke="#111" stroke-width="${sw * K}" stroke-linejoin="round"/>`)
    .join("");
}
const text = (x: number, y: number, s: string, size = 13) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${size}" fill="#333">${s}</text>`;
async function save(name: string, w: number, h: number, body: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(nodePath.join(dir, name));
}

// 1. każdy kształt sam: duży / mały, kolor i czarny (poziom trudny: slot ok. 30 mm, mały 0.6)
{
  const slot = slotOf(hard);
  const cell = slot + 4;
  let body = text(10, 20, `Pojedynczy kształt, poziom trudny (slot ${slot.toFixed(1)} mm): duży, mały; kolor i czarny. Bez podkreślenia = dziś; ★ = nowy`);
  SUDOKU_SHAPES.forEach((shape, i) => {
    const isNew = i >= 5;
    const x0 = 10 + i * cell * 2 * K * 0.5 + 0;
    const cx = 10 / K + (i * (cell * 1.0)) + cell / 2;
    body += text(cx * K - 20, 40, `${isNew ? "★ " : ""}${t("pl", SUDOKU_SHAPE_KEYS[shape])}`);
    body += picture(shape, 1, slot, 1, cx, 40 / K + cell / 2 + 4, CRAYONS[i % 7]);
    body += picture(shape, 1, slot, hard.smallRatio, cx, 40 / K + cell * 1.5 + 6, CRAYONS[(i + 3) % 7]);
    body += picture(shape, 1, slot, 1, cx, 40 / K + cell * 2.5 + 8, null);
    body += picture(shape, 1, slot, hard.smallRatio, cx, 40 / K + cell * 3.5 + 10, null);
    void x0;
  });
  await save("preview-ksztalty.png", Math.round((10 / K + 9 * cell + 2) * K), Math.round((40 / K + cell * 4 + 14) * K), body);
}

// 2. grupy 2-6: nowe kształty + serce jako odniesienie, duże i małe, kolor i czarny (poziom trudny)
{
  const slot = slotOf(hard);
  const cell = slot + 4;
  const shapes: SudokuShapeId[] = ["heart", "star", "diamond", "moon", "drop"];
  let body = text(10, 20, "Grupy 2-6 jak kropki na kostce, poziom trudny; serce = odniesienie");
  let y = 30 / K;
  for (const shape of shapes) {
    for (const [small, colored] of [[false, true], [true, true], [false, false], [true, false]] as const) {
      [2, 3, 4, 5, 6].forEach((count, i) => {
        body += picture(shape, count, slot, small ? hard.smallRatio : 1, 4 + cell * (i + 0.5), y + cell / 2, colored ? CRAYONS[(i + shapes.indexOf(shape)) % 7] : null);
      });
      body += text(4 * K + cell * 5 * K + 6, (y + cell / 2) * K, `${t("pl", SUDOKU_SHAPE_KEYS[shape])} ${small ? "mały" : "duży"} ${colored ? "kolor" : "czarny"}`, 11);
      y += cell;
    }
  }
  await save("preview-grupy.png", Math.round((4 + cell * 5) * K + 170), Math.round((y + 2) * K), body);
}

// 3. wiersze jak na karcie: reguła kształtu (kształt wspólny + inny), po jednym wierszu na parę, na średnim i trudnym
{
  const rows: { level: (typeof ODD_ONE_OUT_LEVELS)[number]; common: SudokuShapeId; other: SudokuShapeId }[] = [
    { level: hard, common: "star", other: "cross" },
    { level: hard, common: "diamond", other: "square" },
    { level: hard, common: "moon", other: "drop" },
    { level: hard, common: "drop", other: "circle" },
    { level: hard, common: "heart", other: "drop" },
    { level: hard, common: "triangle", other: "diamond" },
    { level: ODD_ONE_OUT_LEVELS[0], common: "star", other: "heart" },
    { level: ODD_ONE_OUT_LEVELS[0], common: "moon", other: "circle" },
  ];
  let body = text(10, 20, "Wiersze reguły kształtu jak na karcie (kolor i czarny obok siebie); wiersze 4-6 pokazują pary do oceny, czy się mylą");
  let y = 30 / K;
  for (const row of rows) {
    const slot = slotOf(row.level);
    const n = row.level.itemCount;
    for (const colored of [true, false]) {
      const x0 = (colored ? 4 : 4 + 6 * slot + 10);
      for (let i = 0; i < n; i++) {
        body += picture(i === 2 ? row.other : row.common, 1, slot, 1, x0 + slot * (i + 0.5), y + slot / 2, colored ? "blue" : null);
      }
    }
    y += slot + 4;
  }
  await save("preview-rzedy.png", Math.round((4 + 12 * slotOf(hard) + 14) * K), Math.round((y + 2) * K), body);
}
