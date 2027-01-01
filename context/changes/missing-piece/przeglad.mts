// Przegląd rysunków poziomu średniego i trudnego, których nie było w sesji 1a: arkusze zbiorcze na białym tle, rodzinami,
// z ostrością względem koty-1, oraz wyciecia-2.png z propozycjami dla użytkowniczki. Lista dziur pochodzi z poziomy.mts. Uruchom z katalogu repo:
//   node --experimental-strip-types context/changes/missing-piece/przeglad.mts dziury.json <folder na arkusze>
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { PARTS } from "./czesci.mts";
import { decode, pictureSquare } from "./miary.mts";
import { PROPOSALS } from "./propozycje.mts";

/** Rysunki kartek z sesji 1a (makieta.mts), obejrzane razem z listą części. */
const SEEN = new Set([
  ...PARTS.map((p) => p.pictureId),
  ...(readFileSync(new URL("./makieta.mts", import.meta.url), "utf8").match(/[a-z-]+(?:-\d+)+(?=")/g) ?? []),
]);

/** Kwadrat obrazka na białym tle, w pikselach PNG. */
export async function square(id: string) {
  const rgba = await decode(id);
  const { left, top, side } = pictureSquare(id);
  const [l, t, s] = [left * 4, top * 4, side * 4];
  const out = Buffer.alloc(s * s * 3, 255);
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const [px, py] = [x + l, y + t];
      if (px < 0 || py < 0 || px >= 400 || py >= 400) continue;
      const i = (py * 400 + px) * 4;
      for (let c = 0; c < 3; c++)
        out[(y * s + x) * 3 + c] = Math.round((rgba[i + c] * rgba[i + 3]) / 255 + 255 - rgba[i + 3]);
    }
  return { data: out, side: s };
}

/** Ostrość na kartce: jak stromy jest brzeg (spadek na piksel do kontrastu w oknie 9×9), razy piksele na bok obrazka. */
export async function sharpness(id: string): Promise<number> {
  const { data, side: s } = await square(id);
  const grays = new Float32Array(s * s);
  for (let i = 0; i < s * s; i++) grays[i] = 0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2];
  const gray = (x: number, y: number) => grays[y * s + x];
  const steep: number[] = [];
  for (let y = 4; y < s - 4; y += 2)
    for (let x = 4; x < s - 4; x += 2) {
      const slope = Math.hypot(gray(x + 1, y) - gray(x - 1, y), gray(x, y + 1) - gray(x, y - 1)) / 2;
      if (slope < 12) continue;
      let [low, high] = [255, 0];
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          const g = gray(x + dx, y + dy);
          low = Math.min(low, g);
          high = Math.max(high, g);
        }
      if (high - low >= 80) steep.push(slope / (high - low));
    }
  steep.sort((a, b) => a - b);
  return (steep[Math.floor(steep.length * 0.9)] ?? 0) * s;
}

/** Arkusz dla użytkowniczki: numer, cały rysunek, zbliżenie i propozycja; pierwsze pole to wzorzec ostrości. */
async function proposalSheet() {
  const [cols, side, gap, head] = [3, 300, 20, 62];
  const width = 2 * side + gap;
  const items = [
    { pictureId: "koty-1", what: "wzorzec ostrości", proposal: "", zoom: [0.5, 0, 0.45] as const },
    ...PROPOSALS,
  ];
  const rows = Math.ceil(items.length / cols);
  const tiles = await Promise.all(
    items.map(async ({ pictureId, what, proposal, zoom }, i) => {
      const { data, side: s } = await square(pictureId);
      const image = () => sharp(data, { raw: { width: s, height: s, channels: 3 } });
      const [x, y, w] = zoom.map((part) => Math.floor(part * s));
      const [left, top] = [gap + (i % cols) * (width + 2 * gap), gap + Math.floor(i / cols) * (side + head + gap)];
      const color = proposal === "pomijamy" ? "#b00020" : "#1a7a34";
      const label =
        `<svg width="${width}" height="${head}" font-family="Arial" font-size="21"><text y="22" font-weight="700">${i === 0 ? "" : `${i}. `}${pictureId}</text>` +
        `<text x="${width}" y="22" text-anchor="end" font-weight="700" fill="${color}">${proposal}</text><text y="48" font-size="19">${what}, ostrość ${Math.round(((await sharpness(pictureId)) / base) * 100)}</text></svg>`;
      return [
        { input: Buffer.from(label), left, top },
        { input: await image().resize(side).png().toBuffer(), left, top: top + head },
        {
          input: await image()
            .extract({ left: x, top: y, width: w, height: w })
            .resize(side - 4)
            .extend({ top: 2, bottom: 2, left: 2, right: 2, background: "#999" })
            .png()
            .toBuffer(),
          left: left + side + gap,
          top: top + head,
        },
      ];
    }),
  );
  await sharp({
    create: {
      width: cols * (width + 2 * gap),
      height: gap + rows * (side + head + gap),
      channels: 3,
      background: "#fff",
    },
  })
    .composite(tiles.flat())
    .png({ palette: true, quality: 90 })
    .toFile(fileURLToPath(new URL("./wyciecia-2.png", import.meta.url)));
}

const [holesFile, out] = process.argv.slice(2);
const holes = Object.values(
  JSON.parse(readFileSync(holesFile, "utf8")) as Record<string, { pictureId: string }[]>,
).flat();
const ids = [...new Set(holes.map((h) => h.pictureId))].filter((id) => !SEEN.has(id));
const base = await sharpness("koty-1");
const seen = [...new Set(holes.map((h) => h.pictureId))].filter((id) => SEEN.has(id));
const sharp100 = new Map<string, number>();
await Promise.all(
  [...ids, ...seen].map(async (id) => sharp100.set(id, Math.round(((await sharpness(id)) / base) * 100))),
);
const blurred = [...sharp100].sort((a, b) => a[1] - b[1]);
console.log(
  `Do obejrzenia: ${ids.length} rysunków, obejrzane w 1a: ${seen.length}. Ostrość koty-1 = 100 (${base.toFixed(1)}).`,
);
console.log(
  `Najmniej ostre: ${blurred
    .slice(0, 40)
    .map(([id, v]) => `${id} ${v}${SEEN.has(id) ? "*" : ""}`)
    .join(", ")}`,
);
console.log(`Mediana: ${blurred[Math.floor(blurred.length / 2)][1]}`);

await proposalSheet();

const [COLS, ROWS, CELL] = [5, 4, 310];
for (let start = 0; start < ids.length; start += COLS * ROWS) {
  const tiles = await Promise.all(
    ids.slice(start, start + COLS * ROWS).map(async (id, i) => {
      const { data, side } = await square(id);
      const [left, top] = [(i % COLS) * CELL, Math.floor(i / COLS) * CELL];
      const label = Buffer.from(
        `<svg width="${CELL}" height="18"><text x="3" y="14" font-size="14" font-family="Arial" fill="#c00">${id} ${sharp100.get(id)}</text></svg>`,
      );
      return [
        {
          input: await sharp(data, { raw: { width: side, height: side, channels: 3 } })
            .resize(CELL - 20)
            .png()
            .toBuffer(),
          left: left + 4,
          top: top + 19,
        },
        { input: label, left, top },
      ];
    }),
  );
  await sharp({ create: { width: COLS * CELL, height: ROWS * CELL, channels: 3, background: "#fff" } })
    .composite(tiles.flat())
    .png()
    .toFile(resolve(out, `p-${String(start / (COLS * ROWS) + 1).padStart(2, "0")}.png`));
}
