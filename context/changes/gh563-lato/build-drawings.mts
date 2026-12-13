// Builds mockup-drawings.json (GH 563, Lato): słońce, arbuz, parasol plażowy, rozgwiazda, namiot, krab.
// Usage (from the repo root): node --experimental-strip-types context/changes/gh563-lato/build-drawings.mts
// Each object is drawn as the LEFT half (w cells, the last column touches the axis); the picture is the half and its mirror.
// Iteration 2: most objects are written as whole mirror-symmetric rows (sym), so the picture reads as it will look;
// the painter checks that every row is 2w wide and its own mirror, then keeps the left half. The crab is unchanged
// from iteration 1 (accepted). Iteration 3 drops lody w rożku and muszla (decision after the iteration 2 mockup).
// A part is a list of variants; every variant paints only its own cells on an empty canvas. The cells of any variant of a part
// leave the base, and a base that leaves room for a part (face, seeds, door) cuts that room out itself, so a cell that is a hole
// in every variant stays empty.
// Adapted from context/changes/seasons-spring-more-objects/build-drawings.mts (canvas painters instead of hand-written rows).
// Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

type Rows = Record<number, string>;
type SizeKey = "half4" | "half6" | "half9";
const DIMS: Record<SizeKey, { w: number; h: number }> = { half4: { w: 4, h: 12 }, half6: { w: 6, h: 15 }, half9: { w: 9, h: 24 } };

type Letter = string | ((col: number, row: number) => string);
class Canvas {
  readonly g: string[][];
  readonly w: number;
  readonly h: number;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.g = Array.from({ length: h }, () => Array.from({ length: w }, () => "."));
  }
  set(col: number, row: number, letter: Letter): this {
    if (col < 0 || col >= this.w || row < 0 || row >= this.h) throw new Error(`cell ${col},${row} outside ${this.w}x${this.h}`);
    this.g[row][col] = typeof letter === "string" ? letter : letter(col, row);
    return this;
  }
  rect(c0: number, r0: number, c1: number, r1: number, letter: Letter): this {
    for (let r = r0; r <= r1; r += 1) for (let c = c0; c <= c1; c += 1) this.set(c, r, letter);
    return this;
  }
  /** Paints texts from row r0; a text is a whole row of w characters, "." leaves the cell alone. */
  put(r0: number, ...texts: string[]): this {
    texts.forEach((text, i) => {
      if (text.length !== this.w) throw new Error(`row ${r0 + i}: "${text}" is not ${this.w} wide`);
      [...text].forEach((ch, c) => {
        if (ch !== ".") this.set(c, r0 + i, ch);
      });
    });
    return this;
  }
  /** Paints the listed columns of one row. */
  cols(row: number, cols: number[], letter: Letter): this {
    for (const c of cols) this.set(c, row, letter);
    return this;
  }
  punch(...cells: [number, number][]): this {
    for (const [c, r] of cells) this.g[r][c] = ".";
    return this;
  }
  /** Empties a rectangle given in whole-picture columns (c0..c1 of 2w); the part right of the axis is the mirror, so it is skipped. */
  cut(c0: number, r0: number, c1: number, r1: number): this {
    for (let r = r0; r <= r1; r += 1) for (let c = c0; c <= Math.min(c1, this.w - 1); c += 1) this.g[r][c] = ".";
    return this;
  }
  lines(): string[] {
    return this.g.map((row) => row.join(""));
  }
  rows(): Rows {
    return Object.fromEntries(this.g.flatMap((row, r) => (row.some((ch) => ch !== ".") ? [[r, row.join("")]] : [])));
  }
}
type Painter = (c: Canvas) => void;
interface Spec {
  base: Painter;
  parts: Record<string, Painter[]>;
}
interface ObjectArt {
  id: string;
  name: string;
  categories: string[];
  holeColor: string | null;
  sizes: Record<SizeKey, Spec>;
}
const none: Painter = () => {};
/** Several painters in one. */
const all =
  (...painters: Painter[]): Painter =>
  (c) => {
    for (const paint of painters) paint(c);
  };
