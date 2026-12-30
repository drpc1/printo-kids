// Arkusz rysunków wybranych rodzin z numerami. Argumenty: katalog main, plik PNG, rodziny po przecinku. Nie jest kodem produktu.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
const [root, out, ids] = process.argv.slice(2);
const { CARD_FAMILIES } = await import(pathToFileURL(resolve(root, "src/lib/drawings/catalog.ts")).href);
const S = 100,
  L = 120,
  fams = ids.split(",").map((id) => CARD_FAMILIES.find((f: { id: string }) => f.id === id));
const parts: OverlayOptions[] = [];
await Promise.all(
  fams.flatMap((f, r) => [
    (async () => {
      parts.push({
        input: Buffer.from(
          `<svg width="${L}" height="${S}"><text x="4" y="50" font-size="14" font-family="Arial">${f.id}</text></svg>`,
        ),
        left: 0,
        top: r * S,
      });
    })(),
    ...f.pictures.map(async (p: { raster: { image: string } }, c: number) => {
      parts.push({
        input: await sharp(resolve(root, "public" + p.raster.image))
          .resize(S - 8, S - 8, { fit: "contain", background: "#fff" })
          .flatten({ background: "#fff" })
          .png()
          .toBuffer(),
        left: L + c * S,
        top: r * S,
      });
    }),
  ]),
);
await sharp({ create: { width: L + 13 * S, height: fams.length * S, channels: 3, background: "#fff" } })
  .composite(parts)
  .png()
  .toFile(out);
