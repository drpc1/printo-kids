// Builds shapes-colored.json and shapes.json (GH 555, point A): 13 candidate dictation shapes for Jedzenie and Kształty.
// Run: node --experimental-strip-types context/changes/gh555-dyktando-ksztalty/build-shapes.mts
// Food is redrawn from the user's Gemini sheet (gemini-jedzenie.jpg), the shapes are drawn from scratch. Every picture is
// built from geometric primitives on a canvas (polygons, ellipses, tapered strokes), cleaned (one piece, no corner touch
// between cells) and cropped to its bounding box. Rows use the crayon letters r g y b o s k n; "." is empty.
// A level that is not drawn is simply missing from `levels`. Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

interface Shape {
  name: string;
  categories: string[];
  levels: Record<string, { rows: string[] }>;
}
type G = string[][];
type Pt = [number, number];
type Level = "lat5" | "lat6" | "lat7";
const LEVELS: Level[] = ["lat5", "lat6", "lat7"];
/** Canvas (columns, rows) per level: the widest drawing and the tallest the card grid takes with a free ring. */
const CANVAS: Record<Level, Pt> = { lat5: [8, 12], lat6: [12, 15], lat7: [18, 23] };

const mk = ([w, h]: Pt): G => Array.from({ length: h }, () => Array.from({ length: w }, () => "."));
const inPoly = (x: number, y: number, pts: Pt[]): boolean => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
/** Paints every cell whose center satisfies `test`. */
const paint = (g: G, test: (x: number, y: number) => boolean, letter: string): void => {
  g.forEach((row, r) => {
    row.forEach((_, c) => {
      if (test(c + 0.5, r + 0.5)) g[r][c] = letter;
    });
  });
};
const poly = (g: G, pts: Pt[], letter: string): void => paint(g, (x, y) => inPoly(x, y, pts), letter);
const ell = (g: G, cx: number, cy: number, rx: number, ry: number, letter: string, angle = 0): void => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  paint(
    g,
    (x, y) => {
      const dx = x - cx;
      const dy = y - cy;
      const u = dx * cos + dy * sin;
      const v = -dx * sin + dy * cos;
      return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
    },
    letter,
  );
};
const bez = (a: Pt, b: Pt, c: Pt, t: number): Pt => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t ** 2 * c[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t ** 2 * c[1],
];
/** A curved stroke along a quadratic curve, thick in the middle (`maxT`) and `minR` thick at both ends. */
const stroke = (g: G, a: Pt, b: Pt, c: Pt, maxT: number, minR: number, letter: string): void => {
  for (let i = 0; i <= 80; i += 1) {
    const t = i / 80;
    const [x, y] = bez(a, b, c, t);
    const radius = Math.max(minR, (maxT / 2) * Math.sin(Math.PI * t) ** 0.5);
    ell(g, x, y, radius, radius, letter);
  }
};
/** A thick arc of an ellipse from angle a0 to a1 (degrees, counter-clockwise on screen), `maxT` thick in the middle. */
const arc = (g: G, cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, maxT: number, minR: number, letter: string): void => {
  for (let i = 0; i <= 80; i += 1) {
    const t = i / 80;
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const radius = Math.max(minR, (maxT / 2) * Math.sin(Math.PI * t) ** 0.35);
    ell(g, cx + rx * Math.cos(a), cy - ry * Math.sin(a), radius, radius, letter);
  }
};
/** A straight stroke whose radius changes linearly from `ra` to `rb`. */
const taper = (g: G, a: Pt, b: Pt, ra: number, rb: number, letter: string): void => {
  for (let i = 0; i <= 60; i += 1) {
    const t = i / 60;
    const radius = ra + (rb - ra) * t;
    ell(g, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, radius, radius, letter);
  }
};
const put = (g: G, cells: [number, number][], letter: string, only?: string): void => {
  for (const [c, r] of cells) {
    if (g[r]?.[c] !== undefined && (only === undefined || g[r][c] === only)) g[r][c] = letter;
  }
};
const filled = (g: G, c: number, r: number): boolean => (g[r]?.[c] ?? ".") !== ".";

