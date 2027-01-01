// Czy da się ułożyć każdy poziom „Sklepiku” w każdej walucie z listy `towary.mts`.
//   node --experimental-strip-types context/changes/shop-card/uklad-check.mts
import { seeded } from "../../../src/lib/count/test-random.ts";
import { familyOfCardDrawing } from "../../../src/lib/drawings/catalog.ts";
import { drawingById, isNewDrawing } from "./rysunki.mts";
import { GOODS } from "./towary.mts";
import { CURRENCIES, drawCard, legalPiles, LEVELS, sumOf } from "./uklad.mts";

const CARDS = 300;

for (const { kind, family, pictureIds } of GOODS) {
  for (const id of pictureIds) {
    drawingById(id);
    if (!isNewDrawing(id) && familyOfCardDrawing(id)?.id !== family) {
      throw new Error(`${kind}: brak rysunku ${id} w rodzinie ${family}`);
    }
  }
}

for (const level of LEVELS) {
  for (const currency of CURRENCIES) {
    const sums = new Set(legalPiles(level, currency).map(sumOf));
    const missing = Array.from({ length: level.max - level.min + 1 }, (_, i) => level.min + i).filter(
      (price) => !sums.has(price),
    );
    const random = seeded(level.id * 1000 + CURRENCIES.indexOf(currency));
    const tries = Array.from({ length: CARDS }, () => drawCard(random, level, currency).tries);
    console.log(
      `Poziom ${level.id} ${currency}: ${CARDS} kart ułożonych, najwięcej prób ${Math.max(...tries)},`,
      `ceny bez kupki: ${missing.join(", ") || "brak"}`,
    );
  }
}
