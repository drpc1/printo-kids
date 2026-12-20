import { drawing, type SymmetryObjectSizes, type SymmetryTemplate } from "../template-format.ts";

// Lato. Drawn from the approved mockup (context/archive/2026-12-12-gh563-lato/mockup-drawings.json, approved 2026-12-13): the
// first variant of every part gives the mockup picture. Half sizes as in the other catalog files: 4 by 12 (4 lat),
// 6 by 15 (5 and 6 lat), 9 by 24 (7 lat). The strawberry, the pineapple, the cactus, the sunflower, the lighthouse and
// the ladybird stay in their own files with Lato added. The category has a date window (see OBJECT_CATEGORIES).

const SLONCE_4: SymmetryTemplate = {
  id: "slonce",
  width: 4,
  height: 12,
  holeColor: "brown",
  categories: ["lato"],
  base: drawing(["..yy", ".y..", "oy..", "oy..", ".y..", "..yy"], 2),
  parts: [
    {
      id: "rays",
      variants: [
        drawing(["...o", "...o", "....", "....", "....", "....", "....", "....", "...o", "...o"]),
        drawing(["...o", "....", "....", "....", "....", "....", "....", "...o"], 1),
      ],
    },
    {
      id: "diagonal",
      variants: [
        drawing([".o..", ".o..", "....", "....", "....", "....", ".o..", ".o.."], 1),
        drawing([".o..", "....", "....", "....", "....", ".o.."], 2),
      ],
    },
    {
      id: "face",
      variants: [
        drawing(["...y", "..yy", "...y", "..y."], 3),
        drawing(["...y", "..yy", "..y.", "..yy"], 3),
        drawing(["...y", "...y", "..yy", "..y."], 3),
      ],
    },
  ],
};

const SLONCE_6: SymmetryTemplate = {
  id: "slonce",
  width: 6,
  height: 15,
  holeColor: "brown",
  categories: ["lato"],
  base: drawing([
    ".....o",
    ".....o",
    "....yy",
    "...yyy",
    "..y...",
    "ooy...",
    "ooyyyy",
    "..y...",
    "......",
    "....yy",
    ".....o",
    ".....o",
  ]),
  parts: [
    {
      id: "diagonal",
      variants: [
        drawing(
          [".o....", ".oo...", "..o...", "......", "......", "......", "......", "..o...", ".oo...", ".o...."],
          1,
        ),
        drawing([".oo...", "..o...", "......", "......", "......", "......", "..o...", ".oo..."], 2),
      ],
    },
    {
      id: "eyes",
      variants: [drawing(["...y.y", "...y.y"], 4), drawing([".....y", ".....y"], 4), drawing([".....y"], 5)],
    },
    {
      id: "mouth",
      variants: [drawing([".....y", "...y.."], 7), drawing(["...yy.", "...yy."], 7)],
    },
  ],
};

const SLONCE_9: SymmetryTemplate = {
  id: "slonce",
  width: 9,
  height: 24,
  holeColor: "brown",
  categories: ["lato"],
  base: drawing([
    "........o",
    "........o",
    ".......oo",
    "......yyy",
    ".....yyyy",
    "....yyyyy",
    "...yy....",
    ".o.yy....",
    "oooyyyyyy",
    "oooyyyyyy",
    ".o.yy....",
    "...yy....",
    "....yyyyy",
    ".....yyyy",
    "......yyy",
    ".......oo",
    "........o",
    "........o",
  ]),
  parts: [
    {
      id: "diagonal",
      variants: [
        drawing(
          [
            "..oo.....",
            "..ooo....",
            "...oo....",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            "...oo....",
            "..ooo....",
            "..oo.....",
          ],
          2,
        ),
        drawing(
          [
            "...oo....",
            "...oo....",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            ".........",
            "...oo....",
            "...oo....",
          ],
          3,
        ),
      ],
    },
    {
      id: "eyes",
      variants: [
        drawing([".....y..y", ".....y..y"], 6),
        drawing([".....yy.y", ".....yy.y"], 6),
        drawing(["........y"], 7),
      ],
    },
    {
      id: "mouth",
      variants: [
        drawing([".......yy", ".....y..."], 10),
        drawing([".....yyy.", ".....yyy."], 10),
        drawing([".....y...", ".....yy.."], 10),
      ],
    },
  ],
};

