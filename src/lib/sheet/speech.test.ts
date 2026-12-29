import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES } from "../../i18n/languages.ts";
import { allInstructions } from "./card-instructions.ts";
import { CHARACTER_CHOICES, characterContentLeft, characterContentRight, OWN_IMAGE_ID } from "./character.ts";
import {
  bubbleLines,
  estimatedTextWidth,
  fitCellSize,
  instructionBoxHeight,
  instructionLines,
  layoutSpeechBand,
  SPEECH_BAND,
} from "./speech.ts";

const PAGE_WIDTH = 210;
const INSET = 10;
const INNER_HEIGHT = 297 - INSET * 2;

/** Every character with its empty margins, and the parent's own image, which has none: the narrowest bubble. */
const CHARACTERS = [
  ...CHARACTER_CHOICES.filter((row) => row.src !== null).map((row) => ({
    id: row.id,
    contentLeft: characterContentLeft(row.id),
    contentRight: characterContentRight(row.id),
  })),
  { id: OWN_IMAGE_ID as string, contentLeft: 0, contentRight: 0 },
];

/** Room for a line in the bubble of the own image, in mm. */
const OWN_IMAGE_ROOM = 152;

void describe("instruction lines", () => {
  void test("one line per sentence", () => {
    assert.deepEqual(instructionLines("Dorysuj drugą połowę tak, jak w lustrze."), [
      "Dorysuj drugą połowę tak, jak w lustrze.",
    ]);
    assert.deepEqual(instructionLines("Co pasuje w puste pole? Uzupełnij."), ["Co pasuje w puste pole?", "Uzupełnij."]);
    assert.deepEqual(instructionLines("Rysuj po liniach kratki według strzałek. Zacznij od kropki."), [
      "Rysuj po liniach kratki według strzałek.",
      "Zacznij od kropki.",
    ]);
  });

  void test("a no-break space stays in the line and does not end a sentence", () => {
    assert.deepEqual(instructionLines("Aaa bbb\u00a0? Ccc\u00a0: ddd."), ["Aaa bbb\u00a0?", "Ccc\u00a0: ddd."]);
    assert.deepEqual(instructionLines("Aaa.\u00a0Bbb."), ["Aaa.\u00a0Bbb."]);
  });
});

