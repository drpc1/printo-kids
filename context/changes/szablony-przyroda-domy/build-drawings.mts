// Builds mockup-drawings.json (szablony-przyroda-domy: Przyroda and Domy i budowle) from hand-drawn left halves.
// Usage (from the repo root): node --experimental-strip-types context/changes/szablony-przyroda-domy/build-drawings.mts
// Each size is drawn as the LEFT half (width w, the last column touches the axis). A part is a list of variants; a
// variant lists only the rows it touches ({row: line}). In a variant line a space means "not part of this part"; "."
// is an empty cell of the part; a letter is a filled cell. The zone of a part (every non-space position of any
// variant) is cleared from the base, so base and parts never share a cell. Not part of the product build.
import fs from "node:fs";
import nodePath from "node:path";

type Rows = Record<number, string>;
interface SizeArt {
  base: string[];
  parts: Record<string, Rows[]>;
}
interface ObjectArt {
  id: string;
  name: string;
  categories: string[];
  holeColor: string | null;
  sizes: Record<"half4" | "half6" | "half9", SizeArt>;
}

const DIMS = { half4: { w: 4, h: 12 }, half6: { w: 6, h: 15 }, half9: { w: 9, h: 24 } } as const;

/** A line of width w with `chars` placed at `col` and spaces elsewhere (a part that touches only a few cells). */
const z = (w: number, col: number, chars: string): string =>
  " ".repeat(col) + chars + " ".repeat(w - col - chars.length);

/** Consecutive rows starting at `start`: rows(3, ["a", "b"]) is { 3: "a", 4: "b" }. */
const rows = (start: number, lines: string[]): Rows =>
  Object.fromEntries(lines.map((line, i) => [start + i, line]));