const ARBUZ_4: SymmetryTemplate = {
  id: "arbuz",
  width: 4,
  height: 12,
  holeColor: "black",
  categories: ["lato", "jedzenie"],
  base: drawing(["grr.", "g...", "g...", ".g..", ".g..", "..gr", "...g"]),
  parts: [
    {
      id: "bite",
      variants: [drawing(["...r"]), drawing([])],
    },
    {
      id: "seeds",
      variants: [
        drawing(["..rr", ".rrr", "...r", "..rr"], 1),
        drawing([".rrr", "..rr", "..rr", "...r"], 1),
        drawing([".r.r", ".rrr", "...r", "..rr"], 1),
      ],
    },
  ],
};

const ARBUZ_6: SymmetryTemplate = {
  id: "arbuz",
  width: 6,
  height: 15,
  holeColor: "black",
  categories: ["lato", "jedzenie"],
  base: drawing(["grrr..", "grrrr.", "g.....", "g.....", ".g....", ".g....", "..g...", "..ggrr", "...ggg"]),
  parts: [
    {
      id: "bite",
      variants: [drawing(["....rr", ".....r"]), drawing([]), drawing(["....r.", ".....r"])],
    },
    {
      id: "seeds",
      variants: [
        drawing([".r.rrr", ".rrrrr", "..r.rr", "..rrrr", "...rrr"], 2),
        drawing([".rrrrr", ".rr.rr", "..rrrr", "..rr.r", "...rrr"], 2),
        drawing([".rrr.r", ".rrrrr", "..rrrr", "..r.rr", "...rrr"], 2),
      ],
    },
  ],
};

const ARBUZ_9: SymmetryTemplate = {
  id: "arbuz",
  width: 9,
  height: 24,
  holeColor: "black",
  categories: ["lato", "jedzenie"],
  base: drawing([
    "ggrrrr...",
    "ggrrrrr..",
    "ggrrrrrrr",
    "gg.......",
    "gg.......",
    ".ggrrrrrr",
    ".ggrrrrrr",
    ".gg......",
    "..gg.....",
    "..ggrrrrr",
    "...ggrrrr",
    "....ggrrr",
    "....ggggg",
    "......ggg",
  ]),
  parts: [
    {
      id: "bite",
      variants: [drawing(["......rrr", ".......rr"]), drawing([]), drawing(["......r..", ".......rr"])],
    },
    {
      id: "seedsTop",
      variants: [
        drawing(["..r.rr.rr", "..r.rr.rr"], 3),
        drawing(["..rr.rr.r", "..rr.rr.r"], 3),
        drawing(["..rrr.rrr", "..rrr.rrr"], 3),
      ],
    },
    {
      id: "seedsLow",
      variants: [
        drawing(["...rrr.rr", "....rr.rr"], 7),
        drawing(["...rr.rrr", "....r.rrr"], 7),
        drawing(["...r.rrrr", "....rrrrr"], 7),
      ],
    },
  ],
};

const PARASOL_PLAZOWY_4: SymmetryTemplate = {
  id: "parasol-plazowy",
  width: 4,
  height: 12,
  holeColor: null,
  categories: ["lato"],
  base: drawing(["..rb", ".rrb", "rrrb", "rrrb", "....", "...n", "...n", "...n"], 1),
  parts: [
    {
      id: "top",
      variants: [drawing(["...n"]), drawing([])],
    },
    {
      id: "edge",
      variants: [drawing(["rr.b"], 5), drawing(["r.rb"], 5)],
    },
    {
      id: "sand",
      variants: [drawing(["..yy", ".yyy", "yyyy"], 9), drawing(["...n", "..yy", "yyyy"], 9)],
    },
  ],
};

