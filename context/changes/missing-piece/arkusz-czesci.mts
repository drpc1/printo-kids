// Arkusz do przejrzenia listy części: każda dziura z nazwą, dobrym kawałkiem (zielona ramka) i wszystkimi dozwolonymi
// błędnymi (litery). Pisze czesci-*.png oraz wyciecia.png (podejrzane wycięcia). Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/missing-piece/arkusz-czesci.mts
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { PARTS, SUSPECTS } from "./czesci.mts";
import { frame, holed, INSET, PAGE, save, text, tile, type Page } from "./kartka.mts";
import { areDistinct, familyOf, ownWrong, pixelsOf, sameCell, triples } from "./miary.mts";

const problems: string[] = [];
const keys = PARTS.map((p) => `${p.pictureId} ${p.col},${p.row}`);
keys.forEach((key, i) => {
  if (keys.indexOf(key) !== i) problems.push(`${key}: powtórzona dziura`);
});
const rows = await Promise.all(
  PARTS.map(async (part, i) => {
    const picture = await pixelsOf(part.pictureId);
    const hole = { col: part.col, row: part.row };
    const wrong = ownWrong(picture, hole, 3).filter((c) => !part.without?.some((w) => sameCell(w, c)));
    const cards = triples(wrong, (a, b) => areDistinct(picture, a, picture, b, 3));
    // Kawałek, który nie wchodzi do żadnej trójki, nigdy nie trafi na kartę, więc nie ma go na arkuszu.
    const used = wrong.filter((c) => cards.some((t) => t.includes(c)));
    if (cards.length === 0) problems.push(`${keys[i]} (${part.part}): brak trzech dobrych błędnych kawałków`);
    return { ...part, hole, used, cards: cards.length };
  }),
);
const good = rows.filter((r) => r.cards > 0);
const families = new Set(good.map((r) => familyOf(r.pictureId)));
console.log(`Dziur ${good.length}, rysunków ${new Set(good.map((r) => r.pictureId)).size}, rodzin ${families.size}`);
if (good.length < 60 || families.size < 20) problems.push("Za krótka lista: ma być 60 dziur z 20 rodzin");
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const PER_PAGE = 12;
const LETTERS = "ABCDEFGH";
const pages: Page[] = [];
for (let start = 0; start < rows.length; start += PER_PAGE) {
  const parts = rows.slice(start, start + PER_PAGE).map((r, i) => {
    const x = INSET + (i % 2) * 97;
    const y = 19 + Math.floor(i / 2) * 45;
    const pieces = [r.hole, ...r.used].map((cell, k) => {
      const px = x + 43 + (k % 3) * 16.5;
      const py = y + Math.floor(k / 3) * 13.5;
      const border = k === 0 ? 'stroke="#1a9a3c" stroke-width="0.9"' : 'stroke="#111" stroke-width="0.25"';
      return (
        tile(r.pictureId, px, py, 12, cell) +
        frame(px, py, 12, border) +
        (k === 0 ? "" : text(px + 12.5, py + 4, 3.6, LETTERS[k - 1]))
      );
    });
    return [
      text(x, y - 1.5, 4.2, `<tspan font-weight="700">${start + i + 1}. ${r.part}</tspan>`),
      text(x + 91, y - 1.5, 2.6, r.pictureId, 'text-anchor="end" fill-opacity="0.6"'),
      holed(r.pictureId, r.hole, x, y, 39, 3),
      ...pieces,
    ].join("");
  });
  const number = start / PER_PAGE + 1;
  pages.push({
    file: `czesci-${number}`,
    svg:
      text(INSET, 11.5, 3.6, "Zielona ramka: dobry kawałek. Litery: błędne kawałki, które mogą trafić na kartę.") +
      text(PAGE.width - INSET, 11.5, 3.6, String(number), 'text-anchor="end"') +
      parts.join(""),
  });
}
pages.push({
  file: "wyciecia",
  svg: SUSPECTS.map((s, i) => {
    const y = 20 + i * 92;
    return [
      text(INSET, y - 3, 5, `<tspan font-weight="700">${s.pictureId}</tspan>: ${s.what}`),
      tile(s.pictureId, INSET, y, 80),
      frame(INSET, y, 80),
      tile(s.pictureId, INSET + 95, y, 80, s.zoom),
      frame(INSET + 95, y, 80),
    ].join("");
  }).join(""),
});
await save(pages, dirname(fileURLToPath(import.meta.url)), 1240);
console.log(`Zapisano ${pages.length - 1} stron czesci-*.png i wyciecia.png`);