void describe("speech band", () => {
  void test("is 26 mm tall with a character and the plain height without one", () => {
    assert.equal(instructionBoxHeight(true, 7), 26);
    assert.equal(instructionBoxHeight(false, 7), 7);
  });

  void test("the character and the bubble stay inside the margins for every character", () => {
    for (const { id, contentLeft, contentRight } of CHARACTERS) {
      const layout = layoutSpeechBand({
        pageWidth: PAGE_WIDTH,
        inset: INSET,
        top: INSET,
        text: "A.",
        contentLeft,
        contentRight,
      });
      const drawnLeft = layout.character.x + contentLeft * layout.character.width;
      assert.ok(Math.abs(drawnLeft - INSET) < 1e-9, `${id} starts on the margin`);
      assert.equal(layout.character.y, INSET);
      assert.ok(layout.bubble.x + layout.bubble.width <= PAGE_WIDTH - INSET + 1e-9, `${id} bubble right edge`);
      assert.ok(
        layout.bubble.y >= INSET && layout.bubble.y + layout.bubble.height <= INSET + 26,
        `${id} bubble height`,
      );
      const drawnRight = layout.character.x + layout.character.width * (1 - contentRight);
      assert.ok(layout.bubble.x > drawnRight, `${id} bubble starts after the drawing`);
    }
  });

  for (const { id: language } of LANGUAGES) {
    for (const { card, variant, text } of allInstructions(language)) {
      const name = [language, card, variant].filter((part) => part !== null).join(" ");
      void test(`${name}: the instruction fits the bubble of every character and the own image`, () => {
        for (const { id, contentLeft, contentRight } of CHARACTERS) {
          const { lines, maxWidth } = layoutSpeechBand({
            pageWidth: PAGE_WIDTH,
            inset: INSET,
            top: INSET,
            text,
            contentLeft,
            contentRight,
          }).text;
          const where = `${name} ${id}`;
          assert.equal(lines.map((line) => line.text).join(" "), text, `${where}: no word is lost`);
          assert.ok(lines.length <= 2, `${where}: ${lines.length} lines`);
          for (const line of lines) {
            const room = maxWidth - estimatedTextWidth(line.text, line.size);
            assert.ok(room >= 0, `${where}: "${line.text}" is ${(-room).toFixed(1)} mm too wide`);
            // A line that had to shrink keeps 3 mm, and stays readable for a parent holding the page.
            if (line.size !== SPEECH_BAND.textSize) {
              assert.ok(room >= SPEECH_BAND.shrunkReserve - 1e-9, `${where}: only ${room.toFixed(1)} mm spare`);
              assert.ok(line.size >= 5.5, `${where}: ${line.size} mm is too small`);
            }
          }
        }
      });
    }
  }

  void test("the tail points at the character from the bubble's left edge", () => {
    const layout = layoutSpeechBand({
      pageWidth: PAGE_WIDTH,
      inset: INSET,
      top: INSET,
      text: "Jedno zdanie.",
      contentLeft: 0.2,
      contentRight: 0.2,
    });
    assert.equal(layout.tail.baseX, layout.bubble.x);
    assert.ok(layout.tail.tipX < layout.tail.baseX);
    assert.ok(
      layout.tail.baseTopY >= layout.bubble.y && layout.tail.baseBottomY <= layout.bubble.y + layout.bubble.height,
    );
  });

  void test("one sentence is one line on the center and two sentences are two lines of the same size around it", () => {
    const base = { pageWidth: PAGE_WIDTH, inset: INSET, top: INSET, contentLeft: 0, contentRight: 0 };
    const one = layoutSpeechBand({ ...base, text: "A." }).text.lines;
    const two = layoutSpeechBand({ ...base, text: "A. B." }).text.lines;
    assert.deepEqual(one, [{ text: "A.", size: 6.2, y: INSET + 13 }]);
    assert.deepEqual(
      two.map((line) => line.size),
      [6.2, 6.2],
    );
    assert.ok(Math.abs((two[0].y + two[1].y) / 2 - (INSET + 13)) < 1e-9);
  });

  void test("an own image without margins starts its bubble after the whole 26 mm box", () => {
    const layout = layoutSpeechBand({
      pageWidth: PAGE_WIDTH,
      inset: INSET,
      top: INSET,
      text: "A.",
      contentLeft: 0,
      contentRight: 0,
    });
    assert.equal(layout.character.x, INSET);
    assert.equal(layout.bubble.x, INSET + 26 + SPEECH_BAND.tailLength);
  });
});

