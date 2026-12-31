// Szare kopie rysunków towarów „Sklepiku” (kolory wyłączone): obok każdego `nazwa.png` powstaje `nazwa-szary.png`.
// Uruchom po dodaniu towaru i po każdej zmianie jego rysunku: node scripts/shop-gray.mjs
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { GOODS } from "../src/lib/shop/goods.ts";
import { shopDrawingById, shopGrayImage } from "../src/lib/shop/pictures.ts";

const PUBLIC = resolve(dirname(fileURLToPath(import.meta.url)), "../public");
// Jak mocno zostaje ciemność oryginału: 1 to zwykła skala szarości, mniej to jaśniejszy wydruk.
const DARKNESS = 0.8;

const ids = [...new Set(GOODS.flatMap((good) => good.pictureIds))];
for (const id of ids) {
  const picture = shopDrawingById(id);
  if (picture?.raster === undefined) {
    throw new Error(`The shop drawing ${id} is not an image`);
  }
  const { data, info } = await sharp(resolve(PUBLIC, `.${picture.raster.image}`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let k = 0; k < data.length; k += 4) {
    const luma = 0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2];
    data.fill(Math.round(255 - (255 - luma) * DARKNESS), k, k + 3);
  }
  await sharp(data, { raw: info })
    .png({ palette: true, compressionLevel: 9 })
    .toFile(resolve(PUBLIC, `.${shopGrayImage(picture.raster)}`));
}
console.log(`${ids.length} gray drawings`);