/** Whole rows (2w letters, each its own mirror) from row r0; the left half goes on the canvas. */
const sym =
  (r0: number, ...rows: string[]): Painter =>
  (c) => {
    rows.forEach((row, i) => {
      if (row.length !== 2 * c.w) throw new Error(`row ${r0 + i}: "${row}" is not ${2 * c.w} wide`);
      if (row !== [...row].reverse().join("")) throw new Error(`row ${r0 + i}: "${row}" is not its own mirror`);
      c.put(r0 + i, row.slice(0, c.w));
    });
  };
/** Recolors the painted cells of the canvas: color(x, y) gets the cell centre in whole-picture units (x from the left edge). */
const recolor =
  (color: (x: number, y: number, letter: string) => string): Painter =>
  (c) => {
    for (let r = 0; r < c.h; r += 1) for (let col = 0; col < c.w; col += 1) if (c.g[r][col] !== ".") c.g[r][col] = color(col + 0.5, r + 0.5, c.g[r][col]);
  };

/** Sets the listed cells (left-half columns) to one letter. */
const cells =
  (letter: string, ...list: [number, number][]): Painter =>
  (c) => {
    for (const [col, row] of list) c.set(col, row, letter);
  };

// ---------- słońce: a round disc, eight short rays (also the diagonal ones), the face only as holes ----------
const slonce: ObjectArt = {
  id: "slonce",
  name: "słońce",
  categories: ["lato"],
  holeColor: "brown",
  sizes: {
    half4: {
      base: all(sym(2, "..yyyy..", ".yyyyyy.", "oyyyyyyo", "oyyyyyyo", ".yyyyyy.", "..yyyy.."), (c) => c.cut(2, 3, 5, 6)),
      parts: {
        rays: [all(sym(0, "...oo...", "...oo..."), sym(8, "...oo...", "...oo...")), all(sym(1, "...oo..."), sym(8, "...oo..."))],
        diagonal: [all(sym(1, ".o....o.", ".o....o."), sym(7, ".o....o.", ".o....o.")), all(sym(2, ".o....o."), sym(7, ".o....o."))],
        face: [
          sym(3, "...yy...", "..yyyy..", "...yy...", "..y..y.."),
          sym(3, "...yy...", "..yyyy..", "..y..y..", "..yyyy.."),
          sym(3, "...yy...", "...yy...", "..yyyy..", "..y..y.."),
        ],
      },
    },
    half6: {
      base: all(
        sym(0, ".....oo.....", ".....oo.....", "....yyyy....", "...yyyyyy...", "..yyyyyyyy..", "ooyyyyyyyyoo", "ooyyyyyyyyoo"),
        sym(7, "..yyyyyyyy..", "...yyyyyy...", "....yyyy....", ".....oo.....", ".....oo....."),
        (c) => c.cut(3, 4, 8, 5).cut(3, 7, 8, 8),
      ),
      parts: {
        diagonal: [
          all(sym(1, ".o........o.", ".oo......oo.", "..o......o.."), sym(8, "..o......o..", ".oo......oo.", ".o........o.")),
          all(sym(2, ".oo......oo.", "..o......o.."), sym(8, "..o......o..", ".oo......oo.")),
        ],
        eyes: [sym(4, "...y.yy.y...", "...y.yy.y..."), sym(4, ".....yy.....", ".....yy....."), sym(5, ".....yy.....")],
        mouth: [sym(7, ".....yy.....", "...y....y..."), sym(7, "...yy..yy...", "...yy..yy...")],
      },
    },
    half9: {
      base: all(
        sym(0, "........oo........", "........oo........", ".......oooo.......", "......yyyyyy......", ".....yyyyyyyy.....", "....yyyyyyyyyy....", "...yyyyyyyyyyyy..."),
        sym(7, ".o.yyyyyyyyyyyy.o.", "oooyyyyyyyyyyyyooo", "oooyyyyyyyyyyyyooo", ".o.yyyyyyyyyyyy.o.", "...yyyyyyyyyyyy...", "....yyyyyyyyyy...."),
        sym(13, ".....yyyyyyyy.....", "......yyyyyy......", ".......oooo.......", "........oo........", "........oo........"),
        (c) => c.cut(5, 6, 12, 7).cut(5, 10, 12, 11),
      ),
      parts: {
        diagonal: [
          all(sym(2, "..oo..........oo..", "..ooo........ooo..", "...oo........oo..."), sym(13, "...oo........oo...", "..ooo........ooo..", "..oo..........oo..")),
          all(sym(3, "...oo........oo...", "...oo........oo..."), sym(13, "...oo........oo...", "...oo........oo...")),
        ],
        eyes: [
          sym(6, ".....y..yy..y.....", ".....y..yy..y....."),
          sym(6, ".....yy.yy.yy.....", ".....yy.yy.yy....."),
          sym(7, "........yy........"),
        ],
        mouth: [
          sym(10, ".......yyyy.......", ".....y......y....."),
          sym(10, ".....yyy..yyy.....", ".....yyy..yyy....."),
          sym(10, ".....y......y.....", ".....yy....yy....."),
        ],
      },
    },
  },
};

