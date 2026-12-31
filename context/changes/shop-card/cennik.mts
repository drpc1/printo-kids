// Cennik „Sklepiku” (S-82) do przejrzenia: każdy towar w kolorze i jako cień, z cenami w czterech walutach.
// Nie jest kodem produktu. Pisze cennik-v2.pdf (A4) i cennik-*.png.
//   node --experimental-strip-types context/changes/shop-card/cennik.mts
import { picture, save, sheet, text } from "./rysuj.mts";
import { GOODS, type Good, type Range } from "./towary.mts";
import { CURRENCIES, legalPiles, LEVELS, sumOf } from "./uklad.mts";

const PER_PAGE = 13;
const ROW = 20;
const TOP = 27;
const COLUMNS = [138.5, 157, 172, 187];
const HEADS = ["zł", "€", "$", "£"];

const price = ([low, high]: Range) => (low === high ? `${low}` : `${low}–${high}`);

/** Poziomy, na których towar może się pojawić w złotych. */
function levels(good: Good): string {
  const [low, high] = good.prices.pln;
  return LEVELS.filter(
    (level) =>
      (level.id > 1 || good.small) &&
      legalPiles(level, "pln").some((pile) => sumOf(pile) >= low && sumOf(pile) <= high),
  )
    .map(({ id }) => id)
    .join(", ");
}

const pages = Array.from({ length: Math.ceil(GOODS.length / PER_PAGE) }, (_, page) => {
  const goods = GOODS.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const svg = sheet([
    text(10, 16, 5.5, `Sklepik: towary i ceny (${page + 1})`, 'font-weight="700"'),
    text(10, 22, 3.2, "Pod nazwą: poziomy, na których towar może się pojawić w złotych."),
    ...HEADS.map((head, i) => text(COLUMNS[i], 22, 4, head, 'font-weight="700"')),
    ...goods.map((good, index) => {
      const y = TOP + index * ROW;
      const many = good.pictureIds.length > 5;
      // Para (kolor i cień) zajmuje tyle miejsca, ile zostawia liczba rysunków, najwyżej 2 × 17 mm.
      const size = Math.min(17, 92 / (2 * good.pictureIds.length) - 1);
      return [
        `<line x1="10" y1="${y - 1}" x2="200" y2="${y - 1}" stroke="#ccc" stroke-width="0.25"/>`,
        text(10, y + 7, 4.4, `${page * PER_PAGE + index + 1}. ${good.kind}`, 'font-weight="600"'),
        text(10, y + 12.5, 3.4, levels(good) === "" ? "za drogie w złotych" : `poziomy: ${levels(good)}`),
        ...good.pictureIds.map((id, i) =>
          many
            ? picture(id, 46 + i * 10, y, 8.5, false) + picture(id, 46 + i * 10, y + 9, 8.5, true)
            : picture(id, 46 + 2 * i * (size + 1), y + 9 - size / 2, size, false) +
              picture(id, 46 + (2 * i + 1) * (size + 1), y + 9 - size / 2, size, true),
        ),
        ...CURRENCIES.map((currency, i) => text(COLUMNS[i], y + 9, 4.2, price(good.prices[currency]))),
      ].join("");
    }),
  ]);
  return { file: `cennik-${page + 1}`, svg };
});
await save("cennik-v2.pdf", pages, 260);