void describe("bubble lines (decision 2026-12-24)", () => {
  void test("a sentence that fits keeps 6.2 mm on one line, however little room is left", () => {
    // 47 letters are 151.5 mm.
    const sentence = `${"a".repeat(46)}.`;
    assert.deepEqual(bubbleLines(sentence, OWN_IMAGE_ROOM), [{ text: sentence, size: 6.2 }]);
  });

  void test("one sentence that is too wide breaks into two lines after a clause, not inside a row of numbers", () => {
    assert.deepEqual(bubbleLines("Follow the numbers 1, 2, 3… from start to finish.", OWN_IMAGE_ROOM), [
      { text: "Follow the numbers 1, 2, 3…", size: 6.2 },
      { text: "from start to finish.", size: 6.2 },
    ]);
  });

  void test("digits take more room than letters, so a row of numbers breaks sooner than words of the same length", () => {
    // 49 letters are 158.0 mm; seven digits add 1.6 mm (in the wide font of Linux the line ran out of the bubble).
    const room = 159;
    const numbers = "Conta de 5 em 5: 5, 10, 15… do início até à meta.";
    assert.deepEqual(bubbleLines(numbers, room), [
      { text: "Conta de 5 em 5: 5, 10, 15…", size: 6.2 },
      { text: "do início até à meta.", size: 6.2 },
    ]);
    const words = numbers.replace(/\d/g, "a");
    assert.deepEqual(bubbleLines(words, room), [{ text: words, size: 6.2 }]);
  });

  void test("without a clause to break after, the two lines are as even as the words allow", () => {
    assert.deepEqual(
      bubbleLines("aaaaaaaaa bbbbbbbbb ccccccccc ddddddddd eeeeeeeee fffffffff.", OWN_IMAGE_ROOM).map(
        ({ text }) => text,
      ),
      ["aaaaaaaaa bbbbbbbbb ccccccccc", "ddddddddd eeeeeeeee fffffffff."],
    );
  });

  void test("a no-break space is kept and never broken at, so no line starts with a sign", () => {
    // Without the no-break space the most even break would be in front of the sign.
    const colon = "aaaaaaaaaa bbbbbbbbbb cccccc\u00a0: dddddddddd eeeeeeeeee ffffff.";
    assert.deepEqual(
      bubbleLines(colon, OWN_IMAGE_ROOM).map(({ text }) => text),
      ["aaaaaaaaaa bbbbbbbbbb cccccc\u00a0:", "dddddddddd eeeeeeeeee ffffff."],
    );
    const question = "aaaaaaaaaaaaaaaaaaaa bbbbbbbbbbbbbbbbbbb ccccccccccccccc\u00a0?";
    const lines = bubbleLines(question, OWN_IMAGE_ROOM).map(({ text }) => text);
    assert.equal(lines.length, 2);
    assert.equal(lines.join(" "), question);
    for (const line of [
      ...lines,
      ...bubbleLines("aaaa bbbb\u00a0? cccc\u00a0: dddd.", OWN_IMAGE_ROOM).map(({ text }) => text),
    ]) {
      assert.doesNotMatch(line, /^[\s:;?!]/);
    }
  });

  void test("with two sentences only the line that is too wide shrinks, to the largest 0.1 mm step with 3 mm spare", () => {
    assert.deepEqual(
      bubbleLines("Use arrows to show the shortest way to the finish. One arrow is one step.", OWN_IMAGE_ROOM),
      [
        { text: "Use arrows to show the shortest way to the finish.", size: 5.7 },
        { text: "One arrow is one step.", size: 6.2 },
      ],
    );
  });

  void test("one word wider than the bubble cannot break, so it shrinks", () => {
    const [line, ...rest] = bubbleLines("a".repeat(60), OWN_IMAGE_ROOM);
    assert.equal(rest.length, 0);
    assert.equal(line.size, 4.7);
  });
});

void describe("fitCellSize", () => {
  void test("keeps the nominal size when the block fits", () => {
    assert.equal(fitCellSize({ nominal: 14, rows: 14, fixedHeight: 7 + 6 + 36 + 6, innerHeight: INNER_HEIGHT }), 14);
  });

  void test("returns the largest 0.1 mm size that fits the dictation hard level with six rows of commands", () => {
    // 26 band + 6 gap + 6 rows of 8.3 mm + 6 gap above the grid, 26 rows of cells.
    assert.equal(
      fitCellSize({ nominal: 8, rows: 26, fixedHeight: 26 + 6 + 6 * 8.3 + 6, innerHeight: INNER_HEIGHT }),
      7.2,
    );
  });

  void test("returns 7.5 mm for the same level with five rows of commands", () => {
    assert.equal(
      fitCellSize({ nominal: 8, rows: 26, fixedHeight: 26 + 6 + 5 * 8.3 + 6, innerHeight: INNER_HEIGHT }),
      7.5,
    );
  });

  void test("returns the easy and medium sizes for a full list of 55 commands", () => {
    assert.equal(fitCellSize({ nominal: 14, rows: 14, fixedHeight: 26 + 6 + 60 + 6, innerHeight: INNER_HEIGHT }), 12.7);
    assert.equal(fitCellSize({ nominal: 11, rows: 17, fixedHeight: 26 + 6 + 60 + 6, innerHeight: INNER_HEIGHT }), 10.5);
  });

  void test("never returns a negative size", () => {
    assert.equal(fitCellSize({ nominal: 8, rows: 10, fixedHeight: 400, innerHeight: INNER_HEIGHT }), 0);
  });
});