// ---------- arbuz: a slice standing on its rind (flat cut on top, green rind round the bottom), seeds as holes ----------
/** Half an ellipse under the top edge: red inside, a green rind t cells thick along the curve. */
const slice =
  (rx: number, ry: number, t: number): Painter =>
  (c) => {
    for (let r = 0; r < c.h; r += 1)
      for (let col = 0; col < c.w; col += 1) {
        const x = c.w - (col + 0.5);
        const y = r + 0.5;
        if ((x / rx) ** 2 + (y / ry) ** 2 > 1) continue;
        c.set(col, r, (x / (rx - t)) ** 2 + (y / (ry - t)) ** 2 <= 1 ? "r" : "g");
      }
  };
const arbuz: ObjectArt = {
  id: "arbuz",
  name: "arbuz",
  categories: ["lato", "jedzenie"],
  holeColor: "black",
  sizes: {
    half4: {
      base: all(slice(4, 7, 1), (c) => c.cut(3, 0, 4, 0)),
      parts: {
        bite: [sym(0, "...rr..."), none],
        seeds: [
          sym(1, "..rrrr..", ".rrrrrr.", "...rr...", "..rrrr.."),
          sym(1, ".rrrrrr.", "..rrrr..", "..rrrr..", "...rr..."),
          sym(1, ".r.rr.r.", ".rrrrrr.", "...rr...", "..rrrr.."),
        ],
      },
    },
    half6: {
      base: all(slice(6, 9.5, 1), (c) => c.cut(4, 0, 7, 0).cut(5, 1, 6, 1)),
      parts: {
        bite: [sym(0, "....rrrr....", ".....rr....."), none, sym(0, "....r..r....", ".....rr.....")],
        seeds: [
          sym(2, ".r.rrrrrr.r.", ".rrrrrrrrrr.", "..r.rrrr.r..", "..rrrrrrrr..", "...rrrrrr..."),
          sym(2, ".rrrrrrrrrr.", ".rr.rrrr.rr.", "..rrrrrrrr..", "..rr.rr.rr..", "...rrrrrr..."),
          sym(2, ".rrr.rr.rrr.", ".rrrrrrrrrr.", "..rrrrrrrr..", "..r.rrrr.r..", "...rrrrrr..."),
        ],
      },
    },
    half9: {
      base: all(slice(9, 14.5, 2), (c) => c.cut(6, 0, 11, 0).cut(7, 1, 10, 1)),
      parts: {
        bite: [sym(0, "......rrrrrr......", ".......rrrr......."), none, sym(0, "......r....r......", ".......rrrr.......")],
        seedsTop: [
          sym(3, "..r.rr.rrrr.rr.r..", "..r.rr.rrrr.rr.r.."),
          sym(3, "..rr.rr.rr.rr.rr..", "..rr.rr.rr.rr.rr.."),
          sym(3, "..rrr.rrrrrr.rrr..", "..rrr.rrrrrr.rrr.."),
        ],
        seedsLow: [
          sym(7, "...rrr.rrrr.rrr...", "....rr.rrrr.rr...."),
          sym(7, "...rr.rrrrrr.rr...", "....r.rrrrrr.r...."),
          sym(7, "...r.rrrrrrrr.r...", "....rrrrrrrrrr...."),
        ],
      },
    },
  },
};

