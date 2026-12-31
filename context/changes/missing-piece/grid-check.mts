// Pomiar do plan.md (sesja planowania, 2026-12-31): dziury łatwego poziomu na siatce 2×2 i 3×3, z regułą lustrzanych par
// i bez niej, oraz obrazek latwy-siatki.png. Nie jest kodem produktu ani wzorem dla niego.
//   node --experimental-strip-types context/changes/missing-piece/grid-check.mts
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { resolve } from "node:path";
import sharp from "sharp";
import { drawingBounds } from "../../../src/lib/drawings/bounds.ts";
import { CARD_FAMILIES, familyOfCardDrawing } from "../../../src/lib/drawings/catalog.ts";
const OFF = new Set(
  "morskie-kawaii kraby zwierzatka autka samoloty astronauci pilkarze baletnice rycerze dziewczynki chlopcy roboty balwanki stracharze klucze lampki".split(
    " ",
  ),
);
const N = 96;
const t0 = performance.now();
const raw = async (id: string, path: string, size: number) => {
  const b = drawingBounds(id)!;
  const side = Math.round((Math.max(b.x1 - b.x0, b.y1 - b.y0) + 4) * 4);
  const left = Math.round((b.x0 + b.x1) * 2 - side / 2),
    top = Math.round((b.y0 + b.y1) * 2 - side / 2);
  const src = await sharp(resolve("public", path.slice(1)))
    .flatten({ background: "#fff" })
    .removeAlpha()
    .raw()
    .toBuffer();
  const sq = Buffer.alloc(side * side * 3, 255);
  for (let y = 0; y < side; y++) {
    const sy = y + top;
    if (sy < 0 || sy >= 400) continue;
    for (let x = 0; x < side; x++) {
      const sx = x + left;
      if (sx < 0 || sx >= 400) continue;
      src.copy(sq, (y * side + x) * 3, (sy * 400 + sx) * 3, (sy * 400 + sx) * 3 + 3);
    }
  }
  return sharp(sq, { raw: { width: side, height: side, channels: 3 } })
    .resize(size, size)
    .raw()
    .toBuffer();
};
const ds = await Promise.all(
  CARD_FAMILIES.filter((f) => !OFF.has(f.id)).flatMap((f) =>
    f.pictures.map(async (p) => {
      const b = await raw(p.id, p.raster!.image, N);
      const c = Float32Array.from(b, (v) => v / 255);
      const g = new Float32Array(c.length);
      for (let i = 0; i < c.length; i += 3) g.fill(0.299 * c[i] + 0.587 * c[i + 1] + 0.114 * c[i + 2], i, i + 3);
      return { id: p.id, path: p.raster!.image, c, g };
    }),
  ),
);
console.log("decode", ds.length, ((performance.now() - t0) / 1000).toFixed(1) + "s");
const at = (x: number, y: number) => (y * N + x) * 3;
const pd = (a: any, i: number, b: any, j: number) =>
  (Math.abs(a[i] - b[j]) + Math.abs(a[i + 1] - b[j + 1]) + Math.abs(a[i + 2] - b[j + 2])) / 3;
