// Podgląd kart „Sklepiku” z prawdziwego generatora i układu z `src/lib/shop/` (faza 2), do porównania z makietą.
// Nie jest kodem produktu. Pisze podglad-v2.pdf (A4, 1:1) i podglad-*.png.
//   node --experimental-strip-types context/changes/shop-card/podglad.mts
import { seeded } from "../../../src/lib/count/test-random.ts";
import { moneyCurrencyById, type MoneyCurrencyId } from "../../../src/lib/money/currencies.ts";
import { characterContentLeft, characterContentRight, characterSheetSrc } from "../../../src/lib/sheet/character.ts";
import { layoutSpeechBand, SPEECH_BAND } from "../../../src/lib/sheet/speech.ts";
import { generateShopCard } from "../../../src/lib/shop/generate.ts";
import { layoutShopSheet } from "../../../src/lib/shop/layout.ts";
import { shopLevelById, type ShopLevelId } from "../../../src/lib/shop/levels.ts";
import { SHOP_SHEET } from "../../../src/lib/shop/sheet.ts";
import type { ShopCard } from "../../../src/lib/shop/types.ts";
import { FONT, INK, picture, pile, save, sheet, text } from "./rysuj.mts";

const INSTRUCTION = "Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.";

function band(id: string): string {
  const {
    character: c,
    bubble: b,
    tail,
    text: tx,
  } = layoutSpeechBand({
    pageWidth: SHOP_SHEET.pageWidth,
    inset: SHOP_SHEET.inset,
    top: SHOP_SHEET.inset,
    text: INSTRUCTION,
    contentLeft: characterContentLeft(id),
    contentRight: characterContentRight(id),
  });
  const s = SPEECH_BAND.bubbleStroke;
  return [
    `<image href="${characterSheetSrc(id)}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}"/>`,
    `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="${b.radius}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<path d="M ${tail.baseX} ${tail.baseTopY} L ${tail.tipX} ${tail.tipY} L ${tail.baseX} ${tail.baseBottomY}" fill="#fff" stroke="${INK}" stroke-width="${s}"/>`,
    `<line x1="${tail.baseX + s}" y1="${tail.baseTopY + s}" x2="${tail.baseX + s}" y2="${tail.baseBottomY - s}" stroke="#fff" stroke-width="${s * 2.5}"/>`,
    ...tx.lines.map((l) =>
      text(tx.x, l.y + l.size * SPEECH_BAND.baselineShift, l.size, l.text, 'text-anchor="middle"'),
    ),
  ].join("");
}

function draw(card: ShopCard, colors: boolean, character: string): string {
  const layout = layoutShopSheet(card, SHOP_SHEET.bandHeight);
  const symbol = moneyCurrencyById(card.currency).symbol;
  const line = `fill="#fff" stroke="${INK}" stroke-width="${SHOP_SHEET.tagStroke}" stroke-linejoin="round"`;
  const dot = ({ cx, cy }: { cx: number; cy: number }) =>
    `<circle cx="${cx}" cy="${cy}" r="${layout.dotRadius}" fill="${INK}"/>`;
  return sheet([
    band(character),
    ...layout.rows.map((row, index) => {
      const { pictureId, price } = card.goods[index];
      const { x, y, width, height } = row.tag;
      const tip = x + SHOP_SHEET.tagPoint;
      const r = SHOP_SHEET.tagCorner;
      const tag = `M ${x} ${row.cy} L ${tip} ${y} H ${x + width - r} Q ${x + width} ${y} ${x + width} ${y + r} V ${y + height - r} Q ${x + width} ${y + height} ${x + width - r} ${y + height} H ${tip} Z`;
      return [
        picture(pictureId, row.picture.x, row.picture.y, row.picture.size, !colors),
        `<path d="${tag}" ${line}/>`,
        `<circle cx="${row.tagHole.cx}" cy="${row.tagHole.cy}" r="${SHOP_SHEET.tagHoleRadius}" ${line}/>`,
        `<text x="${row.price.x}" y="${row.price.y}" ${FONT} font-size="${SHOP_SHEET.priceFontSize}" font-weight="600" text-anchor="middle" fill="${INK}">${price} ${symbol}</text>`,
        dot(row.dotLeft),
        dot(row.dotRight),
        pile(card.piles[card.pileOrder[index]], row.frame, layout.pieceScale, 3, colors, card.currency),
      ].join("");
    }),
  ]);
}

const sheets: { file: string; svg: string }[] = [];
function add(name: string, levelId: ShopLevelId, currency: MoneyCurrencyId, seed: number, colors: boolean): void {
  const card = generateShopCard(seeded(seed), null, shopLevelById(levelId), currency);
  if (card === null) throw new Error(`${name}: brak karty`);
  sheets.push({ file: `podglad-${name}`, svg: draw(card, colors, "kot") });
}
add("poziom-1", "poziom1", "pln", 11, false);
add("poziom-2", "poziom2", "pln", 12, true);
add("poziom-3", "poziom3", "pln", 13, false);
add("poziom-4", "poziom4", "pln", 14, true);
add("dolary-poziom-1", "poziom1", "usd", 15, true);
add("funty-poziom-4", "poziom4", "gbp", 16, true);
await save("podglad-v2.pdf", sheets, 600);
