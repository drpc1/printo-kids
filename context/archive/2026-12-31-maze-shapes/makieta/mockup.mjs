/* eslint-disable -- jednorazowa makieta, nie kod produktu */
// Makieta kształtów labiryntu: node context/archive/2026-12-31-maze-shapes/makieta/mockup.mjs
// Każde pole to lista boków; dwa pola z tym samym środkiem boku są sąsiadami. Dzięki temu kwadraty, sześciokąty,
// trójkąty, romby (sześciany) i pierścienie losuje jeden i ten sam algorytm.
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import sharp from "sharp";

const dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(dir, "../../../..");
const ALLEY = { 1: 21, 2: 17.2, 3: 14.6, 4: 12.6, 5: 10, 6: 6.55 };
const FIELD = { x: 10, y: 43, w: 190, h: 233 };
const S3 = Math.sqrt(3);
const f = (n) => n.toFixed(2);

function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- pola ----------
function polygon(points) {
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  const sides = points.map((p, i) => {
    const q = points[(i + 1) % points.length];
    return { mx: (p[0] + q[0]) / 2, my: (p[1] + q[1]) / 2, d: `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}` };
  });
  return { cx, cy, sides, points };
}
function squares(s) {
  const cols = Math.round(FIELD.w / s);
  const rows = Math.round(FIELD.h / s);
  const out = [];
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1)
      out.push(polygon([[c * s, r * s], [(c + 1) * s, r * s], [(c + 1) * s, (r + 1) * s], [c * s, (r + 1) * s]]));
  return out;
}
function hexCentres(s) {
  const side = s / S3;
  const cols = Math.floor(FIELD.w / s + 0.05);
  let rows = Math.floor((FIELD.h - 2 * side) / (1.5 * side)) + 1;
  if (rows % 2 === 0) rows -= 1;
  const out = [];
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols - (r % 2); c += 1) out.push([(c + 0.5 + (r % 2) / 2) * s, side + r * 1.5 * side]);
  return { side, out };
}
const corner = (x, y, side, i) => [x + side * Math.sin((i * Math.PI) / 3), y - side * Math.cos((i * Math.PI) / 3)];
function hexes(s) {
  const { side, out } = hexCentres(s);
  return out.map(([x, y]) => polygon([0, 1, 2, 3, 4, 5].map((i) => corner(x, y, side, i))));
}
function cubes(s) {
  const { side, out } = hexCentres(2 * s);
  return out.flatMap(([x, y]) =>
    [5, 1, 3].map((i) => ({ ...polygon([[x, y], corner(x, y, side, i), corner(x, y, side, i + 1), corner(x, y, side, i + 2)]), shade: { 5: "#fff", 1: "#dcdcdc", 3: "#efefef" }[i] })),
  );
}
/** Jeden duży sześcian: trzy widoczne ściany, każda z kratką n × n rombów. */
function bigCube(s) {
  const n = Math.round(FIELD.w / 2 / s); // alejka najbliższa poziomowi, różnica do 10%
  const a = FIELD.w / (n * S3);
  const [L, R, D] = [[-a * S3 / 2, -a / 2], [a * S3 / 2, -a / 2], [0, a]];
  const face = (u, v, shade) =>
    Array.from({ length: n * n }, (_, k) => {
      const at = (i, j) => [FIELD.w / 2 + i * u[0] + j * v[0], n * a + i * u[1] + j * v[1]];
      const [i, j] = [Math.floor(k / n), k % n];
      return { ...polygon([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]), shade };
    });
  return [...face(L, R, "#fff"), ...face(L, D, "#f0f0f0"), ...face(R, D, "#e0e0e0")];
}
function triangles(s) {
  const side = s * S3;
  const h = (side * S3) / 2;
  const cols = Math.floor((2 * FIELD.w) / side) - 1;
  const rows = Math.floor(FIELD.h / h);
  const out = [];
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1) {
      const x = (c * side) / 2;
      const y = r * h;
      out.push(
        (r + c) % 2 === 0
          ? polygon([[x, y + h], [x + side / 2, y], [x + side, y + h]])
          : polygon([[x, y], [x + side, y], [x + side / 2, y + h]]),
      );
    }
  return out;
}
/** Pierścienie: środek jest metą, liczba pól w pierścieniu podwaja się, gdy pole robi się za długie. */
function rings(s) {
  const R = FIELD.w / 2;
  const small = s < 10; // środek ma co najmniej 10 mm promienia, żeby zmieścić napis „Meta”
  const count = small ? Math.round((R - 10) / s) + 1 : Math.round(R / s);
  const w = small ? (R - 10) / (count - 1) : R / count;
  const inner = small ? 10 : w;
  const at = (r, a) => [R + r * Math.sin(a), R - r * Math.cos(a)];
  const arc = (r, a, b) => {
    const [p, q, m] = [at(r, a), at(r, b), at(r, (a + b) / 2)];
    return { mx: m[0], my: m[1], d: `M${f(p[0])} ${f(p[1])}A${f(r)} ${f(r)} 0 0 1 ${f(q[0])} ${f(q[1])}` };
  };
  const ray = (r, a) => {
    const [p, q, m] = [at(r, a), at(r + w, a), at(r + w / 2, a)];
    return { mx: m[0], my: m[1], d: `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}` };
  };
  const numbers = [];
  let n = 6;
  for (let k = 1; k < count; k += 1) {
    if ((2 * Math.PI * (inner + (k - 1) * w)) / w / n > 1.7) n *= 2;
    numbers.push(n);
  }
  const turn = (n2) => (2 * Math.PI) / n2;
  const off = turn(numbers.at(-1)) / 2; // start wypada na środku pola u góry
  const out = [];
  numbers.forEach((m, i) => {
    const r = inner + i * w;
    const outer = numbers[i + 1] ?? m;
    for (let j = 0; j < m; j += 1) {
      const a = j * turn(m) - off;
      const b = a + turn(m);
      const [cx, cy] = at(r + w / 2, (a + b) / 2);
      const sides = [ray(r, a), ray(r, b), arc(r, a, b)];
      for (let q = 0; q < outer / m; q += 1) sides.push(arc(r + w, a + q * turn(outer), a + (q + 1) * turn(outer)));
      out.push({ cx, cy, sides, points: [] });
    }
  });
  const m = numbers[0];
  const centre = Array.from({ length: m }, (_, j) => arc(inner, j * turn(m) - off, (j + 1) * turn(m) - off));
  out.push({ cx: R, cy: R, sides: centre, points: [], centre: true });
  return out;
}

