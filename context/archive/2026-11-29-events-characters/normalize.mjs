/* eslint-disable -- one-off asset script, not part of the app */
// Źródłowe PNG wydarzeń (context/ideas/postacie/) mają czarne, nieprzezroczyste tło (kanał alfa zniknął przy zapisie).
// Skrypt: tło = czarne piksele połączone z krawędzią (flood fill), reszta zostaje; potem kadr do obrysu,
// skala na wysokość 320 px (węższa niż 372 px, żeby dymek polecenia mieścił się obok), wyśrodkowanie w poziomie, obrys y 96–415 na kwadracie 512.
// Użycie: node context/changes/events-characters/normalize.mjs <id> [<id> ...]  (id jak nazwa pliku PNG)
import { fileURLToPath, URL } from "node:url";
import sharp from "sharp";

const SRC = fileURLToPath(new URL("../../ideas/postacie/", import.meta.url));
const OUT = fileURLToPath(new URL("./normalized/", import.meta.url));
const WEBP = fileURLToPath(new URL("../../../public/characters/", import.meta.url));
const BLACK = 14; // największy kanał tła; kontur postaci jest ciemnobrązowy (>= ok. 30)

for (const id of process.argv.slice(2)) {
  const { data, info } = await sharp(`${SRC}${id}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const bg = new Uint8Array(w * h);
  const stack = [];
  const push = (x, y) => {
    const i = y * w + x;
    if (bg[i] === 0 && Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) <= BLACK) {
      bg[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (stack.length > 0) {
    const i = stack.pop();
    const x = i % w;
    const y = (i - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }
  const rgba = Buffer.alloc(w * h * 4);
  let minX = w,
    maxX = -1,
    minY = h,
    maxY = -1;
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = data[i * 3];
    rgba[i * 4 + 1] = data[i * 3 + 1];
    rgba[i * 4 + 2] = data[i * 3 + 2];
    rgba[i * 4 + 3] = bg[i] === 1 ? 0 : 255;
    if (bg[i] === 0) {
      const x = i % w,
        y = (i - x) / w;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  const crop = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .png()
    .toBuffer();
  const cw = maxX - minX + 1,
    ch = maxY - minY + 1;
  const scale = Math.min(320 / ch, 372 / cw);
  const tw = Math.round(cw * scale),
    th = Math.round(ch * scale);
  const resized = await sharp(crop).resize(tw, th, { kernel: "lanczos3" }).toBuffer();
  const left = Math.round((512 - tw) / 2);
  const top = 96 + Math.round((320 - th) / 2);
  await sharp({ create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: resized, left, top }])
    .png()
    .toFile(`${OUT}${id}.png`);
  console.log(id, `${cw}x${ch} -> ${tw}x${th} at ${left},${top}`);
}