/** Fills the cells that join two cells touching only by a corner and drops everything but the biggest piece. */
function clean(g: G): void {
  for (let again = true; again; ) {
    again = false;
    g.forEach((row, r) => {
      row.forEach((letter, c) => {
        if (letter === ".") return;
        for (const side of [-1, 1]) {
          if (filled(g, c + side, r + 1) && !filled(g, c + side, r) && !filled(g, c, r + 1)) {
            g[r][c + side] = letter;
            again = true;
          }
        }
      });
    });
  }
  const seen = new Set<string>();
  let best: string[] = [];
  g.forEach((row, r) => {
    row.forEach((letter, c) => {
      if (letter === "." || seen.has(`${c},${r}`)) return;
      const piece = [`${c},${r}`];
      seen.add(`${c},${r}`);
      for (let i = 0; i < piece.length; i += 1) {
        const [pc, pr] = piece[i].split(",").map(Number);
        for (const [nc, nr] of [
          [pc + 1, pr],
          [pc - 1, pr],
          [pc, pr + 1],
          [pc, pr - 1],
        ]) {
          if (filled(g, nc, nr) && !seen.has(`${nc},${nr}`)) {
            seen.add(`${nc},${nr}`);
            piece.push(`${nc},${nr}`);
          }
        }
      }
      if (piece.length > best.length) best = piece;
    });
  });
  const keep = new Set(best);
  g.forEach((row, r) => {
    row.forEach((_, c) => {
      if (!keep.has(`${c},${r}`)) g[r][c] = ".";
    });
  });
}

/** Rows cropped to the bounding box. */
function crop(g: G): string[] {
  const rows = g.map((row) => row.join(""));
  const used = rows.map((row, i) => (/[^.]/.test(row) ? i : -1)).filter((i) => i >= 0);
  const cols = [...Array(rows[0].length).keys()].filter((c) => rows.some((row) => row[c] !== "."));
  return rows
    .slice(used[0], used[used.length - 1] + 1)
    .map((row) => row.slice(cols[0], cols[cols.length - 1] + 1));
}

type Drawer = (g: G, level: Level) => void;
/** Draws the shape on a canvas of every level; a level in `skip` is left out. */
function build(draw: Drawer, skip: Level[] = []): Record<string, { rows: string[] }> {
  const levels: Record<string, { rows: string[] }> = {};
  for (const level of LEVELS) {
    if (skip.includes(level)) continue;
    const g = mk(CANVAS[level]);
    draw(g, level);
    clean(g);
    levels[level] = { rows: crop(g) };
  }
  return levels;
}
const pick = <T,>(level: Level, a: T, b: T, c: T): T => (level === "lat5" ? a : level === "lat6" ? b : c);

const shapes: Record<string, Shape> = {};

// Banana: tip with a brown stem at the top right, small brown tip at the bottom left, curve opens to the upper left.
shapes.banan = {
  name: "banan",
  categories: ["jedzenie"],
  levels: build((g, level) => {
    const [a, b, c, t] = pick<[Pt, Pt, Pt, number]>(
      level,
      [[0.4, 8.6], [5.8, 11.6], [7.5, 0.4], 3.4],
      [[0.6, 11], [8, 15.4], [11.3, 0.4], 4.6],
      [[0.8, 15.5], [11.5, 24], [17, 0.6], 6.6],
    );
    stroke(g, a, b, c, t, 0.9, "y");
    // Brown stem on the top rows and a small brown tip on the leftmost columns.
    const top = g.findIndex((row) => row.some((x) => x !== "."));
    for (let r = top; r < top + pick(level, 1, 2, 3); r += 1) {
      g[r].forEach((letter, col) => {
        if (letter !== ".") g[r][col] = "n";
      });
    }
    const left = g[0].findIndex((_, col) => g.some((row) => row[col] !== "."));
    for (let col = left; col < left + pick(level, 1, 2, 3); col += 1) {
      g.forEach((row, r) => {
        if (row[col] !== "." && r > g.length / 2) row[col] = "n";
      });
    }
  }),
};

