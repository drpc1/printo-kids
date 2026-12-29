// Makieta historyczna sprzed zmiany redraw-flat-pictures; uruchomi się na kodzie z commitu 2b9649d0, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Pomiar: które rysunki puli „Policz” są do siebie podobne jako czarne cienie. Nie jest kodem produktu.
//   node --experimental-strip-types context/changes/count-shadow-pictures/measure.mts
import { PICTURE_CATEGORIES, picturesOfCategory } from "../../../src/lib/shadows/categories.ts";
import { pictureShadowDifference, MIN_PICTURE_SHADOW_DIFFERENCE } from "../../../src/lib/odd-one-out/pictures.ts";
import { drawingBounds } from "../../../src/lib/shadows/bounds.ts";
import { MASK_SIZE, shadowMask, shadowDifference } from "../../../src/lib/shadows/raster.ts";
import { shadowPictureById } from "../../../src/lib/shadows/families.ts";

const OUT = ["zwierzatka-3","zwierzatka-5","zwierzatka-9","chrzaszcze-9","morskie-kawaii-4","morskie-kawaii-9","arbuz","owoce-lata-5","chatka","stodola","igloo","domek-plaski","szklanka","czajniki-6","konewki-9"];
const pool = PICTURE_CATEGORIES.flatMap((c) => picturesOfCategory(c.id).map((p) => ({ id: p.id, cat: c.id }))).filter((p) => !OUT.includes(p.id));
console.log("pool", pool.length, "bar", MIN_PICTURE_SHADOW_DIFFERENCE);

// Różnica po przycięciu do obrysu i wyśrodkowaniu (tak rysunek stoi na karcie), opcjonalnie z odbiciem.
function fitted(id: string): boolean[] {
  const b = drawingBounds(id)!;
  const mask = shadowMask(shadowPictureById(id)!);
  const cell = 100 / MASK_SIZE;
  const side = Math.max(b.x1 - b.x0, b.y1 - b.y0);
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  return Array.from({ length: MASK_SIZE * MASK_SIZE }, (_, i) => {
    const u = ((i % MASK_SIZE) + 0.5) / MASK_SIZE - 0.5, v = (Math.floor(i / MASK_SIZE) + 0.5) / MASK_SIZE - 0.5;
    const x = Math.floor((cx + u * side) / cell), y = Math.floor((cy + v * side) / cell);
    return x >= 0 && y >= 0 && x < MASK_SIZE && y < MASK_SIZE && mask[y * MASK_SIZE + x];
  });
}
const mirror = (m: boolean[]) => m.map((_, i) => m[i - (i % MASK_SIZE) + MASK_SIZE - 1 - (i % MASK_SIZE)]);
const F = new Map(pool.map((p) => [p.id, fitted(p.id)]));
const pairs = pool.flatMap((a, i) => pool.slice(i + 1).map((b) => ({
  a, b,
  raw: pictureShadowDifference(a.id, b.id),
  fit: shadowDifference(F.get(a.id)!, F.get(b.id)!),
  flip: shadowDifference(F.get(a.id)!, mirror(F.get(b.id)!)),
})));
const show = (p: (typeof pairs)[number]) => `${p.a.id} ~ ${p.b.id} raw=${p.raw.toFixed(3)} fit=${p.fit.toFixed(3)} flip=${p.flip.toFixed(3)} ${p.a.cat === p.b.cat ? "ta-sama" : p.a.cat + "/" + p.b.cat}`;
for (const [x, y] of [["zwierzatka-6","ptaki-1"],["zolw","morskie-kawaii-3"],["zolw","morskie-wydluzone-4"],["morskie-kawaii-3","morskie-wydluzone-4"]]) {
  const p = pairs.find((q) => (q.a.id === x && q.b.id === y) || (q.a.id === y && q.b.id === x));
  console.log("znana:", p ? show(p) : `${x} ${y} brak`);
}
for (const t of [0.08, 0.12, 0.16, 0.2, 0.25, 0.3]) {
  const hit = pairs.filter((p) => Math.min(p.fit, p.flip) < t);
  console.log(`próg ${t}: par ${hit.length}, w tym między kategoriami ${hit.filter((p) => p.a.cat !== p.b.cat).length}; surowa różnica: ${pairs.filter((p) => p.raw < t).length}`);
}
console.log("--- najbliższe między kategoriami (min fit/flip)");
for (const p of pairs.filter((p) => p.a.cat !== p.b.cat).sort((p, q) => Math.min(p.fit, p.flip) - Math.min(q.fit, q.flip)).slice(0, 25)) console.log(show(p));