// ---------- parasol plażowy: a wide canopy of coloured panels with a scalloped edge, a short pole in a mound of sand ----------
/** Panel colours of the canopy cells ("x"): a cell is projected from the apex onto the edge row and the bounds split that row. */
const panels = (apexY: number, edgeY: number, bounds: number[]): Painter => (c) =>
  recolor((x, y, letter) => {
    if (letter !== "x") return letter;
    const edgeX = c.w + ((x - c.w) * (edgeY - apexY)) / Math.max(0.5, y - apexY);
    return bounds.filter((bound) => edgeX > bound).length % 2 === 0 ? "r" : "b";
  })(c);
const PANELS_4 = panels(-3, 6, [2.5, 5.5]);
const PANELS_6 = panels(-3, 7, [1.5, 4.5, 7.5, 10.5]);
const PANELS_9 = panels(-5, 9, [3.5, 7.5, 10.5, 14.5]);
const parasol: ObjectArt = {
  id: "parasol-plazowy",
  name: "parasol plażowy",
  categories: ["lato"],
  holeColor: null,
  sizes: {
    half4: {
      base: all(sym(1, "..xxxx..", ".xxxxxx.", "xxxxxxxx", "xxxxxxxx"), PANELS_4, sym(6, "...nn...", "...nn...", "...nn...")),
      parts: {
        top: [sym(0, "...nn..."), none],
        edge: [all(sym(5, "xx.xx.xx"), PANELS_4), all(sym(5, "x.xxxx.x"), PANELS_4)],
        sand: [sym(9, "..yyyy..", ".yyyyyy.", "yyyyyyyy"), sym(9, "...nn...", "..yyyy..", "yyyyyyyy")],
      },
    },
    half6: {
      base: all(
        sym(1, "....xxxx....", "..xxxxxxxx..", ".xxxxxxxxxx.", "xxxxxxxxxxxx", "xxxxxxxxxxxx"),
        PANELS_6,
        sym(7, ".....nn.....", ".....nn.....", ".....nn.....", ".....nn....."),
      ),
      parts: {
        top: [sym(0, ".....nn....."), none],
        edge: [all(sym(6, "x.xx.xx.xx.x"), PANELS_6), all(sym(6, "xx.x.xx.x.xx"), PANELS_6)],
        sand: [sym(11, "....yyyy....", "..yyyyyyyy..", "yyyyyyyyyyyy"), sym(11, ".....nn.....", "...yyyyyy...", ".yyyyyyyyyy.")],
      },
    },
    half9: {
      base: all(
        sym(1, ".......xxxx.......", ".....xxxxxxxx.....", "...xxxxxxxxxxxx...", "..xxxxxxxxxxxxxx..", ".xxxxxxxxxxxxxxxx.", "xxxxxxxxxxxxxxxxxx", "xxxxxxxxxxxxxxxxxx"),
        PANELS_9,
        (c) => c.rect(8, 9, 8, 17, "n"),
      ),
      parts: {
        top: [sym(0, "........nn........"), none],
        edge: [all(sym(8, "xxx.xxx.xx.xxx.xxx"), PANELS_9), all(sym(8, "xx..xx..xx..xx..xx"), PANELS_9)],
        sand: [
          sym(18, ".......yyyy.......", ".....yyyyyyyy.....", "...yyyyyyyyyyyy...", ".yyyyyyyyyyyyyyyy.", "yyyyyyyyyyyyyyyyyy"),
          sym(18, "........nn........", "........nn........", "......yyyyyy......", "...yyyyyyyyyyyy...", "yyyyyyyyyyyyyyyyyy"),
          sym(18, "........nn........", ".......yyyy.......", "....yyyyyyyyyy....", "..yyyyyyyyyyyyyy..", "..yyyyyyyyyyyyyy.."),
        ],
      },
    },
  },
};