const PARASOL_PLAZOWY_6: SymmetryTemplate = {
  id: "parasol-plazowy",
  width: 6,
  height: 15,
  holeColor: null,
  categories: ["lato"],
  base: drawing(
    ["....br", "..rrbr", ".rrbbr", "rrrbbr", "rrbbbr", "......", ".....n", ".....n", ".....n", ".....n"],
    1,
  ),
  parts: [
    {
      id: "top",
      variants: [drawing([".....n"]), drawing([])],
    },
    {
      id: "edge",
      variants: [drawing(["r.bb.r"], 6), drawing(["rr.b.r"], 6)],
    },
    {
      id: "sand",
      variants: [drawing(["....yy", "..yyyy", "yyyyyy"], 11), drawing([".....n", "...yyy", ".yyyyy"], 11)],
    },
  ],
};

const PARASOL_PLAZOWY_9: SymmetryTemplate = {
  id: "parasol-plazowy",
  width: 9,
  height: 24,
  holeColor: null,
  categories: ["lato"],
  base: drawing(
    [
      ".......br",
      ".....rbbr",
      "...rrrbbr",
      "..rrrbbbr",
      ".rrrrbbbr",
      "rrrrbbbbr",
      "rrrrbbbbr",
      ".........",
      "........n",
      "........n",
      "........n",
      "........n",
      "........n",
      "........n",
      "........n",
      "........n",
      "........n",
    ],
    1,
  ),
  parts: [
    {
      id: "top",
      variants: [drawing(["........n"]), drawing([])],
    },
    {
      id: "edge",
      variants: [drawing(["rrr.bbb.r"], 8), drawing(["rr..bb..r"], 8)],
    },
    {
      id: "sand",
      variants: [
        drawing([".......yy", ".....yyyy", "...yyyyyy", ".yyyyyyyy", "yyyyyyyyy"], 18),
        drawing(["........n", "........n", "......yyy", "...yyyyyy", "yyyyyyyyy"], 18),
        drawing(["........n", ".......yy", "....yyyyy", "..yyyyyyy", "..yyyyyyy"], 18),
      ],
    },
  ],
};

const ROZGWIAZDA_4: SymmetryTemplate = {
  id: "rozgwiazda",
  width: 4,
  height: 12,
  holeColor: "yellow",
  categories: ["lato", "przyroda"],
  base: drawing(["..oo", "oooo", ".oo.", "..oo", ".oo."], 2),
  parts: [
    {
      id: "top",
      variants: [drawing(["...o", "...o"]), drawing(["...o"], 1)],
    },
    {
      id: "legs",
      variants: [drawing(["oo.."], 7), drawing([".o.."], 7)],
    },
    {
      id: "dots",
      variants: [drawing([]), drawing(["...o"], 4)],
    },
  ],
};

const ROZGWIAZDA_6: SymmetryTemplate = {
  id: "rozgwiazda",
  width: 6,
  height: 15,
  holeColor: "yellow",
  categories: ["lato", "przyroda"],
  base: drawing(["....o.", "....oo", "oooooo", "ooo.oo", "..oooo", "...oo.", "...ooo", "..ooo.", ".ooo.."], 2),
  parts: [
    {
      id: "top",
      variants: [drawing([".....o", ".....o"]), drawing([".....o"], 1)],
    },
    {
      id: "tips",
      variants: [
        drawing(["oo....", "......", "......", "......", "......", "......", "......", "......", "oo...."], 3),
        drawing(["oo...."], 3),
        drawing(["oo...."], 11),
      ],
    },
    {
      id: "dots",
      variants: [drawing([".....o"], 7), drawing([]), drawing([".....o"], 2)],
    },
  ],
};

const ROZGWIAZDA_9: SymmetryTemplate = {
  id: "rozgwiazda",
  width: 9,
  height: 24,
  holeColor: "yellow",
  categories: ["lato", "przyroda"],
  base: drawing(
    [
      ".......oo",
      ".......oo",
      "......oo.",
      "......ooo",
      "ooooooooo",
      ".oo.ooooo",
      "..ooooooo",
      "....ooooo",
      "....oooo.",
      "....ooooo",
      "....ooooo",
      "....oooo.",
      "...oooo..",
      "..oooo...",
      ".oooo....",
    ],
    2,
  ),
  parts: [
    {
      id: "top",
      variants: [drawing(["........o", "........o"]), drawing(["........o"], 1)],
    },
    {
      id: "sides",
      variants: [drawing(["oo......."], 5), drawing(["o........"], 7)],
    },
    {
      id: "legs",
      variants: [drawing([".oo......"], 17), drawing([])],
    },
    {
      id: "dots",
      variants: [drawing(["........o"], 10), drawing([]), drawing(["........o"], 4)],
    },
  ],
};