type C = [number, number];
const ink = (a: any, G: number, [c, r]: C) => {
  const t = N / G;
  let n = 0;
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++) {
      const i = at(c * t + x, r * t + y);
      if (a[i] + a[i + 1] + a[i + 2] < 2.75) n++;
    }
  return n / t / t;
};
const diff = (a: any, [ac, ar]: C, [bc, br]: C, G: number) => {
  const t = N / G;
  let s = 0;
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++) s += pd(a, at(ac * t + x, ar * t + y), a, at(bc * t + x, br * t + y));
  return s / t / t;
};
const seam = (h: any, [hc, hr]: C, [pc, pr]: C, G: number) => {
  const p = h,
    t = N / G;
  let s = 0,
    n = 0;
  const side = (o: any, i: any) => {
    for (let k = 0; k < t; k++) {
      let b = 1;
      for (const d of [-1, 0, 1]) {
        if (k + d < 0 || k + d >= t) continue;
        b = Math.min(b, pd(h, o(k), p, i(k + d)));
      }
      s += b;
      n++;
    }
  };
  if (hr > 0)
    side(
      (k: number) => at(hc * t + k, hr * t - 1),
      (k: number) => at(pc * t + k, pr * t),
    );
  if (hr < G - 1)
    side(
      (k: number) => at(hc * t + k, (hr + 1) * t),
      (k: number) => at(pc * t + k, (pr + 1) * t - 1),
    );
  if (hc > 0)
    side(
      (k: number) => at(hc * t - 1, hr * t + k),
      (k: number) => at(pc * t, pr * t + k),
    );
  if (hc < G - 1)
    side(
      (k: number) => at((hc + 1) * t, hr * t + k),
      (k: number) => at((pc + 1) * t - 1, pr * t + k),
    );
  return s / n;
};
let st = 7;
const rnd = () => {
  st = (st + 0x6d2b79f5) >>> 0;
  let t = st;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuf = <T,>(a: T[]) => {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};
const parts: any[] = [];
let Y = 0;
for (const G of [2, 3]) {
  const pz: any[] = [];
  const cells: C[] = Array.from({ length: G * G }, (_, i) => [i % G, Math.floor(i / G)]);
  const fams = new Set<string>();
  for (const d of shuf(ds)) {
    const full = cells.filter((c) => ink(d.c, G, c) >= 0.25);
    let hit = null;
    for (const h of shuf(full)) {
      const ch: C[] = [];
      for (const f of shuf(full)) {
        if (f === h || ch.length === 3) continue;
        if ([d.c, d.g].every((m) => [h, ...ch].every((x) => diff(m, x, f, G) >= 0.12) && seam(m, h, f, G) >= 0.06))
          ch.push(f);
      }
      if (ch.length === 3) {
        hit = { d, h, ps: shuf([h, ...ch]) };
        break;
      }
    }
    if (hit) {
      pz.push(hit);
      fams.add(familyOfCardDrawing(d.id)!.id);
    }
  }
  console.log(`grid ${G}: drawings ${pz.length}, families ${fams.size}`);
  const show: any[] = [];
  const seen = new Set();
  for (const p of pz) {
    const f = familyOfCardDrawing(p.d.id)!.id;
    if (seen.has(f)) continue;
    seen.add(f);
    show.push(p);
    if (show.length === 12) break;
  }
  parts.push({
    input: Buffer.from(
      `<svg width="900" height="30"><text x="10" y="22" font-size="20" font-family="Arial">${G === 2 ? "Siatka 2 na 2 (znika ćwiartka)" : "Siatka 3 na 3 (znika jedna dziewiąta)"}</text></svg>`,
    ),
    left: 0,
    top: Y,
  });
  Y += 34;
  const S = 180;
  for (const [i, p] of show.entries()) {
    const X = (i % 4) * 330 + 10,
      yy = Y + Math.floor(i / 4) * 200;
    const b = await raw(p.d.id, p.d.path, S);
    const t = S / G;
    const o = { raw: { width: S, height: S, channels: 3 as const } };
    parts.push(
      {
        input: await sharp(b, o).extend({ top: 1, bottom: 1, left: 1, right: 1, background: "#000" }).png().toBuffer(),
        left: X,
        top: yy,
      },
      {
        input: { create: { width: t, height: t, channels: 3, background: "#ccc" } },
        left: X + 1 + p.h[0] * t,
        top: yy + 1 + p.h[1] * t,
      },
    );
    const q = G === 2 ? 56 : 56;
    for (const [k, c] of p.ps.entries())
      parts.push({
        input: await sharp(
          await sharp(b, o)
            .extract({ left: c[0] * t, top: c[1] * t, width: t, height: t })
            .png()
            .toBuffer(),
        )
          .resize(q, q)
          .extend({ top: 1, bottom: 1, left: 1, right: 1, background: "#000" })
          .png()
          .toBuffer(),
        left: X + 190 + (k % 2) * 62,
        top: yy + 20 + Math.floor(k / 2) * 70,
      });
  }
  Y += 620;
}
await sharp({ create: { width: 1320, height: Y, channels: 3, background: "#fff" } })
  .composite(parts)
  .png({ palette: true })
  .toFile("context/changes/missing-piece/latwy-siatki.png");
console.log(((performance.now() - t0) / 1000).toFixed(1) + "s");
const dm = (a: any, [ac, ar]: C, [bc, br]: C, G: number) => {
  const t = N / G;
  let s = 0;
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++) s += pd(a, at(ac * t + x, ar * t + y), a, at(bc * t + t - 1 - x, br * t + y));
  return s / t / t;
};
for (const G of [2, 3])
  for (const mir of [false, true]) {
    const cells: C[] = Array.from({ length: G * G }, (_, i) => [i % G, Math.floor(i / G)]);
    let holes = 0;
    const dr = new Set<string>(),
      fa = new Set<string>();
    for (const d of ds) {
      const full = cells.filter((c) => ink(d.c, G, c) >= 0.25);
      for (const h of full) {
        const cand = full.filter(
          (f) =>
            f !== h &&
            [d.c, d.g].every(
              (m) => diff(m, h, f, G) >= 0.12 && seam(m, h, f, G) >= 0.06 && (!mir || dm(m, h, f, G) >= 0.12),
            ),
        );
        const ok = (a: C, b: C) => [d.c, d.g].every((m) => diff(m, a, b, G) >= 0.12);
        if (
          cand.some((a, x) =>
            cand.some((b, y) => y > x && ok(a, b) && cand.some((c, z) => z > y && ok(a, c) && ok(b, c))),
          )
        ) {
          holes++;
          dr.add(d.id);
          fa.add(familyOfCardDrawing(d.id)!.id);
        }
      }
    }
    console.log(`grid ${G} mirror ${mir}: holes ${holes}, drawings ${dr.size}, families ${fa.size}`);
  }