// ---------- rozgwiazda: five thick arms (the legs spread wide), a dot on the arms as holes ----------
const rozgwiazda: ObjectArt = {
  id: "rozgwiazda",
  name: "rozgwiazda",
  categories: ["lato", "przyroda"],
  holeColor: "yellow",
  sizes: {
    half4: {
      base: all(sym(2, "..oooo..", "oooooooo", ".oooooo.", "..oooo..", ".oo..oo."), (c) => c.punch([3, 4])),
      parts: {
        top: [sym(0, "...oo...", "...oo..."), sym(1, "...oo...")],
        legs: [sym(7, "oo....oo"), sym(7, ".o....o.")],
        dots: [none, cells("o", [3, 4])],
      },
    },
    half6: {
      base: all(
        sym(2, "....oooo....", "....oooo....", "oooooooooooo", "oooooooooooo", "..oooooooo..", "...oooooo...", "...oooooo..."),
        sym(9, "..ooo..ooo..", ".ooo....ooo."),
        (c) => c.punch([5, 2], [3, 5], [5, 7]),
      ),
      parts: {
        top: [sym(0, ".....oo.....", ".....oo....."), sym(1, ".....oo.....")],
        tips: [all(sym(3, "oo........oo"), sym(11, "oo........oo")), sym(3, "oo........oo"), sym(11, "oo........oo")],
        dots: [cells("o", [5, 7]), none, cells("o", [5, 2])],
      },
    },
    half9: {
      base: all(
        sym(2, ".......oooo.......", ".......oooo.......", "......oooooo......", "......oooooo......", "oooooooooooooooooo", ".oooooooooooooooo."),
        sym(8, "..oooooooooooooo..", "....oooooooooo....", "....oooooooooo....", "....oooooooooo....", "....oooooooooo...."),
        sym(13, "....oooo..oooo....", "...oooo....oooo...", "..oooo......oooo..", ".oooo........oooo."),
        (c) => c.punch([8, 4], [3, 7], [8, 10]),
      ),
      parts: {
        top: [sym(0, "........oo........", "........oo........"), sym(1, "........oo........")],
        sides: [sym(5, "oo..............oo"), sym(7, "o................o")],
        legs: [sym(17, ".oo............oo."), none],
        dots: [cells("o", [8, 10]), none, cells("o", [8, 4])],
      },
    },
  },
};

// ---------- namiot: a green A-frame with an open doorway (dark, yellow flaps tied back), crossed poles on top, a groundsheet ----------
/** Tent body: half-widths from row r0 down, green, around the axis. */
const tentBody =
  (r0: number, halfWidths: number[]): Painter =>
  (c) =>
    halfWidths.forEach((hw, i) => c.rect(c.w - hw, r0 + i, c.w - 1, r0 + i, "g"));
/** Body cells of the rows from `from` down within `reach` of the axis: a hole of the given half-widths, a yellow flap beside it, green elsewhere. */
const doorway =
  (r0: number, halfWidths: number[], from: number, reach: number, door: Partial<Record<number, number>>): Painter =>
  (c) => {
    for (let r = from; r < r0 + halfWidths.length; r += 1) {
      const body = halfWidths[r - r0];
      for (let d = 1; d <= Math.min(reach, body); d += 1) {
        const hole = door[r] ?? 0;
        if (d <= hole) continue;
        c.set(c.w - d, r, hole > 0 && d === hole + 1 ? "y" : "g");
      }
    }
  };