const NAMIOT_4: SymmetryTemplate = {
  id: "namiot",
  width: 4,
  height: 12,
  holeColor: "black",
  categories: ["lato"],
  base: drawing(["...g", "..gg", "..gg", ".ggg", "....", "g...", "g...", "g...", "nnnn"], 2),
  parts: [
    {
      id: "poles",
      variants: [drawing(["..nn"], 1), drawing(["...n", "...n"]), drawing([])],
    },
    {
      id: "door",
      variants: [drawing([".ggg", ".gy.", ".gy.", ".y.."], 6), drawing([".ggg", ".ggg", ".gy.", ".gy."], 6)],
    },
  ],
};

const NAMIOT_6: SymmetryTemplate = {
  id: "namiot",
  width: 6,
  height: 15,
  holeColor: "black",
  categories: ["lato"],
  base: drawing(
    [
      ".....g",
      ".....g",
      "....gg",
      "....gg",
      "...ggg",
      "...ggg",
      "......",
      "......",
      ".g....",
      ".g....",
      "gg....",
      "gg....",
    ],
    2,
  ),
  parts: [
    {
      id: "poles",
      variants: [drawing(["...nn.", "....nn"]), drawing(["....nn"], 1), drawing([".....r", ".....n"])],
    },
    {
      id: "door",
      variants: [
        drawing(["..gggg", "..ggy.", "..ggy.", "..gy..", "..gy..", "..y..."], 8),
        drawing(["..gggg", "..gggg", "..ggy.", "..ggy.", "..ggy.", "..ggy."], 8),
        drawing(["..ggy.", "..ggy.", "..ggy.", "..ggy.", "..gy..", "..gy.."], 8),
      ],
    },
    {
      id: "floor",
      variants: [drawing(["nnnnnn"], 14), drawing([".nnnnn"], 14)],
    },
  ],
};

const NAMIOT_9: SymmetryTemplate = {
  id: "namiot",
  width: 9,
  height: 24,
  holeColor: "black",
  categories: ["lato"],
  base: drawing(
    [
      "........g",
      "........g",
      ".......gg",
      ".......gg",
      "......ggg",
      "......ggg",
      ".....gggg",
      ".....gggg",
      ".........",
      ".........",
      ".........",
      ".........",
      "..g......",
      "..g......",
      ".gg......",
      ".gg......",
      "ggg......",
      "ggg......",
    ],
    4,
  ),
  parts: [
    {
      id: "poles",
      variants: [
        drawing(["....nn...", ".....nn..", "......nn.", ".......nn"]),
        drawing(["......nn.", ".......nn"], 2),
        drawing(["........r", ".......rr", "........n", "........n"]),
      ],
    },
    {
      id: "door",
      variants: [
        drawing(
          [
            "....gggy.",
            "....gggy.",
            "...ggggy.",
            "...gggy..",
            "...gggy..",
            "...gggy..",
            "...ggy...",
            "...ggy...",
            "...gy....",
            "...gy....",
          ],
          12,
        ),
        drawing(
          [
            "....ggggg",
            "....ggggg",
            "...gggggg",
            "...ggggy.",
            "...gggy..",
            "...gggy..",
            "...gggy..",
            "...gggy..",
            "...gggy..",
            "...gggy..",
          ],
          12,
        ),
        drawing(
          [
            "....ggggg",
            "....ggggg",
            "...gggggg",
            "...gggggg",
            "...ggggy.",
            "...gggy..",
            "...ggy...",
            "...gy....",
            "...y.....",
            "...y.....",
          ],
          12,
        ),
      ],
    },
    {
      id: "floor",
      variants: [drawing(["nnnnnnnnn"], 22), drawing([".nnnnnnnn"], 22), drawing(["nnnnnnnnn", "n........"], 22)],
    },
  ],
};