const ART: ObjectArt[] = [
  // ---------------------------------------------------------------- Przyroda
  {
    id: "slonecznik",
    name: "słonecznik",
    categories: ["przyroda"],
    holeColor: "brown",
    sizes: {
      half4: {
        base: ["..yy", ".yyy", "yyy.", "yyy.", "yyy.", ".yyy", "..yy", "...g", ".ggg", "..gg", "...g", "...g"],
        parts: {
          tips: [
            { 0: "..yy", 6: "..yy" },
            { 0: ".yyy", 6: ".yyy" },
          ],
          center: [
            { 2: "yyy.", 3: "yyy.", 4: "yyy." },
            { 2: "yyy.", 3: "yyy.", 4: "yyyy" },
          ],
          leaves: [
            { 8: ".ggg", 9: "..gg" },
            { 8: "..gg", 9: ".ggg" },
          ],
        },
      },
      half6: {
        base: [
          "...yyy",
          ".yyyyy",
          "yyyyyy",
          "yyy...",
          "yyy...",
          "yyy...",
          "yyyyyy",
          ".yyyyy",
          "...yyy",
          ".....g",
          ".....g",
          "..gggg",
          "...ggg",
          ".....g",
          ".....g",
        ],
        parts: {
          tips: [
            { 0: "...yyy", 8: "...yyy" },
            { 0: "..yyyy", 8: "..yyyy" },
          ],
          center: [
            { 3: "yyy...", 4: "yyy...", 5: "yyy..." },
            { 3: "yyyy..", 4: "yyyy..", 5: "yyyy.." },
          ],
          leaves: [
            { 11: "..gggg", 12: "...ggg" },
            { 11: ".ggggg", 12: "..gggg" },
          ],
        },
      },
      half9: {
        base: [
          "....yyyyy",
          "..yyyyyyy",
          ".yyyyyyyy",
          ".yyyyyyyy",
          "yyyyyyyyy",
          "yyyy.....",
          "yyyy.....",
          "yyyy.....",
          "yyyy.....",
          "yyyy.....",
          "yyyyyyyyy",
          ".yyyyyyyy",
          ".yyyyyyyy",
          "..yyyyyyy",
          "....yyyyy",
          ".......gg",
          ".......gg",
          "......ggg",
          "....ggggg",
          "..ggggggg",
          "....ggggg",
          ".......gg",
          ".......gg",
          ".......gg",
        ],
        parts: {
          tips: [
            { 0: "....yyyyy", 14: "....yyyyy" },
            { 0: "..yy.yyyy", 14: "..yy.yyyy" },
          ],
          center: [
            { 5: "yyyy.....", 6: "yyyy.....", 7: "yyyy.....", 8: "yyyy.....", 9: "yyyy....." },
            { 5: "yyyyy....", 6: "yyyyy....", 7: "yyyyy....", 8: "yyyyy....", 9: "yyyyy...." },
          ],
          leaves: [
            { 17: "......ggg", 18: "....ggggg", 19: "..ggggggg", 20: "....ggggg" },
            { 17: ".....gggg", 18: "...gggggg", 19: "..ggggggg", 20: ".....gggg" },
          ],
        },
      },
    },
  },
  {
    id: "szyszka",
    name: "szyszka",
    categories: ["przyroda"],
    holeColor: "orange",
    sizes: {
      half4: {
        base: ["...n", "..nn", ".nnn", "nnnn", "nnnn", "nnnn", "nnnn", ".nnn", ".nnn", "..nn", "..nn", "...n"],
        parts: {
          tuft: [
            { 0: "...n", 1: "..nn" },
            { 0: ".ggg", 1: "..nn" },
            { 0: "..gg", 1: "..nn" },
          ],
          scales: [
            { 4: "n.nn", 5: "nnnn", 6: "nn.n" },
            { 4: "nnnn", 5: "n.nn", 6: "nnnn" },
            { 4: "nn.n", 5: "nnnn", 6: "n.nn" },
          ],
          tip: [
            { 8: ".nnn", 9: "..nn", 10: "..nn" },
            { 8: ".n.n", 9: "..nn", 10: "..nn" },
            { 8: ".nnn", 9: "..n.", 10: "..nn" },
          ],
        },
      },
      half6: {
        base: [
          ".....n",
          ".....n",
          "...nnn",
          "..nnnn",
          ".nnnnn",
          ".nnnnn",
          ".nnnnn",
          ".nnnnn",
          ".nnnnn",
          "..nnnn",
          "..nnnn",
          "...nnn",
          "...nnn",
          "....nn",
          ".....n",
        ],
        parts: {
          tuft: [
            { 0: ".....n", 1: ".....n" },
            { 0: "...ggg", 1: "...ggn" },
            { 0: "....gg", 1: "....nn" },
          ],
          scales: [
            { 5: ".n.n.n", 6: ".nnnnn", 7: ".nn.nn", 8: ".nnnnn", 9: "..n.nn" },
            { 5: ".nn.nn", 6: ".nnnnn", 7: ".n.n.n", 8: ".nnnnn", 9: "..nnnn" },
            { 5: ".nnnnn", 6: ".n.n.n", 7: ".nnnnn", 8: ".n.n.n", 9: "..nnnn" },
          ],
          tip: [
            { 11: "...nnn", 12: "...nnn", 13: "....nn", 14: ".....n" },
            { 11: "...nnn", 12: "....nn", 13: "....nn", 14: ".....n" },
            { 11: "..nnnn", 12: "...nnn", 13: "....nn", 14: ".....n" },
          ],
        },
      },
      half9: {
        base: [
          "........n",
          "........n",
          ".......nn",
          "......nnn",
          ".....nnnn",
          "....nnnnn",
          "...nnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "..nnnnnnn",
          "...nnnnnn",
          "...nnnnnn",
          "....nnnnn",
          "....nnnnn",
          ".....nnnn",
          ".....nnnn",
          "......nnn",
          ".......nn",
        ],
        parts: {
          tuft: [
            { 0: "........n", 1: "........n", 2: ".......nn" },
            { 0: "......ggg", 1: ".....gggn", 2: ".......nn" },
            { 0: ".......gg", 1: "......ggn", 2: ".......nn" },
          ],
          scales: [
            {
              8: "..n.n.n.n",
              9: "..nnnnnnn",
              10: "..nn.n.n.",
              11: "..nnnnnnn",
              12: "..n.n.n.n",
              13: "..nnnnnnn",
              14: "..nn.n.n.",
              15: "..nnnnnnn",
            },
            {
              8: "..nnnnnnn",
              9: "..n.n.n.n",
              10: "..nnnnnnn",
              11: "..nn.n.n.",
              12: "..nnnnnnn",
              13: "..n.n.n.n",
              14: "..nnnnnnn",
              15: "..nn.n.n.",
            },
            {
              8: "..nnnnnnn",
              9: "..nnnnnnn",
              10: "..nn.n.n.",
              11: "..nnnnnnn",
              12: "..nnnnnnn",
              13: "..n.n.n.n",
              14: "..nnnnnnn",
              15: "..nnnnnnn",
            },
          ],
          tip: [
            { 20: ".....nnnn", 21: ".....nnnn", 22: "......nnn", 23: ".......nn" },
            { 20: ".....nnnn", 21: "......nnn", 22: "......nnn", 23: ".......nn" },
            { 20: "....nnnnn", 21: ".....nnnn", 22: "......nnn", 23: "........n" },
          ],
        },
      },
    },
  },
  {
    id: "zolad",
    name: "żołądź",
    categories: ["przyroda"],
    holeColor: null,
    sizes: {
      half4: {
        base: ["...n", ".nnn", "nnnn", "nnnn", "nnnn", ".ooo", ".ooo", ".ooo", ".ooo", "..oo", "...o", "...o"],
        parts: {
          cap: [
            { 0: "...n", 1: ".nnn", 2: "nnnn", 3: "nnnn" },
            { 0: "..nn", 1: ".nnn", 2: "nnnn", 3: "nnnn" },
            { 0: "...n", 1: "..nn", 2: ".nnn", 3: "nnnn" },
          ],
          nut: [
            { 5: ".ooo", 6: ".ooo", 7: ".ooo", 8: ".ooo" },
            { 5: ".ooo", 6: ".ooo", 7: ".ooo", 8: "..oo" },
            { 5: ".ooo", 6: ".ooo", 7: "..oo", 8: "..oo" },
          ],
          tip: [
            { 9: "..oo", 10: "...o", 11: "...o" },
            { 9: "..oo", 10: "..oo", 11: "...o" },
            { 9: "..oo", 10: "...o", 11: "...." },
          ],
        },
      },
      half6: {
        base: [
          ".....n",
          "..nnnn",
          ".nnnnn",
          "nnnnnn",
          "nnnnnn",
          "nnnnnn",
          ".ooooo",
          ".ooooo",
          ".ooooo",
          ".ooooo",
          ".ooooo",
          "..oooo",
          "..oooo",
          "....oo",
          ".....o",
        ],
        parts: {
          cap: [
            { 0: ".....n", 1: "..nnnn", 2: ".nnnnn", 3: "nnnnnn", 4: "nnnnnn" },
            { 0: "....nn", 1: "..nnnn", 2: ".nnnnn", 3: "nnnnnn", 4: "nnnnnn" },
            { 0: ".....n", 1: "...nnn", 2: "..nnnn", 3: ".nnnnn", 4: "nnnnnn" },
            { 0: "....nn", 1: "...nnn", 2: "..nnnn", 3: ".nnnnn", 4: "nnnnnn" },
          ],
          nut: [
            { 6: ".ooooo", 7: ".ooooo", 8: ".ooooo", 9: ".ooooo", 10: ".ooooo" },
            { 6: ".ooooo", 7: ".ooooo", 8: "..oooo", 9: "..oooo", 10: "..oooo" },
            { 6: ".ooooo", 7: ".ooooo", 8: ".ooooo", 9: "..oooo", 10: "...ooo" },
          ],
          tip: [
            { 11: "...ooo", 12: "...ooo", 13: "....oo", 14: ".....o" },
            { 11: "...ooo", 12: "....oo", 13: "....oo", 14: ".....o" },
            { 11: "...ooo", 12: "....oo", 13: ".....o", 14: ".....o" },
          ],
        },
      },
      half9: {
        base: [
          "........n",
          "........n",
          "......nnn",
          "....nnnnn",
          "..nnnnnnn",
          ".nnnnnnnn",
          ".nnnnnnnn",
          "nnnnnnnnn",
          "nnnnnnnnn",
          "nnnnnnnnn",
          "nnnnnnnnn",
          "..ooooooo",
          "..ooooooo",
          "..ooooooo",
          "..ooooooo",
          "..ooooooo",
          "..ooooooo",
          "..ooooooo",
          "...oooooo",
          "...oooooo",
          "....ooooo",
          ".....oooo",
          "......ooo",
          "........o",
        ],
        parts: {
          cap: [
            {
              2: "......nnn",
              3: "....nnnnn",
              4: "..nnnnnnn",
              5: ".nnnnnnnn",
              6: ".nnnnnnnn",
              7: "nnnnnnnnn",
              8: "nnnnnnnnn",
              9: "nnnnnnnnn",
            },
            {
              2: "....nnnnn",
              3: "..nnnnnnn",
              4: ".nnnnnnnn",
              5: ".nnnnnnnn",
              6: "nnnnnnnnn",
              7: "nnnnnnnnn",
              8: "nnnnnnnnn",
              9: "nnnnnnnnn",
            },
            {
              2: ".......nn",
              3: "......nnn",
              4: "....nnnnn",
              5: "..nnnnnnn",
              6: ".nnnnnnnn",
              7: ".nnnnnnnn",
              8: "nnnnnnnnn",
              9: "nnnnnnnnn",
            },
          ],
          nut: [
            {
              11: "..ooooooo",
              12: "..ooooooo",
              13: "..ooooooo",
              14: "..ooooooo",
              15: "..ooooooo",
              16: "..ooooooo",
              17: "..ooooooo",
              18: "...oooooo",
              19: "...oooooo",
            },
            {
              11: ".oooooooo",
              12: ".oooooooo",
              13: ".oooooooo",
              14: ".oooooooo",
              15: ".oooooooo",
              16: "..ooooooo",
              17: "..ooooooo",
              18: "...oooooo",
              19: "...oooooo",
            },
            {
              11: "...oooooo",
              12: "...oooooo",
              13: "...oooooo",
              14: "...oooooo",
              15: "...oooooo",
              16: "...oooooo",
              17: "...oooooo",
              18: "....ooooo",
              19: "....ooooo",
            },
          ],
          tip: [
            { 20: "....ooooo", 21: ".....oooo", 22: "......ooo", 23: "........o" },
            { 20: "....ooooo", 21: "....ooooo", 22: ".....oooo", 23: "......ooo" },
            { 20: "....ooooo", 21: ".....oooo", 22: ".....oooo", 23: ".......oo" },
          ],
        },
      },
    },
  },
  // ---------------------------------------------------------------- Domy i budowle
  {
    id: "brama-zamku",
    name: "brama zamku",
    categories: ["budowle"],
    holeColor: "brown",
    sizes: {
      half4: {
        // towers cols 0-1, gateway (enclosed hole, closed by the threshold row 11) cols 2-3, flag on the axis
        base: ["....", "....", "....", "ss..", "ss.s", "ssss", "ssss", "ssss", "ssss", "ssss", "ssss", "ssss"],
        parts: {
          flag: [
            rows(0, [z(4, 3, "r"), z(4, 3, "k"), z(4, 3, "k"), z(4, 3, "k")]),
            rows(0, [z(4, 3, "."), z(4, 3, "r"), z(4, 3, "k"), z(4, 3, "k")]),
            rows(0, [z(4, 3, "."), z(4, 3, "."), z(4, 3, "."), z(4, 3, ".")]),
          ],
          towertop: [
            { 1: "..  ", 2: "s.  " },
            { 1: "..  ", 2: ".s  " },
            { 1: ".r  ", 2: "rr  " },
          ],
          gate: [
            rows(6, ["  s.", "  ..", "  ..", "  ..", "  .."]),
            rows(6, ["  sk", "  .k", "  .k", "  ..", "  .."]),
            rows(6, ["  sk", "  kk", "  .k", "  .k", "  .."]),
          ],
        },
      },
      half6: {
        // towers cols 0-3, jamb col 3, gateway cols 4-5 (closed by the threshold row 14), flag on the axis
        base: [
          "......",
          "......",
          "......",
          "ssss..",
          "ssss.s",
          "ssssss",
          "ssssss",
          "ssssss",
          "sssss.",
          "ssss..",
          "ssss..",
          "ssss..",
          "ssss..",
          "ssss..",
          "ssssss",
        ],
        parts: {
          flag: [
            rows(0, [z(6, 5, "r"), z(6, 5, "k"), z(6, 5, "k"), z(6, 5, "k")]),
            rows(0, [z(6, 5, "."), z(6, 5, "r"), z(6, 5, "k"), z(6, 5, "k")]),
            rows(0, [z(6, 5, "."), z(6, 5, "."), z(6, 5, "."), z(6, 5, ".")]),
          ],
          towertop: [
            { 1: "....  ", 2: "ss.s  " },
            { 1: "....  ", 2: "s.ss  " },
            { 1: ".rr.  ", 2: "rrrr  " },
          ],
          gate: [
            { 8: z(6, 5, "."), 9: z(6, 4, ".."), 10: z(6, 4, ".."), 11: z(6, 4, ".."), 12: z(6, 4, ".."), 13: z(6, 4, "..") },
            { 8: z(6, 5, "k"), 9: z(6, 4, ".k"), 10: z(6, 4, ".k"), 11: z(6, 4, ".."), 12: z(6, 4, ".."), 13: z(6, 4, "..") },
            { 8: z(6, 5, "k"), 9: z(6, 4, "kk"), 10: z(6, 4, ".k"), 11: z(6, 4, ".k"), 12: z(6, 4, ".."), 13: z(6, 4, "..") },
          ],
        },
      },
      half9: {
        // towers cols 0-5, gateway cols 6-8 (stepped arch, closed by the threshold row 23), flag on the axis
        base: [
          ".........",
          ".........",
          ".........",
          ".........",
          ".........",
          "ssssss...",
          "ssssss.ss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
          "sssssssss",
        ],
        parts: {
          flag: [
            rows(0, [z(9, 7, "rr"), z(9, 7, "rr"), z(9, 7, "rk"), z(9, 7, ".k"), z(9, 7, ".k"), z(9, 7, ".k")]),
            rows(0, [z(9, 7, ".."), z(9, 7, ".."), z(9, 7, "rr"), z(9, 7, "rk"), z(9, 7, ".k"), z(9, 7, ".k")]),
            rows(0, [z(9, 7, ".."), z(9, 7, ".."), z(9, 7, ".."), z(9, 7, ".."), z(9, 7, ".."), z(9, 7, "..")]),
          ],
          towertop: [
            rows(0, ["......   ", "......   ", "......   ", "......   ", "ss.ss.   "]),
            rows(0, ["......   ", "......   ", "......   ", "......   ", "s.ss.s   "]),
            rows(0, ["..rr..   ", ".rrrr.   ", ".rrrr.   ", "rrrrrr   ", "rrrrrr   "]),
          ],
          windows: [
            rows(9, [z(9, 1, "s.ss"), z(9, 1, "s.ss"), z(9, 1, "s.ss"), z(9, 1, "s.ss")]),
            rows(9, [z(9, 1, ".ss."), z(9, 1, ".ss."), z(9, 1, ".ss."), z(9, 1, ".ss.")]),
            rows(9, [z(9, 1, "ssss"), z(9, 1, "s..s"), z(9, 1, "s..s"), z(9, 1, "ssss")]),
          ],
          gate: [
            rows(14, [
              z(9, 6, "ss."),
              z(9, 6, "s.."),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
            ]),
            rows(14, [
              z(9, 6, "ssk"),
              z(9, 6, "s.k"),
              z(9, 6, "..k"),
              z(9, 6, "..k"),
              z(9, 6, "..k"),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
            ]),
            rows(14, [
              z(9, 6, "ssk"),
              z(9, 6, "s.k"),
              z(9, 6, "k.k"),
              z(9, 6, "kkk"),
              z(9, 6, "k.k"),
              z(9, 6, "..k"),
              z(9, 6, "..."),
              z(9, 6, "..."),
              z(9, 6, "..."),
            ]),
          ],
        },
      },
    },
  },
  {
    id: "kosciol",
    name: "kościół",
    categories: ["budowle"],
    holeColor: "yellow",
    sizes: {
      half4: {
        base: ["...k", "..kk", "...k", "...r", "..rr", "..ss", "..s.", "..ss", "rrss", "s.ss", "sss.", "sss."],
        parts: {
          cross: [
            { 0: "...k", 1: "..kk", 2: "...k" },
            { 0: "...k", 1: "...k", 2: "..kk" },
            { 0: "....", 1: "...y", 2: "..yy" },
          ],
          windows: [
            { 6: "  s.", 9: "s.ss" },
            { 6: "  ss", 9: "ss.s" },
            { 6: "  s.", 9: "ssss" },
          ],
          door: [
            { 10: "sss.", 11: "sss." },
            { 10: "ss..", 11: "ss.." },
            { 10: "sss.", 11: "ss.." },
          ],
        },
      },
      half6: {
        base: [
          ".....k",
          "....kk",
          ".....k",
          ".....k",
          "....rr",
          "...rrr",
          "..rrrr",
          "..ssss",
          "..ss.s",
          "..ssss",
          "..ssss",
          ".rrsss",
          "rrssss",
          "ss.sss",
          "ssss..",
        ],
        parts: {
          cross: [
            { 0: ".....k", 1: "....kk", 2: ".....k", 3: ".....k" },
            { 0: ".....k", 1: ".....k", 2: "....kk", 3: ".....k" },
            { 0: "......", 1: ".....y", 2: "....yy", 3: ".....y" },
          ],
          windows: [
            { 8: "  ss.s", 13: "ss.s  " },
            { 8: "  s.ss", 13: "s.ss  " },
            { 8: "  s..s", 13: "ssss  " },
          ],
          door: [
            { 12: "    ss", 13: "    ..", 14: "    .." },
            { 12: "    ss", 13: "    s.", 14: "    .." },
            { 12: "    s.", 13: "    ..", 14: "    .." },
          ],
        },
      },
      half9: {
        base: [
          "........k",
          "........k",
          "......kkk",
          "........k",
          "........k",
          ".......rr",
          "......rrr",
          ".....rrrr",
          "....rrrrr",
          "....sssss",
          "....sssss",
          "....sss.s",
          "....sss.s",
          "....sss.s",
          "....sssss",
          "....sssss",
          "...rrssss",
          "..rrrssss",
          ".rrrrssss",
          "rrrrrssss",
          "sssssssss",
          "ss..sss..",
          "ss..sss..",
          "sssssss..",
        ],
        parts: {
          cross: [
            { 0: "........k", 1: "........k", 2: "......kkk", 3: "........k", 4: "........k" },
            { 0: "........k", 1: "......kkk", 2: "........k", 3: "........k", 4: "........k" },
            { 0: ".........", 1: ".......yy", 2: ".......yy", 3: "........k", 4: "........k" },
          ],
          belfry: [
            { 11: z(9, 6, "s.s"), 12: z(9, 6, "s.s"), 13: z(9, 6, "s.s") },
            { 11: z(9, 6, "..s"), 12: z(9, 6, "..s"), 13: z(9, 6, "..s") },
            { 11: z(9, 6, "sss"), 12: z(9, 6, "s.s"), 13: z(9, 6, "s.s") },
          ],
          windows: [
            { 21: z(9, 2, ".."), 22: z(9, 2, "..") },
            { 21: z(9, 2, "s."), 22: z(9, 2, "s.") },
            { 21: z(9, 2, "ss"), 22: z(9, 2, "..") },
          ],
          door: [
            { 20: z(9, 7, "ss"), 21: z(9, 7, ".."), 22: z(9, 7, ".."), 23: z(9, 7, "..") },
            { 20: z(9, 7, "s."), 21: z(9, 7, ".."), 22: z(9, 7, ".."), 23: z(9, 7, "..") },
            { 20: z(9, 7, "ss"), 21: z(9, 7, "s."), 22: z(9, 7, ".."), 23: z(9, 7, "..") },
          ],
        },
      },
    },
  },
  {
    id: "wieza-zegarowa",
    name: "wieża zegarowa",
    categories: ["budowle"],
    holeColor: "yellow",
    sizes: {
      half4: {
        base: ["...k", "..rr", ".rrr", "rrrr", ".s.k", ".skk", ".s..", ".sss", ".sss", "ssss", "sss.", "sss."],
        parts: {
          roof: [
            { 0: "...k", 1: "..rr", 2: ".rrr", 3: "rrrr" },
            { 0: "....", 1: "..rr", 2: ".rrr", 3: "rrrr" },
            { 0: "..rk", 1: "...k", 2: ".rrr", 3: "rrrr" },
          ],
          hands: [
            { 4: "  .k", 5: "  kk", 6: "  .." },
            { 4: "  ..", 5: "  kk", 6: "  .k" },
            { 4: "  .k", 5: "  .k", 6: "  .." },
          ],
          door: [
            { 10: "sss.", 11: "sss." },
            { 10: "ss..", 11: "ss.." },
            { 10: "sss.", 11: "ss.." },
          ],
        },
      },
      half6: {
        base: [
          ".....k",
          "....rr",
          "...rrr",
          "..rrrr",
          ".rrrrr",
          ".sssss",
          ".ss...",
          ".ss..k",
          ".ss.kk",
          ".ss...",
          ".ss...",
          ".sssss",
          ".sssss",
          "ssssss",
          "ssss..",
        ],
        parts: {
          roof: [
            { 0: ".....k", 1: "....rr", 2: "...rrr", 3: "..rrrr", 4: ".rrrrr" },
            { 0: "......", 1: "....rr", 2: "...rrr", 3: "..rrrr", 4: ".rrrrr" },
            { 0: "....rk", 1: ".....k", 2: "...rrr", 3: "..rrrr", 4: ".rrrrr" },
          ],
          hands: [
            { 6: "   ...", 7: "   ..k", 8: "   .kk", 9: "   ...", 10: "   ..." },
            { 6: "   ...", 7: "   ...", 8: "   kkk", 9: "   ..k", 10: "   ..k" },
            { 6: "   ..k", 7: "   ..k", 8: "   .kk", 9: "   ...", 10: "   ..." },
          ],
          door: [
            { 12: "    ss", 13: "    ..", 14: "    .." },
            { 12: "    ss", 13: "    s.", 14: "    .." },
            { 12: "    s.", 13: "    ..", 14: "    .." },
          ],
        },
      },
      half9: {
        base: [
          "........k",
          "........k",
          ".......rr",
          "......rrr",
          ".....rrrr",
          "....rrrrr",
          "...rrrrrr",
          ".rrrrrrrr",
          "..sssssss",
          "..ssss...",
          "..sss....",
          "..ss.....",
          "..ss.....",
          "..ss.....",
          "..ss.....",
          "..sss....",
          "..ssss...",
          "..sssssss",
          "..sssssss",
          ".sssssss.",
          ".ssssss..",
          ".ssssss..",
          ".ssssss..",
          ".ssssss..",
        ],
        parts: {
          pole: [
            { 0: "........k", 1: "........k" },
            { 0: ".........", 1: "........r" },
            { 0: ".......rk", 1: "........k" },
          ],
          hands: [
            { 10: z(9, 8, "k"), 11: z(9, 8, "k"), 12: z(9, 8, "k"), 13: z(9, 6, "kkk") },
            { 13: z(9, 4, "kkkkk"), 14: z(9, 8, "k"), 15: z(9, 8, "k") },
            { 11: z(9, 8, "k"), 12: z(9, 8, "k"), 13: z(9, 7, "kk"), 14: z(9, 8, "k") },
          ],
          door: [
            { 19: z(9, 7, "s."), 20: z(9, 7, ".."), 21: z(9, 7, ".."), 22: z(9, 7, ".."), 23: z(9, 7, "..") },
            { 19: z(9, 7, "ss"), 20: z(9, 7, "s."), 21: z(9, 7, ".."), 22: z(9, 7, ".."), 23: z(9, 7, "..") },
            { 19: z(9, 7, "ss"), 20: z(9, 7, "s."), 21: z(9, 7, "s."), 22: z(9, 7, "s."), 23: z(9, 7, "s.") },
          ],
        },
      },
    },
  },
];