const TENT_4 = [1, 2, 2, 3, 3, 4, 4, 4];
const TENT_6 = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6];
const TENT_9 = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9];
const namiot: ObjectArt = {
  id: "namiot",
  name: "namiot",
  categories: ["lato"],
  holeColor: "black",
  sizes: {
    half4: {
      base: all(tentBody(2, TENT_4), (c) => c.cut(1, 6, 6, 9), sym(10, "nnnnnnnn")),
      parts: {
        poles: [sym(1, "..nnnn.."), sym(0, "...nn...", "...nn..."), none],
        door: [doorway(2, TENT_4, 6, 3, { 7: 1, 8: 1, 9: 2 }), doorway(2, TENT_4, 6, 3, { 8: 1, 9: 1 })],
      },
    },
    half6: {
      base: all(tentBody(2, TENT_6), (c) => c.cut(2, 8, 9, 13)),
      parts: {
        poles: [sym(0, "...nn..nn...", "....nnnn...."), sym(1, "....nnnn...."), sym(0, ".....rr.....", ".....nn.....")],
        door: [{ 9: 1, 10: 1, 11: 2, 12: 2, 13: 3 }, { 10: 1, 11: 1, 12: 1, 13: 1 }, { 8: 1, 9: 1, 10: 1, 11: 1, 12: 2, 13: 2 }].map((door) =>
          doorway(2, TENT_6, 8, 4, door),
        ),
        floor: [sym(14, "nnnnnnnnnnnn"), sym(14, ".nnnnnnnnnn.")],
      },
    },
    half9: {
      base: all(tentBody(4, TENT_9), (c) => c.cut(3, 12, 14, 21)),
      parts: {
        poles: [
          sym(0, "....nn......nn....", ".....nn....nn.....", "......nn..nn......", ".......nnnn......."),
          sym(2, "......nn..nn......", ".......nnnn......."),
          sym(0, "........rr........", ".......rrrr.......", "........nn........", "........nn........"),
        ],
        door: [
          { 12: 1, 13: 1, 14: 1, 15: 2, 16: 2, 17: 2, 18: 3, 19: 3, 20: 4, 21: 4 },
          { 15: 1, 16: 2, 17: 2, 18: 2, 19: 2, 20: 2, 21: 2 },
          { 16: 1, 17: 2, 18: 3, 19: 4, 20: 5, 21: 5 },
        ].map((door) => doorway(4, TENT_9, 12, 6, door)),
        floor: [sym(22, "nnnnnnnnnnnnnnnnnn"), sym(22, ".nnnnnnnnnnnnnnnn."), sym(22, "nnnnnnnnnnnnnnnnnn", "n................n")],
      },
    },
  },
};