const KRAB_4: SymmetryTemplate = {
  id: "krab",
  width: 4,
  height: 12,
  holeColor: "black",
  categories: ["lato", "zwierzeta"],
  base: drawing([".rrr", "rr.r", "rrrr", ".rrr"], 5),
  parts: [
    {
      id: "claws",
      variants: [
        drawing(["r.r.", "rrr.", ".r.."], 2),
        drawing(["r.r.", "rrr.", ".r..", ".r.."], 1),
        drawing(["rr..", "rr..", ".r.."], 2),
      ],
    },
    {
      id: "top",
      variants: [drawing([]), drawing(["...r"], 4), drawing(["...r", "...r"], 3)],
    },
    {
      id: "legs",
      variants: [drawing([".r.r", ".r.r"], 9), drawing([".rrr", ".r.r"], 9), drawing([".r.r", ".r.r", ".r.r"], 9)],
    },
  ],
};

const KRAB_6: SymmetryTemplate = {
  id: "krab",
  width: 6,
  height: 15,
  holeColor: "black",
  categories: ["lato", "zwierzeta"],
  base: drawing(["..rrrr", ".rr.rr", "rrr.rr", ".rrrrr", "..rrrr"], 6),
  parts: [
    {
      id: "claws",
      variants: [
        drawing(["r.r...", "rrr...", "rrr...", "..r...", "..r...", "..r..."]),
        drawing(["rr.r..", "rrrr..", "rrr...", "..r...", "..r...", "..r..."]),
        drawing(["rr....", "rrr...", "..r...", "..r...", "..r..."], 1),
      ],
    },
    {
      id: "top",
      variants: [drawing([]), drawing(["....rr"], 5), drawing(["....rr", "....rr"], 4)],
    },
    {
      id: "legs",
      variants: [
        drawing(["..r.r.", "..r.r."], 11),
        drawing(["..rrr.", "..r.r.", "..r.r."], 11),
        drawing(["..r.rr", "..r..r", "..r..r"], 11),
      ],
    },
  ],
};

const KRAB_9: SymmetryTemplate = {
  id: "krab",
  width: 9,
  height: 24,
  holeColor: "black",
  categories: ["lato", "zwierzeta"],
  base: drawing(
    ["....rrrrr", "...rrrrrr", "..rrrr.rr", ".rrrrr.rr", ".rrrrrrrr", "..rrrrrrr", "...rrrrrr", "....rrrrr"],
    10,
  ),
  parts: [
    {
      id: "claws",
      variants: [
        drawing(
          ["rr..rr...", "rr..rr...", "rrrrrr...", "rrrrrr...", "....r....", "....r....", "....r....", "....r...."],
          2,
        ),
        drawing(
          [
            "rr..rr...",
            "rr..rr...",
            "rrrrrr...",
            "rrrrrr...",
            ".rrrr....",
            "....r....",
            "....r....",
            "....r....",
            "....r....",
          ],
          1,
        ),
        drawing(
          ["rrr......", "rrrrr....", "rrrrr....", ".rrrr....", "....r....", "....r....", "....r....", "....r...."],
          2,
        ),
      ],
    },
    {
      id: "top",
      variants: [
        drawing([]),
        drawing([".......rr", ".......rr"], 8),
        drawing([".......rr", ".......rr", ".......rr"], 7),
      ],
    },
    {
      id: "legs",
      variants: [
        drawing(["....r.r.r", "....r.r.r", "....r.r.r", "....r.r.r"], 18),
        drawing(["...rr.r.r", "...r..r.r", "...r..r.r", "...r..r.r"], 18),
        drawing(["....r.rrr", "....r.r.r", "....r.r.r", "....r...r"], 18),
      ],
    },
  ],
};

export const LATO: SymmetryObjectSizes = {
  half4: [SLONCE_4, ARBUZ_4, PARASOL_PLAZOWY_4, ROZGWIAZDA_4, NAMIOT_4, KRAB_4],
  half6: [SLONCE_6, ARBUZ_6, PARASOL_PLAZOWY_6, ROZGWIAZDA_6, NAMIOT_6, KRAB_6],
  half9: [SLONCE_9, ARBUZ_9, PARASOL_PLAZOWY_9, ROZGWIAZDA_9, NAMIOT_9, KRAB_9],
};
