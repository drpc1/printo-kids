// Arkusz do akceptacji: nowe rysunki w kolorze i jako sylwetka, duże i małe. Nie jest kodem produktu.
// Uruchom z katalogu repo: node --experimental-strip-types context/archive/2026-12-29-replace-simple-icons/do-akceptacji.mts
import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import sharp, { type OverlayOptions } from "sharp";
import { ICON_DRAWING_DATA } from "../../../src/lib/drawings/icon-pictures.data.ts";

const COLS = 5;
const W = 330;
const H = 190;
const parts: OverlayOptions[] = [];
for (const [k, { id, replaces }] of ICON_DRAWING_DATA.entries()) {
  const left = (k % COLS) * W;
  const top = Math.floor(k / COLS) * H;
  const put = async (suffix: string, size: number, x: number, y: number) => {
    const input = await sharp(`public/drawings/${id}${suffix}.png`).resize(size, size).png().toBuffer();
    parts.push({ input, left: left + x, top: top + y });
  };
  await put("", 130, 5, 5);
  await put("-cien", 130, 140, 5);
  await put("", 45, 275, 15);
  await put("-cien", 45, 275, 75);
  const label = `<svg width="${W}" height="30"><text x="110" y="18" font-size="15" font-family="Arial">${replaces}</text></svg>`;
  parts.push({ input: Buffer.from(label), left, top: top + 140 });
}
const height = Math.ceil(ICON_DRAWING_DATA.length / COLS) * H;
await sharp({ create: { width: COLS * W, height, channels: 3, background: "#fff" } })
  .composite(parts)
  .png()
  .toFile(fileURLToPath(new URL("do-akceptacji.png", import.meta.url)));
