// Warianty księżyca z dwóch okręgów (rogi dłuższe niż dziś). Z korzenia repo:
// node --experimental-strip-types context/changes/gh555-ksztalty-ktory-nie-pasuje/moon-variants.mts
import nodePath from "node:path";
import sharp from "sharp";
type P = [number, number];
type Seg = [P, P, P];

function arc(cx: number, cy: number, r: number, a0: number, a1: number): Seg[] {
  const n = Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2) - 1e-9);
  const out: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const s = a0 + ((a1 - a0) * i) / n;
    const e = a0 + ((a1 - a0) * (i + 1)) / n;
    const k = (4 / 3) * Math.tan((e - s) / 4);
    const pt = (a: number): P => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const dr = (a: number): P => [-r * Math.sin(a), r * Math.cos(a)];
    const p0 = pt(s), p3 = pt(e), d0 = dr(s), d3 = dr(e);
    out.push([[p0[0] + k * d0[0], p0[1] + k * d0[1]], [p3[0] - k * d3[0], p3[1] - k * d3[1]], p3]);
  }
  return out;
}

/** Sierp: duży okrąg R=1 bez małego okręgu o promieniu r ze środkiem w (d, 0). Zwraca start i segmenty w pudełku 2×2. */
export function moonShape(d: number, r: number): { start: P; segs: Seg[]; width: number } {
  const x0 = (1 - r * r + d * d) / (2 * d);
  const y0 = Math.sqrt(1 - x0 * x0);
  const a = Math.atan2(y0, x0);
  const b = Math.atan2(y0, x0 - d);
  const segs = [...arc(0, 0, 1, a, 2 * Math.PI - a), ...arc(d, 0, r, 2 * Math.PI - b, b)];
  const start: P = [x0, y0];
  const pts = [start, ...segs.flat()];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = 2 / Math.max(maxX - minX, maxY - minY);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const f = (p: P): P => [(p[0] - cx) * scale, (p[1] - cy) * scale];
  return { start: f(start), segs: segs.map((s) => s.map(f) as Seg), width: ((maxX - minX) * scale) / 2 };
}

if (import.meta.main) {
  const variants = [
    { name: "E (0.45, 0.85)", d: 0.45, r: 0.85 },
    { name: "G (0.55, 0.85)", d: 0.55, r: 0.85 },
    { name: "H (0.65, 0.85)", d: 0.65, r: 0.85 },
    { name: "I (0.7, 0.8)", d: 0.7, r: 0.8 },
    { name: "J (0.8, 0.8)", d: 0.8, r: 0.8 },
  ];
  const draw = (v: (typeof variants)[number], cx: number, cy: number, size: number, fill: string, sw: number): string => {
    if (v.d === 0) {
      const h = size / 2, o = -0.95, i = -0.2, t = 0.5;
      const sh = -((0.25 * t + 0.75 * o) + t) / 2;
      const p = (x: number, y: number) => `${cx + (x + sh) * h} ${cy + y * h}`;
      return `<path d="M${p(t, -1)} C${p(o, -0.95)} ${p(o, 0.95)} ${p(t, 1)} C${p(i, 0.6)} ${p(i, -0.6)} ${p(t, -1)} Z" fill="${fill}" stroke="#111" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }
    const m = moonShape(v.d, v.r);
    const h = size / 2;
    const p = (q: P) => `${cx + q[0] * h} ${cy + q[1] * h}`;
    return `<path d="M${p(m.start)} ${m.segs.map((s) => `C${s.map(p).join(" ")}`).join(" ")} Z" fill="${fill}" stroke="#111" stroke-width="${sw}" stroke-linejoin="round"/>`;
  };
  let body = "";
  variants.forEach((v, i) => {
    const cx = 65 + i * 120;
    const w = v.d === 0 ? "54%" : `${(moonShape(v.d, v.r).width * 100).toFixed(0)}%`;
    body += `<text x="${cx - 50}" y="16" font-family="Arial" font-size="12">${v.name}</text><text x="${cx - 50}" y="32" font-family="Arial" font-size="11">grubość ${((1 + v.d - v.r) * 100).toFixed(0)}%, szer. ${w}</text>`;
    body += draw(v, cx, 95, 100, "#e4852a", 1.6) + draw(v, cx, 165, 55, "#6a3fa8", 1.2) + draw(v, cx, 225, 32, "#fff", 1.2);
    for (let r = 0; r < 3; r++) for (const c of [-1, 1]) body += draw(v, cx + c * 20, 275 + r * 24, 32, "#fff", 1.4);
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="350"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(nodePath.join(import.meta.dirname, "preview-ksiezyc.png"));
}