// Pizza slice: a straight vertical left wall, the point to the right, brown crust along the upper right edge, red
// pepperoni and green peppers.
shapes.pizza = {
  name: "kawałek pizzy",
  categories: ["jedzenie"],
  levels: build((g, level) => {
    const [h, tip, crust] = pick<[number, Pt, number]>(level, [9, [7.9, 5.4], 1.3], [12, [11.9, 7.4], 1.7], [18, [17.9, 11], 2.3]);
    const e1: Pt = [0.1, 0.1];
    poly(g, [e1, tip, [0.1, h - 0.1]], "y");
    paint(
      g,
      (x, y) => {
        const dx = tip[0] - e1[0];
        const dy = tip[1] - e1[1];
        const t = Math.max(0, Math.min(1, ((x - e1[0]) * dx + (y - e1[1]) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(x - e1[0] - t * dx, y - e1[1] - t * dy) <= crust && g[Math.floor(y)]?.[Math.floor(x)] === "y";
      },
      "n",
    );
    if (level === "lat5") {
      put(g, [[2, 4], [1, 6], [4, 5]], "r", "y");
      put(g, [[2, 7]], "g", "y");
    } else if (level === "lat6") {
      put(g, [[2, 5], [3, 6], [2, 9], [7, 7], [5, 9]], "r", "y");
      put(g, [[5, 5], [3, 8], [7, 8]], "g", "y");
    } else {
      put(g, [[2, 7], [3, 7], [2, 8], [3, 8]], "r", "y");
      put(g, [[7, 9], [8, 9], [7, 10], [8, 10]], "r", "y");
      put(g, [[3, 13], [4, 13], [3, 14], [4, 14]], "r", "y");
      put(g, [[11, 11], [12, 11]], "r", "y");
      put(g, [[6, 6], [2, 11], [10, 9], [7, 13], [13, 12]], "g", "y");
      put(g, [[8, 14]], "k", "y");
    }
  }),
};

// Croissant: a fat arch with the tips pointing down. Symmetric left to right (the one shape the check lets be).
shapes.rogalik = {
  name: "rogalik",
  categories: ["jedzenie"],
  levels: build((g, level) => {
    const [cx, cy, rx, ry, a0, a1, t, r] = pick<[number, number, number, number, number, number, number, number]>(
      level,
      [4, 6, 2.8, 3.3, 208, -28, 3.8, 1],
      [6, 8.4, 4.2, 4.8, 210, -30, 5.2, 1.3],
      [9, 12, 6.4, 7.4, 212, -32, 7.8, 1.9],
    );
    arc(g, cx, cy, rx, ry, a0, a1, t, r, "o");
    // Darker seams between the segments, radial cuts across the arch.
    const seams = pick<number[]>(level, [], [160, 125, 90, 55, 20], [165, 140, 115, 90, 65, 40, 15]);
    for (const seam of seams) {
      const rad = (seam * Math.PI) / 180;
      paint(
        g,
        (x, y) => {
          const dx = x - cx;
          const dy = cy - y;
          return Math.abs(Math.atan2(dy / ry, dx / rx) - rad) < pick(level, 0.1, 0.09, 0.07) && g[Math.floor(y)]?.[Math.floor(x)] === "o";
        },
        "n",
      );
    }
  }),
};

// Hot dog lying diagonally: a bun, a sausage that sticks out at both ends (more at the upper right) and mustard.
shapes["hot-dog"] = {
  name: "hot dog",
  categories: ["jedzenie"],
  levels: build((g, level) => {
    const [a, b, rb, rs, off, ext] = pick<[Pt, Pt, number, number, number, number]>(
      level,
      [[1.8, 8.2], [6.2, 3.6], 1.7, 1.1, 0.9, 0.9],
      [[2.4, 12], [9.4, 5], 2.4, 1.5, 1.2, 1.4],
      [[3.4, 18.4], [14, 6.6], 3.5, 2.2, 1.8, 2.2],
    );
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const n: Pt = [d[1], -d[0]];
    taper(g, a, b, rb, rb, "o");
    const sa: Pt = [a[0] - d[0] * (ext * 0.5) + n[0] * off, a[1] - d[1] * (ext * 0.5) + n[1] * off];
    const sb: Pt = [b[0] + d[0] * ext + n[0] * off, b[1] + d[1] * ext + n[1] * off];
    taper(g, sa, sb, rs, rs, "r");
    // Mustard: every other cell along the axis of the sausage.
    paint(
      g,
      (x, y) => {
        const t = ((x - sa[0]) * (sb[0] - sa[0]) + (y - sa[1]) * (sb[1] - sa[1])) / ((sb[0] - sa[0]) ** 2 + (sb[1] - sa[1]) ** 2);
        const dist = Math.abs((x - sa[0]) * (sb[1] - sa[1]) - (y - sa[1]) * (sb[0] - sa[0])) / Math.hypot(sb[0] - sa[0], sb[1] - sa[1]);
        return g[Math.floor(y)]?.[Math.floor(x)] === "r" && t > 0.12 && t < 0.88 && dist < pick(level, 0.4, 0.55, 0.8) && (Math.floor(x) + Math.floor(y)) % 2 === 0;
      },
      "y",
    );
  }),
};

// Corn: yellow cob with two green husk leaves wrapped around it. The right leaf is lower and shorter, so it is not symmetric.
shapes.kukurydza = {
  name: "kukurydza",
  categories: ["jedzenie"],
  levels: build((g, level) => {
    const [w, h] = pick<Pt>(level, [7.8, 11.8], [11.8, 14.8], [17.8, 22.8]);
    const cx = w / 2 + 0.1;
    const x = (f: number): number => 0.1 + f * w;
    const y = (f: number): number => 0.1 + f * h;
    poly(g, [[cx, y(1)], [x(0.2), y(0.84)], [x(0.0), y(0.42)], [x(0.3), y(0.6)], [cx, y(0.5)]], "g");
    poly(g, [[cx, y(1)], [x(0.8), y(0.84)], [x(1), y(0.55)], [x(0.7), y(0.66)], [cx, y(0.5)]], "g");
    ell(g, cx, y(0.33), 0.25 * w, 0.33 * h, "y");
    // Kernel rows.
    paint(g, (px, py) => g[Math.floor(py)]?.[Math.floor(px)] === "y" && Math.floor(py) % 2 === 1 && Math.floor(px) % 2 === 0 && level !== "lat5", "o");
  }, ["lat5"]),
};

// Watermelon slice: flat top edge on one row, red flesh, green rind along the curve, black seeds. The right side of the
// rind reaches one cell lower than the left, which is what makes it not symmetric.
shapes.arbuz = {
  name: "kawałek arbuza",
  categories: ["jedzenie"],
  levels: build((g, level) => {
    const [rx, ry, rind] = pick<[number, number, number]>(level, [3.9, 6.2, 1.1], [5.9, 8.4, 1.5], [8.9, 12.4, 2.1]);
    const cx = rx + 0.1;
    const cy = 1.3;
    paint(g, (px, py) => ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1 && py >= cy, "g");
    paint(
      g,
      (px, py) => g[Math.floor(py)]?.[Math.floor(px)] === "g" && ((px - cx) / (rx - rind)) ** 2 + ((py - cy) / (ry - rind)) ** 2 <= 1,
      "r",
    );
    const right = g[0].length - 1 - [...g[0]].reverse().findIndex((_, i) => g.some((row) => row[g[0].length - 1 - i] !== "."));
    const lowest = g.map((row) => row[right]).lastIndexOf("g");
    if (lowest >= 0 && g[lowest + 1][right] === ".") g[lowest + 1][right] = "g";
    if (level === "lat5") {
      put(g, [[3, 4], [5, 3]], "k", "r");
    } else if (level === "lat6") {
      put(g, [[3, 3], [6, 3], [4, 5], [8, 4]], "k", "r");
    } else {
      put(g, [[4, 5], [8, 4], [12, 5], [6, 8], [10, 8], [14, 7], [8, 11]], "k", "r");
    }
  }),
};

// Ice cream cone: waffle cone with two scoops, the right one lower, and a cherry that is not in the middle.
shapes["rozek-z-lodami"] = {
  name: "rożek z lodami",
  categories: ["jedzenie"],
  levels: build((g, level) => {
    if (level === "lat5") {
      poly(g, [[1, 5.6], [6.4, 5.6], [3.7, 11.8]], "o");
      ell(g, 3.2, 4, 2.6, 2.1, "y");
      ell(g, 4.9, 4.3, 1.7, 1.7, "r");
      put(g, [[3, 7], [4, 8]], "n", "o");
    } else if (level === "lat6") {
      poly(g, [[1.4, 7.4], [9.4, 7.4], [5.4, 14.7]], "o");
      ell(g, 4.4, 5.3, 3.5, 2.9, "y");
      ell(g, 7.6, 5.8, 2.6, 2.4, "r");
      put(g, [[6, 1], [7, 0], [6, 0]], "r");
      put(g, [[3, 9], [5, 9], [4, 11], [6, 11], [5, 13]], "n", "o");
    } else {
      poly(g, [[2, 10.6], [14, 10.6], [8, 22.7]], "o");
      ell(g, 6.8, 7.8, 5.2, 4.4, "y");
      ell(g, 11.6, 8.6, 4, 3.8, "r");
      ell(g, 9.2, 2, 1.7, 1.7, "r");
      put(g, [[8, 0]], "g");
      put(g, [[4, 12], [6, 12], [8, 12], [10, 12], [5, 14], [7, 14], [9, 14], [6, 16], [8, 16], [7, 18], [8, 20]], "n", "o");
    }
  }),
};

// Lightning bolt: yellow, with an orange lower tip.
shapes.blyskawica = {
  name: "błyskawica",
  categories: ["ksztalty"],
  levels: build((g, level) => {
    const [w, h] = pick<Pt>(level, [7.8, 11.8], [11.8, 14.8], [17.8, 22.8]);
    const pts: Pt[] = [
      [0.55, 0],
      [0.1, 0.58],
      [0.42, 0.58],
      [0.3, 1],
      [0.92, 0.38],
      [0.58, 0.38],
      [0.86, 0],
    ].map(([x, y]) => [0.1 + x * w, 0.1 + y * h]);
    poly(g, pts, "y");
    paint(g, (x, y) => y > 0.1 + h * 0.74 && g[Math.floor(y)]?.[Math.floor(x)] === "y", "o");
  }),
};

// Arrow pointing right: blue shaft, red head. Mirrored it points left, which is another outline.
shapes.strzalka = {
  name: "strzałka",
  categories: ["ksztalty"],
  levels: build((g, level) => {
    const [len, half, head, shaft] = pick<[number, number, number, number]>(
      level,
      [8, 3, 3.2, 1.7],
      [12, 4.4, 4.6, 2.2],
      [18, 6.6, 7, 3.4],
    );
    const cy = half + 0.5;
    poly(g, [[0, cy - shaft / 2], [len - head, cy - shaft / 2], [len - head, cy + shaft / 2], [0, cy + shaft / 2]], "b");
    poly(g, [[len - head - 0.4, cy - half], [len, cy], [len - head - 0.4, cy + half]], "r");
  }),
};

// Puzzle piece, drawn by hand: a square with a round knob on top and a round knob on the right, and a round notch in
// the left side and in the bottom edge. The knob on the right (with the notch on the left, in the same place) is what
// makes it not symmetric left to right. Easy (8 columns) is too small for four of them and is left out.
shapes.puzzel = {
  name: "element puzzla",
  categories: ["ksztalty"],
  levels: {
    lat6: {
      rows: [
        "..gg........",
        ".gggg.......",
        ".gggg.......",
        "..gg........",
        "gggggggg....",
        "g..ggggg..gg",
        "....gggggggg",
        "g..ggggggggg",
        "gggg...g..gg",
        "gggg...g....",
        "ggggg.gg....",
        "ggggg.gg...."
],
    },
    lat7: {
      rows: [
        "....ggg...........",
        "...ggggg..........",
        "...ggggg..........",
        "...ggggg..........",
        "....ggg...........",
        "....ggg...........",
        "....ggg...........",
        "gggggggggggg......",
        "gggggggggggg......",
        "gg...ggggggg...gg.",
        "......gggggg..gggg",
        "......gggggggggggg",
        "......gggggggggggg",
        "gg...ggggggg..gggg",
        "ggggggg...gg...gg.",
        "gggggg.....g......",
        "gggggg.....g......",
        "ggggggg...gg......",
        "ggggggg...gg......"
],
    },
  },
};

// Boomerang: a fat V that opens to the right, the lower arm longer than the upper one. Mirrored it opens the other way.
shapes.bumerang = {
  name: "bumerang",
  categories: ["ksztalty"],
  levels: build((g, level) => {
    const [a, b, c, t, r] = pick<[Pt, Pt, Pt, number, number]>(
      level,
      [[7, 0.8], [-2, 5], [6.2, 10.6], 3.2, 0.9],
      [[11, 1.2], [-3.5, 7.5], [9.6, 14.2], 4.2, 1.3],
      [[17, 1.4], [-6, 11], [14.6, 21.8], 6.4, 1.9],
    );
    stroke(g, a, b, c, t, r, "o");
    for (const end of [a, c]) {
      paint(g, (x, y) => Math.hypot(x - end[0], y - end[1]) < r * 1.7 && g[Math.floor(y)]?.[Math.floor(x)] === "o", "r");
    }
  }),
};

// Speech bubble: a rounded bubble with three dots and a tail at the bottom left.
shapes.dymek = {
  name: "dymek mowy",
  categories: ["ksztalty"],
  levels: build((g, level) => {
    if (level === "lat5") {
      ell(g, 3.8, 3.4, 3.8, 3, "b");
      poly(g, [[1, 5.5], [3.6, 5.5], [0.4, 8.8]], "b");
    } else if (level === "lat6") {
      ell(g, 6, 4.4, 5.9, 4.3, "b");
      poly(g, [[1.8, 7.4], [5.6, 8], [1, 12.4]], "b");
      put(g, [[3, 4], [6, 4], [9, 4]], ".");
    } else {
      ell(g, 9, 6.6, 8.9, 6.4, "b");
      poly(g, [[2.4, 11], [8.4, 12], [1.4, 18.6]], "b");
      put(g, [[5, 6], [6, 6], [8, 6], [9, 6], [11, 6], [12, 6]], ".");
      put(g, [[5, 7], [6, 7], [8, 7], [9, 7], [11, 7], [12, 7]], ".");
    }
  }),
};

// Leaf: a pointed leaf leaning to the upper right with a stem at the lower left and a light vein.
shapes.lisc = {
  name: "liść",
  categories: ["ksztalty"],
  levels: build((g, level) => {
    const [base, tip, bulgeA, bulgeB, stem] = pick<[Pt, Pt, number, number, number]>(
      level,
      [[1.6, 9.6], [7.2, 0.8], 3.2, 2.2, 1.3],
      [[2.2, 13], [11, 0.8], 4.8, 3.2, 1.8],
      [[3.2, 20], [17, 0.8], 7.4, 5, 2.6],
    );
    const mid: Pt = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2];
    const dx = tip[0] - base[0];
    const dy = tip[1] - base[1];
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const c1: Pt = [mid[0] + nx * bulgeA * 2, mid[1] + ny * bulgeA * 2];
    const c2: Pt = [mid[0] - nx * bulgeB * 2, mid[1] - ny * bulgeB * 2];
    const pts: Pt[] = [];
    for (let i = 0; i <= 30; i += 1) pts.push(bez(base, c1, tip, i / 30));
    for (let i = 0; i <= 30; i += 1) pts.push(bez(tip, c2, base, i / 30));
    poly(g, pts, "g");
    taper(g, [base[0] - stem * 0.55, base[1] + stem * 0.55], [base[0] + 0.5, base[1] - 0.5], 0.5, 0.5, "n");
    // Vein from the base along the middle.
    for (let i = 1; i < 14; i += 1) {
      const t = i / 15;
      const x = Math.floor(base[0] + dx * t * 0.85);
      const y = Math.floor(base[1] + dy * t * 0.85);
      put(g, [[x, y]], "y", "g");
    }
  }),
};

const out = nodePath.join(import.meta.dirname);
fs.writeFileSync(nodePath.join(out, "shapes-colored.json"), JSON.stringify(shapes, null, 1));
const mono = JSON.parse(JSON.stringify(shapes)) as Record<string, Shape>;
for (const shape of Object.values(mono)) {
  for (const level of Object.values(shape.levels)) {
    level.rows = level.rows.map((row) => row.replace(/[^.]/g, "#"));
  }
}
fs.writeFileSync(nodePath.join(out, "shapes.json"), JSON.stringify(mono, null, 1));
for (const [id, shape] of Object.entries(shapes)) {
  console.log(`${id}: ${Object.entries(shape.levels).map(([l, v]) => `${l} ${v.rows[0].length}x${v.rows.length}`).join(", ")}`);
}
