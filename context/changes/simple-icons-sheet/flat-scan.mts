// Szuka jednokolorowych obrazków w katalogu rysunków trzech kart. Nie jest kodem produktu.
import sharp from "sharp";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const root = resolve(process.argv[2]);
const { CARD_FAMILIES } = await import(pathToFileURL(resolve(root, "src/lib/drawings/catalog.ts")).href);
const rows: { id: string; family: string; hue: number; flat: number }[] = [];
for (const family of CARD_FAMILIES)
  for (const p of family.pictures) {
    const { data, info } = await sharp(resolve(root, "public" + p.raster.image))
      .resize(100, 100, { fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const hues = new Array(12).fill(0),
      cols = new Map<number, number>();
    let n = 0;
    for (let i = 0; i < info.width * info.height * 4; i += 4) {
      if (data[i + 3] < 200) continue;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const max = Math.max(r, g, b),
        d = max - Math.min(r, g, b);
      n++;
      const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
      cols.set(key, (cols.get(key) ?? 0) + 1);
      if (d < 40) continue;
      const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hues[Math.floor(h * 2) % 12]++;
    }
    rows.push({ id: p.id, family: family.id, hue: Math.max(...hues) / n, flat: Math.max(...cols.values()) / n });
  }
rows.sort((a, b) => b.flat - a.flat);
console.log(rows.length, "rysunków");
console.log(
  rows
    .slice(0, 30)
    .map(
      (r) =>
        `${r.id} (${r.family}) jeden kolor ${(r.flat * 100).toFixed(0)}%, jedna barwa ${(r.hue * 100).toFixed(0)}%`,
    )
    .join("\n"),
);
