// Makieta „Sklepiku” (S-82): cztery poziomy w złotych, czarno i w kolorze (ta sama karta), oraz trzy inne waluty.
// Nie jest kodem produktu. Pisze makieta-v2.pdf (A4, 1:1) i makieta-*.png.
//   node --experimental-strip-types context/changes/shop-card/makieta.mts
import { seeded } from "../../../src/lib/count/test-random.ts";
import { characterContentLeft, characterContentRight, characterSheetSrc } from "../../../src/lib/sheet/character.ts";
import { layoutSpeechBand, SPEECH_BAND } from "../../../src/lib/sheet/speech.ts";
import { FONT, INK, picture, pile, save, sheet, text } from "./rysuj.mts";
import type { Currency } from "./towary.mts";
import { drawCard, frameHeight, LEVELS, PAGE, problems, rowHeight, type Card } from "./uklad.mts";

const INSTRUCTION = "Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.";
/** Polska strona pisze każdą walutę po liczbie. */
const SIGN: Record<Currency, string> = { pln: "zł", eur: "€", usd: "$", gbp: "£" };

function band(id: string): string {
  const {
    character: c,
    bubble: b,
    tail,
    text: tx,
  } = layoutSpeechBand({
    pageWidth: PAGE.width,
    inset: PAGE.inset,
    top: PAGE.inset,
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

function draw(card: Card, colors: boolean, character: string): string {
  const { level, currency, items, pileOrder } = card;
  const row = rowHeight(level);
  const size = Math.min(42, row - 7);
  const frame = { width: PAGE.frameWidth, height: frameHeight(level) };
  const right = PAGE.width - PAGE.inset;
  const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${INK}"/>`;
  const line = `fill="#fff" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`;
  return sheet([
    band(character),
    ...items.map(({ pictureId, price }, index) => {
      const y = PAGE.tasksTop + (index + 0.5) * row;
      const kopiec = items[pileOrder[index]].pile;
      return [
        picture(pictureId, 32 - size / 2, y - size / 2, size, !colors),
        `<path d="M 55 ${y} L 61 ${y - 8} H 87 Q 89 ${y - 8} 89 ${y - 6} V ${y + 6} Q 89 ${y + 8} 87 ${y + 8} H 61 Z" ${line}/>`,
        `<circle cx="60.5" cy="${y}" r="1.1" ${line}/>`,
        `<text x="75.5" y="${y + 3}" ${FONT} font-size="8.5" font-weight="600" text-anchor="middle" fill="${INK}">${price} ${SIGN[currency]}</text>`,
        dot(94.5, y),
        dot(right - frame.width - 5.5, y),
        pile(
          kopiec,
          { x: right - frame.width, y: y - frame.height / 2, ...frame },
          level.scale,
          PAGE.framePadding,
          colors,
          currency,
        ),
      ].join("");
    }),
  ]);
}

const CHARACTERS = ["kot", "robot", "rakieta", "kot"];
const sheets: { file: string; svg: string }[] = [];
function add(name: string, levelIndex: number, currency: Currency, seed: number, variants: readonly boolean[]): void {
  const { card } = drawCard(seeded(seed), LEVELS[levelIndex], currency);
  const broken = problems(card);
  if (broken.length > 0) throw new Error(`${name}: ${broken.join(", ")}`);
  console.log(name, card.items.map((i) => `${i.good.kind} ${i.price} = ${i.pile.join("+")}`).join("; "));
  for (const colors of variants) {
    sheets.push({ file: `makieta-${name}${colors ? "-kolor" : ""}`, svg: draw(card, colors, CHARACTERS[levelIndex]) });
  }
}
LEVELS.forEach((level, index) => add(`poziom-${level.id}`, index, "pln", 40 + index, [false, true]));
add("euro-poziom-2", 1, "eur", 51, [true]);
add("dolary-poziom-1", 0, "usd", 52, [true]);
add("funty-poziom-4", 3, "gbp", 53, [true]);
await save("makieta-v2.pdf", sheets, 600);