// ---------- krab (z przodu) ----------
const krab: ObjectArt = {
  id: "krab",
  name: "krab",
  categories: ["lato", "zwierzeta"],
  holeColor: "black",
  sizes: {
    half4: {
      base: (c) => c.put(5, ".rrr", "rrrr", "rrrr", ".rrr").punch([2, 6]),
      parts: {
        claws: [
          (c) => c.put(2, "r.r.", "rrr.", ".r.."),
          (c) => c.put(1, "r.r.", "rrr.", ".r..", ".r.."),
          (c) => c.put(2, "rr..", "rr..", ".r.."),
        ],
        top: [none, (c) => c.set(3, 4, "r"), (c) => c.rect(3, 3, 3, 4, "r")],
        legs: [(c) => c.put(9, ".r.r", ".r.r"), (c) => c.put(9, ".rrr", ".r.r"), (c) => c.put(9, ".r.r", ".r.r", ".r.r")],
      },
    },
    half6: {
      base: (c) => c.put(6, "..rrrr", ".rrrrr", "rrrrrr", ".rrrrr", "..rrrr").punch([3, 7], [3, 8]),
      parts: {
        claws: [
          (c) => c.put(0, "r.r...", "rrr...", "rrr...", "..r...", "..r...", "..r..."),
          (c) => c.put(0, "rr.r..", "rrrr..", "rrr...", "..r...", "..r...", "..r..."),
          (c) => c.put(1, "rr....", "rrr...", "..r...", "..r...", "..r..."),
        ],
        top: [none, (c) => c.rect(4, 5, 5, 5, "r"), (c) => c.rect(4, 4, 5, 5, "r")],
        legs: [(c) => c.put(11, "..r.r.", "..r.r."), (c) => c.put(11, "..rrr.", "..r.r.", "..r.r."), (c) => c.put(11, "..r.rr", "..r..r", "..r..r")],
      },
    },
    half9: {
      base: (c) => c.put(10, "....rrrrr", "...rrrrrr", "..rrrrrrr", ".rrrrrrrr", ".rrrrrrrr", "..rrrrrrr", "...rrrrrr", "....rrrrr").punch([6, 12], [6, 13]),
      parts: {
        claws: [
          (c) => c.put(2, "rr..rr...", "rr..rr...", "rrrrrr...", "rrrrrr...", "....r....", "....r....", "....r....", "....r...."),
          (c) => c.put(1, "rr..rr...", "rr..rr...", "rrrrrr...", "rrrrrr...", ".rrrr....", "....r....", "....r....", "....r....", "....r...."),
          (c) => c.put(2, "rrr......", "rrrrr....", "rrrrr....", ".rrrr....", "....r....", "....r....", "....r....", "....r...."),
        ],
        top: [none, (c) => c.rect(7, 8, 8, 9, "r"), (c) => c.rect(7, 7, 8, 9, "r")],
        legs: [
          (c) => c.put(18, "....r.r.r", "....r.r.r", "....r.r.r", "....r.r.r"),
          (c) => c.put(18, "...rr.r.r", "...r..r.r", "...r..r.r", "...r..r.r"),
          (c) => c.put(18, "....r.rrr", "....r.r.r", "....r.r.r", "....r...r"),
        ],
      },
    },
  },
};

const ART: ObjectArt[] = [slonce, arbuz, parasol, rozgwiazda, namiot, krab];

const objects = ART.map((art) => ({
  id: art.id,
  name: art.name,
  categories: art.categories,
  holeColor: art.holeColor,
  sizes: Object.fromEntries(
    (Object.keys(DIMS) as SizeKey[]).map((key) => {
      const { w, h } = DIMS[key];
      const spec = art.sizes[key];
      const baseCanvas = new Canvas(w, h);
      spec.base(baseCanvas);
      const base = baseCanvas.lines().map((text) => [...text]);
      const parts = Object.entries(spec.parts).map(([id, painters]) => {
        const grids = painters.map((paint) => {
          const canvas = new Canvas(w, h);
          paint(canvas);
          return canvas;
        });
        // Cells of any variant leave the base.
        for (const canvas of grids)
          canvas.g.forEach((row, r) =>
            row.forEach((ch, col) => {
              if (ch !== ".") base[r][col] = ".";
            }),
          );
        return { id, variants: grids.map((canvas) => ({ lines: canvas.lines() })) };
      });
      return [key, { width: w, height: h, base: base.map((cells) => cells.join("")), parts }];
    }),
  ),
}));

const here = import.meta.dirname;
const shapesPath = nodePath.join(here, "shapes.json");
const shapes = fs.existsSync(shapesPath) ? (JSON.parse(fs.readFileSync(shapesPath, "utf8")) as object) : {};
fs.writeFileSync(
  nodePath.join(here, "mockup-drawings.json"),
  JSON.stringify({ approved: false, note: "GH 563 Lato, mockup for approval (iteration 3)", objects, shapes }, null, 1),
);
console.log("written", objects.length, "objects");