// ---------- obrysy ----------
const OUTLINES = {
  serce: { h: 185, notch: true, inside: (x, y) => {
    const u = (x * 2 - 1) * 1.17;
    const v = 1.22 - y * 2.24;
    return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0;
  } },
  dom: { h: 225, inside: (x, y) => (y < 0.42 ? Math.abs(x - 0.5) <= Math.min(0.4, 0.04 + (y / 0.42) * 0.47) : x > 0.1 && x < 0.9) },
  kolo: { h: 190, inside: (x, y) => (x - 0.5) ** 2 + (y - 0.5) ** 2 <= 0.25 },
};

function build(cellsOf, alley, outline) {
  let cells = cellsOf(alley);
  if (outline) {
    const w = Math.max(...cells.flatMap((c) => c.points.map((p) => p[0])));
    cells = cells.filter((c) => c.cy <= outline.h && outline.inside(c.cx / w, c.cy / outline.h));
    if (outline.notch) {
      const off = (c) => Math.abs(c.cx - w / 2);
      cells = cells.filter((c) => off(c) > 18 || c.cy > 20);
      for (const pick of [Math.min, Math.max]) {
        for (;;) {
          const middle = cells.filter((c) => off(c) < alley * 0.6);
          const y = pick(...middle.map((c) => c.cy));
          const row = middle.filter((c) => Math.abs(c.cy - y) < 0.5);
          if (row.length === 1) break;
          cells = cells.filter((c) => !row.includes(c));
        }
      }
    }
  }
  const bySide = new Map();
  const key = (s) => `${Math.round(s.mx * 10)},${Math.round(s.my * 10)}`;
  // Zaokrąglenie może rozdzielić ten sam bok, więc szukamy też w kratkach obok.
  const find = (s) => {
    const [a, b] = key(s).split(",").map(Number);
    for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) {
      const hit = bySide.get(`${a + i},${b + j}`);
      if (hit) return hit;
    }
    return null;
  };
  cells.forEach((cell, i) => cell.sides.forEach((side) => {
    const hit = find(side);
    if (hit) hit.cells.push(i);
    else bySide.set(key(side), { ...side, cells: [i] });
  }));
  const walls = [...bySide.values()];
  const next = cells.map(() => []);
  walls.forEach((wall, w) => {
    if (wall.cells.length > 2) throw new Error("bok trzech pól");
    if (wall.cells.length === 2) {
      const [a, b] = wall.cells;
      next[a].push({ to: b, w });
      next[b].push({ to: a, w });
    }
  });
  return { cells, walls, next };
}

