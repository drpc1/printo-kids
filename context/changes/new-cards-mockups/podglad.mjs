// Skleja kartki obok siebie: node podglad.mjs <plik wyjściowy> <kartka> <kartka> …
import { dirname, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const dir = dirname(fileURLToPath(import.meta.url));
const [out, ...names] = process.argv.slice(2);
const sheets = await Promise.all(
  names.map((name) =>
    sharp(resolve(dir, `${name}.png`))
      .resize(700)
      .toBuffer({ resolveWithObject: true }),
  ),
);
await sharp({
  create: {
    width: names.length * 710 - 10,
    height: Math.max(...sheets.map(({ info }) => info.height)),
    channels: 3,
    background: "#888",
  },
})
  .composite(sheets.map(({ data }, i) => ({ input: data, left: i * 710, top: 0 })))
  .png()
  .toFile(resolve(dir, `${out}.png`));