// A line of exactly w cells is already the left half.
function checkWidth(line: string, w: number, where: string): string {
  if (line.length !== w) throw new Error(`${where}: line "${line}" is ${line.length} wide, expected ${w}`);
  return line;
}

const objects = ART.map((art) => ({
  id: art.id,
  name: art.name,
  categories: art.categories,
  holeColor: art.holeColor,
  sizes: Object.fromEntries(
    Object.entries(art.sizes).map(([key, size]) => {
      const { w, h } = DIMS[key as keyof typeof DIMS];
      if (size.base.length !== h) throw new Error(`${art.id} ${key}: ${size.base.length} rows, expected ${h}`);
      const base = size.base.map((line, row) => [...checkWidth(line, w, `${art.id} ${key} base row ${row}`)]);
      const parts = Object.entries(size.parts).map(([id, variants]) => {
        // Zone: every position where any variant has a character other than a space.
        const zone = new Set<string>();
        variants.forEach((rows, index) => {
          for (const [row, line] of Object.entries(rows)) {
            checkWidth(line, w, `${art.id} ${key} ${id}[${index}] row ${row}`);
            if (Number(row) >= h) throw new Error(`${art.id} ${key} ${id}: row ${row} outside the frame`);
            [...line].forEach((ch, col) => {
              if (ch !== " ") zone.add(`${col},${row}`);
            });
          }
        });
        const lines = variants.map((rows) => {
          const grid = Array.from({ length: h }, () => ".".repeat(w));
          for (const [row, line] of Object.entries(rows)) {
            grid[Number(row)] = [...line].map((ch) => (ch === " " ? "." : ch)).join("");
          }
          return grid;
        });
        for (const place of zone) {
          const [col, row] = place.split(",").map(Number);
          base[row][col] = ".";
        }
        return { id, variants: lines.map((grid) => ({ lines: grid })) };
      });
      return [key, { width: w, height: h, base: base.map((row) => row.join("")), parts }];
    }),
  ),
}));

const here = import.meta.dirname;
fs.writeFileSync(
  nodePath.join(here, "mockup-drawings.json"),
  JSON.stringify(
    { approved: true, note: "szablony-przyroda-domy mockup, hand-drawn in build-drawings.mts (accepted by the user in Phase 1)", objects },
    null,
    1,
  ),
);
console.log("written", objects.length, "objects", nodePath.join(here, "mockup-drawings.json"));
