// Szare kopie rysunków kart (kolory wyłączone): obok każdego `nazwa.png` powstaje `nazwa-szary.png`. Obejmuje katalog
// rysunków („Policz”, „Który nie pasuje”, „Od najmniejszego”) i towary „Sklepiku”.
// Uruchom po dodaniu rysunku i po każdej jego zmianie: node scripts/drawings-gray.mjs
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { CARD_DRAWINGS } from "../src/lib/drawings/catalog.ts";
import { grayImage } from "../src/lib/drawings/gray.ts";
import { GOODS } from "../src/lib/shop/goods.ts";
import { shopDrawingById } from "../src/lib/shop/pictures.ts";

const PUBLIC = resolve(dirname(fileURLToPath(import.meta.url)), "../public");
// Jak mocno zostaje ciemność oryginału: 1 to zwykła skala szarości, mniej to jaśniejszy wydruk.
const DARKNESS = 0.8;
const WORKERS = 6;

const rasters = new Map();
for (const id of [...CARD_DRAWINGS.map((picture) => picture.id), ...GOODS.flatMap((good) => good.pictureIds)]) {
  const raster = shopDrawingById(id)?.raster;
  if (raster === undefined) {
    throw new Error(`The drawing ${id} is not an image`);
  }
  rasters.set(raster.image, raster);
}

async function writeGray(raster) {
  const { data, info } = await sharp(resolve(PUBLIC, `.${raster.image}`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let k = 0; k < data.length; k += 4) {
    const luma = 0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2];
    data.fill(Math.round(255 - (255 - luma) * DARKNESS), k, k + 3);
  }
  await sharp(data, { raw: info })
    .png({ palette: true, compressionLevel: 9 })
    .toFile(resolve(PUBLIC, `.${grayImage(raster)}`));
}

const waiting = [...rasters.values()];
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    for (let raster = waiting.pop(); raster !== undefined; raster = waiting.pop()) {
      await writeGray(raster);
    }
  }),
);
console.log(`${rasters.size} gray drawings`);