// ---------- losowanie ----------
function carve(grid, kruskal, random) {
  const open = new Set();
  const centre = grid.cells.findIndex((c) => c.centre);
  if (kruskal) {
    const parent = grid.cells.map((_, i) => i);
    const top = (i) => (parent[i] === i ? i : (parent[i] = top(parent[i])));
    const edges = grid.walls.flatMap((wall, w) => (wall.cells.length === 2 ? [{ w, order: random() }] : []));
    for (const { w } of edges.sort((a, b) => a.order - b.order)) {
      const [a, b] = grid.walls[w].cells.map(top);
      if (a !== b) { parent[a] = b; open.add(w); }
    }
    return open;
  }
  const seen = new Set(centre >= 0 ? [centre] : []);
  const first = Math.floor(random() * (grid.cells.length - (centre >= 0 ? 1 : 0)));
  const stack = [first];
  seen.add(first);
  while (stack.length > 0) {
    const options = grid.next[stack.at(-1)].filter((n) => !seen.has(n.to));
    if (options.length === 0) { stack.pop(); continue; }
    const pick = options[Math.floor(random() * options.length)];
    open.add(pick.w);
    seen.add(pick.to);
    stack.push(pick.to);
  }
  if (centre >= 0) open.add(grid.next[centre][Math.floor(random() * grid.next[centre].length)].w);
  return open;
}
/** Kontrola: wszystkie pola osiągalne i dokładnie n−1 przejść, czyli drzewo: jedna droga między startem a metą. */
function solve(grid, open, from, to) {
  const parent = new Map([[from, -1]]);
  const queue = [from];
  for (const c of queue) for (const n of grid.next[c]) if (open.has(n.w) && !parent.has(n.to)) { parent.set(n.to, c); queue.push(n.to); }
  if (parent.size !== grid.cells.length || open.size !== grid.cells.length - 1) throw new Error("to nie jest drzewo");
  const route = [];
  for (let c = to; c !== -1; c = parent.get(c)) route.push(c);
  const on = new Set(route);
  const depth = (c, prev) => 1 + Math.max(0, ...grid.next[c].filter((n) => open.has(n.w) && n.to !== prev).map((n) => depth(n.to, c)));
  let deep = 0;
  for (const c of route) for (const n of grid.next[c]) if (open.has(n.w) && !on.has(n.to) && depth(n.to, c) >= 5) deep += 1;
  return { route: route.reverse(), deep };
}
function endsOf(grid, finish) {
  const xs = grid.cells.map((c) => c.cx);
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  const width = Math.max(...xs) - Math.min(...xs);
  const [ups, downs] = [new Set(), new Set()];
  for (const w of grid.walls) {
    if (w.cells.length !== 1) continue;
    const i = w.cells[0];
    if (w.my < grid.cells[i].cy - 0.5) ups.add(i);
    if (w.my > grid.cells[i].cy + 0.5) downs.add(i);
  }
  const outer = (i, up) => (up ? ups : downs).has(i);
  const ids = grid.cells.map((_, i) => i);
  const tops = ids.filter((i) => outer(i, true));
  const near = Math.min(...tops.map((i) => Math.abs(grid.cells[i].cx - mid)));
  const start = tops.filter((i) => Math.abs(grid.cells[i].cx - mid) < near + 0.5).sort((a, b) => grid.cells[a].cy - grid.cells[b].cy)[0];
  const centre = grid.cells.findIndex((c) => c.centre);
  if (centre >= 0) return { start, finishes: [centre] };
  const low = Math.max(...grid.cells.map((c) => c.cy));
  const bottoms = ids.filter((i) => outer(i, false) && grid.cells[i].cy > low - 5);
  if (finish === "dol") return { start, finishes: bottoms };
  const far = bottoms.filter((i) => finish === "czubek" ? Math.abs(grid.cells[i].cx - mid) < 1 : Math.abs(grid.cells[i].cx - mid) > width * 0.15);
  return { start, finishes: far };
}
const grids = new Map();
function make(v, seed) {
  const random = rng(seed);
  if (!grids.has(v.name)) {
    const grid = build(v.cells, ALLEY[v.level], v.outline && OUTLINES[v.outline]);
    grids.set(v.name, { grid, ...endsOf(grid, v.finish) });
  }
  const { grid, start, finishes } = grids.get(v.name);
  let best = null;
  for (let k = 0; k < 20; k += 1) {
    const end = finishes[Math.floor(random() * finishes.length)];
    const open = carve(grid, v.level === 1, random);
    const result = solve(grid, open, start, end);
    if (!best || result.deep > best.deep) best = { ...result, open, start, end };
  }
  return { ...grid, ...best };
}