void describe("instruction lines and widths on the edge", () => {
  void test("spaces around and between sentences leave no empty line and no space in a line", () => {
    assert.deepEqual(instructionLines("Ala ma kota. "), ["Ala ma kota."]);
    assert.deepEqual(instructionLines("Co?  Uzupełnij!   Gotowe."), ["Co?", "Uzupełnij!", "Gotowe."]);
    assert.deepEqual(instructionLines(""), []);
  });

  void test("the width of a line is its letters times the size times the average letter width", () => {
    assert.ok(Math.abs(estimatedTextWidth("abcd", 10) - 4 * 10 * 0.52) < 1e-9);
    assert.ok(Math.abs(estimatedTextWidth("abcd", 5) - 4 * 5 * 0.52) < 1e-9);
    assert.equal(estimatedTextWidth("", 10), 0);
  });
});

void describe("the speech band in numbers", () => {
  const near = (actual: number, expected: number, label: string): void => {
    assert.ok(Math.abs(actual - expected) < 1e-9, `${label}: ${actual} is not ${expected}`);
  };
  const input = { pageWidth: 210, inset: 10, top: 20, contentLeft: 0.1, contentRight: 0.1 };

  void test("two sentences: every number of the band, worked out by hand for a 26 mm character with 10% margins", () => {
    const band = layoutSpeechBand({ ...input, text: "A. B." });

    near(band.height, 26, "height");
    near(band.character.x, 7.4, "character x");
    near(band.character.y, 20, "character y");
    near(band.character.width, 26, "character width");
    near(band.bubble.x, 34.8, "bubble x");
    near(band.bubble.y, 22, "bubble y");
    near(band.bubble.width, 165.2, "bubble width");
    near(band.bubble.height, 22, "bubble height");
    near(band.bubble.radius, 5, "bubble radius");
    near(band.tail.tipX, 30.8, "tail tip x");
    near(band.tail.tipY, 34, "tail tip y");
    near(band.tail.baseX, 34.8, "tail base x");
    near(band.tail.baseTopY, 29.5, "tail base top");
    near(band.tail.baseBottomY, 36.5, "tail base bottom");
    near(band.text.x, 117.4, "text x");
    near(band.text.lines[0].size, 6.2, "text size");
    near(band.text.lines[0].y, 29.125, "first line y");
    near(band.text.lines[1].y, 36.875, "second line y");
    near(band.text.maxWidth, 157.2, "text max width");
  });

  void test("one sentence: the same size and a single line on the middle of the band", () => {
    const band = layoutSpeechBand({ ...input, text: "A." });

    assert.equal(band.text.lines.length, 1);
    near(band.text.lines[0].size, 6.2, "text size");
    near(band.text.lines[0].y, 33, "line y");
  });

  void test("three sentences are spread evenly around the middle", () => {
    const band = layoutSpeechBand({ ...input, text: "A. B. C." });
    const pitch = 6.2 * 1.25;

    near(band.text.lines[0].y, 33 - pitch, "first");
    near(band.text.lines[1].y, 33, "second");
    near(band.text.lines[2].y, 33 + pitch, "third");
  });
});

void describe("fitCellSize on the edge of a step", () => {
  void test("a block that fits exactly in a whole tenth of a millimetre keeps that size", () => {
    assert.equal(fitCellSize({ nominal: 8, rows: 10, fixedHeight: 25, innerHeight: 100 }), 7.5);
    assert.equal(fitCellSize({ nominal: 8, rows: 10, fixedHeight: 25.04, innerHeight: 100 }), 7.4);
  });
});