// ---------- kartka ----------
async function sheet(v, maze, mark) {
  const xs = maze.walls.flatMap((w) => [...w.d.matchAll(/[ML](\S+) ([\d.-]+)/g)].map((m) => [+m[1], +m[2]]));
  const box = [0, 1].map((k) => [Math.min(...xs.map((p) => p[k])), Math.max(...xs.map((p) => p[k]))]);
  const dx = 105 - (box[0][0] + box[0][1]) / 2;
  const dy = FIELD.y + Math.max(0, (FIELD.h - (box[1][1] - box[1][0])) / 2) - box[1][0];
  const { start, end, cells } = maze;
  const gone = (w, i) => {
    if (maze.open.has(i)) return true;
    if (w.cells.length !== 1) return false;
    const c = cells[w.cells[0]];
    return (w.cells[0] === start && w.my < c.cy - 0.5) || (w.cells[0] === end && !c.centre && w.my > c.cy + 0.5);
  };
  const lines = maze.walls.filter((w, i) => !gone(w, i)).map((w) => w.d).join("");
  const edge = (i, up) => {
    const own = maze.walls.filter((w) => w.cells.length === 1 && w.cells[0] === i).map((w) => w.my);
    return up ? Math.min(...own) : Math.max(...own);
  };
  const s = cells[start];
  const e = cells[end];
  const label = e.centre ? e.cy + 0.5 : edge(end, false) + 6.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>
<g transform="translate(${f(dx)} ${f(dy)})"><image href="${mark}" x="${f(s.cx - 15)}" y="${f(edge(start, true) - 31.5)}" width="30" height="30"/>
${v.shaded ? cells.map((c) => `<path fill="${v.edges ? "#fff" : c.shade}" ${v.edges ? `stroke="#9a9a9a" stroke-width="0.2"` : ""} d="M${c.points.map((p) => p.map(f).join(" ")).join("L")}Z"/>`).join("") : ""}<path d="${lines}" fill="none" stroke="#000" stroke-width="${v.wall ?? 0.65}" stroke-linecap="round"/>
<text x="${f(e.cx)}" y="${f(label)}" font-family="Arial, sans-serif" font-size="7" text-anchor="middle" dominant-baseline="middle">Meta</text></g></svg>`;
}

const V = (name, level, cells, outline, finish) => ({ name, level, cells, outline, finish });
export const variants = [
  V("kwadraty-p3-dzis", 3, squares),
  V("szesciokaty-p1", 1, hexes), V("szesciokaty-p2", 2, hexes), V("szesciokaty-p3", 3, hexes), V("szesciokaty-p5", 5, hexes),
  V("szesciany-p3", 3, cubes), V("szesciany-p5", 5, cubes), { ...V("szesciany-cienie-p3", 3, cubes), shaded: true },
  V("trojkaty-p3", 3, triangles), V("trojkaty-p5", 5, triangles),
  V("pierscienie-p2", 2, rings), V("pierscienie-p3", 3, rings), V("pierscienie-p5", 5, rings),
  V("serce-kwadraty-p2", 2, squares, "serce", "czubek"), V("serce-kwadraty-p3", 3, squares, "serce", "czubek"), V("serce-kwadraty-p5", 5, squares, "serce", "czubek"),
  V("serce-szesciokaty-p3", 3, hexes, "serce", "czubek"), V("serce-szesciokaty-p5", 5, hexes, "serce", "czubek"),
  V("dom-kwadraty-p3", 3, squares, "dom"), V("dom-kwadraty-p5", 5, squares, "dom"),
  ...[1, 4, 6].flatMap((n) => [V(`pierscienie-p${n}`, n, rings), V(`serce-szesciokaty-p${n}`, n, hexes, "serce", "czubek")]),
  V("serce-szesciokaty-p2", 2, hexes, "serce", "czubek"), V("szesciokaty-p4", 4, hexes), V("szesciokaty-p6", 6, hexes),
  V("kwadraty-p4-dzis", 4, squares), V("kwadraty-p6-dzis", 6, squares), V("kwadraty-p2-dzis", 2, squares), V("kwadraty-p5-dzis", 5, squares), V("kwadraty-p1-dzis", 1, squares),
];

for (const n of [1, 2, 3, 4, 5, 6]) {
  variants.push({ ...V(`szescian-duzy-p${n}`, n, bigCube, undefined, "dol"), shaded: true });
  variants.push({ ...V(`szesciany-male-p${n}`, n, cubes), shaded: true, wall: n === 6 ? 0.9 : 1.3 });
  variants.push({ ...V(`szesciany-krawedzie-p${n}`, n, cubes), shaded: true, edges: true, wall: 1.3 });
}
const marks = ["kot", "rakieta", "pies", "robot"];
const png = await Promise.all(marks.map(async (m) => `data:image/png;base64,${(await sharp(resolve(root, `public/characters/${m}.webp`)).resize(500).png().toBuffer()).toString("base64")}`));
const median = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
// stats | render; drugi argument: tylko warianty, których nazwa pasuje do wyrażenia
const mode = process.argv[2];
const only = new RegExp(process.argv[3] ?? "");
for (const [i, v] of variants.entries()) {
  if (!only.test(v.name)) continue;
  if (mode !== "render") {
  const sample = Array.from({ length: 100 }, (_, k) => make(v, 1000 + k));
  const thin = sample[0].next.filter((n) => n.length === 1).length;
  console.log(v.name.padEnd(24), `pól ${sample[0].cells.length}`.padEnd(9), `droga ${median(sample.map((m) => m.route.length))}`.padEnd(10), `głębokie odnogi ${median(sample.map((m) => m.deep))}`, thin ? `pola z jednym sąsiadem ${thin}` : "");
  }
  if (mode === "stats") continue;
  const svg = await sheet(v, make(v, 7 + i), png[i % 4]);
  await sharp(Buffer.from(svg), { density: 150 }).resize(1240).flatten({ background: "#fff" }).png().toFile(resolve(dir, `${v.name}.png`));
}
async function board(out, names) {
  if (mode === "stats" || !names.some((n) => only.test(n))) return;
  const W = 480;
  const H = Math.round((W * 297) / 210);
  const cols = Math.min(4, names.length);
  await sharp({ create: { width: cols * (W + 10) - 10, height: Math.ceil(names.length / cols) * (H + 10) - 10, channels: 3, background: "#888" } })
    .composite(await Promise.all(names.map(async (n, i) => ({ input: await sharp(resolve(dir, `${n}.png`)).resize(W, H).toBuffer(), left: (i % cols) * (W + 10), top: Math.floor(i / cols) * (H + 10) }))))
    .png().toFile(resolve(dir, `${out}.png`));
}
await board("podglad-pola", ["szesciokaty-p1", "szesciokaty-p3", "szesciokaty-p5", "szesciany-p3", "szesciany-p5", "trojkaty-p3", "trojkaty-p5", "szesciany-cienie-p3"]);
await board("podglad-obrysy", ["pierscienie-p2", "pierscienie-p3", "pierscienie-p5", "serce-kwadraty-p2", "serce-kwadraty-p3", "serce-kwadraty-p5", "serce-szesciokaty-p3", "serce-szesciokaty-p5"]);
await board("podglad-poziomy", ["pierscienie-p1", "pierscienie-p4", "pierscienie-p6", "szesciokaty-p6", "serce-szesciokaty-p1", "serce-szesciokaty-p2", "serce-szesciokaty-p4", "serce-szesciokaty-p6"]);
await board("podglad-szesciany", ["szescian-duzy-p2", "szescian-duzy-p3", "szescian-duzy-p5", "szescian-duzy-p6", "szesciany-male-p2", "szesciany-male-p3", "szesciany-male-p5", "szesciany-male-p6"]);
await board("podglad-dom", ["dom-kwadraty-p3", "dom-kwadraty-p5", "szesciokaty-p2", "kwadraty-p3-dzis"]);
