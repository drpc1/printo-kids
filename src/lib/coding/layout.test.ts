import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES } from "../../i18n/languages.ts";
import { codingPlainInstruction } from "../sheet/card-instructions.ts";
import { layoutPlainInstruction } from "../sheet/plain-instruction.ts";
import { instructionBoxHeight } from "../sheet/speech.ts";
import { type CodingCard } from "./card.ts";
import { generateCodingCard } from "./generate.ts";
import { layoutCodingSheet, startTextSize, type CodingRect } from "./layout.ts";
import { CODING_LEVELS, CODING_MODES, codingInstructionKey } from "./levels.ts";
import { CODING_BOARD, CODING_SHEET } from "./sheet.ts";
import { t } from "../../i18n/t.ts";
import { levelLabel } from "../level-text.ts";

const EPSILON = 1e-6;
const SHEET = CODING_SHEET;
const WITH_CHARACTER = instructionBoxHeight(true, SHEET.plainInstructionSize);
/** The tallest plain instruction of the card over its languages: the long sentences of Zapisz are broken into two lines. */
const WITHOUT_CHARACTER = instructionBoxHeight(
  false,
  Math.max(
    ...LANGUAGES.flatMap(({ id }) =>
      CODING_LEVELS.flatMap((level) =>
        CODING_MODES.map(
          (mode) => layoutPlainInstruction(codingPlainInstruction(id, codingInstructionKey(level, mode))).height,
        ),
      ),
    ),
  ),
);

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const overlap = (a: CodingRect, b: CodingRect): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

void describe("layoutCodingSheet", () => {
  void test("the instruction box is 26 mm with a character and two 7 mm lines without (the long Zapisz sentences)", () => {
    assert.equal(WITH_CHARACTER, 26);
    assert.ok(
      Math.abs(WITHOUT_CHARACTER - (2 * SHEET.plainInstructionSize + 0.25 * SHEET.plainInstructionSize)) < EPSILON,
    );
  });

  for (const level of CODING_LEVELS) {
    for (const mode of CODING_MODES) {
      for (const [name, boxHeight] of [
        ["with a character", WITH_CHARACTER],
        ["without a character (Start circle)", WITHOUT_CHARACTER],
      ] as const) {
        void test(`${levelLabel("pl", level.name)} ${t("pl", mode.labelKey)} ${name} fits the 10 mm margin`, () => {
          for (const seed of [1, 2, 3, 4, 5, 6]) {
            const card = generateCodingCard(mulberry32(seed), null, level, mode);
            assert.ok(card);
            const layout = layoutCodingSheet(card, boxHeight);
            const areaTop = SHEET.inset + boxHeight + SHEET.bandGap;
            const left = SHEET.inset - EPSILON;
            const right = SHEET.pageWidth - SHEET.inset + EPSILON;
            const bottom = SHEET.pageHeight - SHEET.inset + EPSILON;
            assert.ok(layout.grid.x >= left && layout.grid.x + layout.grid.width <= right);
            assert.ok(layout.grid.y >= areaTop - EPSILON);
            for (const answer of layout.answers) {
              const r = answer.rect;
              assert.ok(r.x >= left && r.x + r.width <= right && r.y + r.height <= bottom);
              assert.ok(r.y >= layout.grid.y + layout.grid.height);
            }
            const lowest = Math.max(...layout.answers.map((a) => a.rect.y + a.rect.height));
            assert.ok(lowest <= SHEET.pageHeight - SHEET.inset + EPSILON);
          }
        });
      }
    }

    void test(`${levelLabel("pl", level.name)}: answer boxes do not overlap and Zapisz example boxes are the first ${level.exampleCells}`, () => {
      for (const mode of CODING_MODES) {
        const card: CodingCard | null = generateCodingCard(mulberry32(7), null, level, mode);
        assert.ok(card);
        const { answers } = layoutCodingSheet(card, WITH_CHARACTER);
        for (const [i, a] of answers.entries()) {
          for (const b of answers.slice(i + 1)) assert.equal(overlap(a.rect, b.rect), false);
        }
        if (mode.id === "zapisz") {
          assert.deepEqual(
            answers.map((a) => a.example),
            answers.map((_, i) => i < level.exampleCells),
          );
          assert.deepEqual(
            answers.map((a) => a.filled),
            answers.map((a) => a.example),
          );
        } else {
          assert.ok(answers.every((a) => a.filled && !a.example));
        }
      }
    });
  }

  void test("Zapisz has one box per step (levels 1-3) or per command (level 4), Wykonaj shows three pictures", () => {
    const zapisz = generateCodingCard(mulberry32(2), null, CODING_LEVELS[0], CODING_MODES[0]);
    assert.ok(zapisz);
    const layout = layoutCodingSheet(zapisz, WITH_CHARACTER);
    assert.equal(layout.answers.length, zapisz.path.length);
    assert.equal(layout.targets.length, 0);
    const wykonaj = generateCodingCard(mulberry32(2), null, CODING_LEVELS[0], CODING_MODES[1]);
    assert.ok(wykonaj);
    assert.equal(layoutCodingSheet(wykonaj, WITH_CHARACTER).targets.length, 3);
    const grouped = generateCodingCard(mulberry32(2), null, CODING_LEVELS[3], CODING_MODES[0]);
    assert.ok(grouped);
    const groupedLayout = layoutCodingSheet(grouped, WITH_CHARACTER);
    assert.ok(groupedLayout.answers.length <= grouped.path.length);
    assert.equal(
      groupedLayout.answers.reduce((sum, a) => sum + a.count, 0),
      grouped.path.length,
    );
  });

  void test("a card with more answers than fit under the grid throws instead of crossing the margin", () => {
    const card = generateCodingCard(mulberry32(2), null, CODING_LEVELS[3], CODING_MODES[1]);
    assert.ok(card);
    // A level 4 path written one arrow per command would need many rows: 10 columns of 18 mm cells leave no room.
    const zigzag = Array.from({ length: 24 }, (_, i) => (i % 2 === 0 ? "R" : "D")) as CodingCard["path"];
    assert.throws(() => layoutCodingSheet({ ...card, path: zigzag }, WITH_CHARACTER), /margin/);
  });
});

void describe("startTextSize", () => {
  const circles = [
    ...CODING_LEVELS.map((level) => ({
      name: levelLabel("pl", level.name),
      cell: level.cell,
      stroke: SHEET.startCircleStroke,
    })),
    { name: "board of the game view", cell: CODING_BOARD.cell, stroke: CODING_BOARD.startCircleStroke },
  ];
  const usual = (cell: number): number => cell * SHEET.startTextShare;
  /** How far the corners of the capital letters are from the centre of the circle. */
  const reachOfWidth = (width: number, size: number): number =>
    Math.hypot((width * size) / 2, size * SHEET.baselineShift);
  const reach = (word: string, size: number): number => reachOfWidth(word.length * SHEET.startLetterWidthRatio, size);
  const inside = (cell: number, stroke: number): number => cell * SHEET.startCircleShare - stroke / 2;

  void test("the start word of every language stays in the circle, at no less than 85% of the usual size", () => {
    for (const { id } of LANGUAGES) {
      const word = t(id, "sheet.label.start");
      for (const { name, cell, stroke } of circles) {
        const size = startTextSize(word, cell, stroke);
        assert.ok(reach(word, size) <= inside(cell, stroke) + EPSILON, `${id} ${name}: outside the circle`);
        assert.ok(size >= 0.85 * usual(cell), `${id} ${name}: ${size} of ${usual(cell)}`);
      }
    }
  });

  void test('"Start" keeps exactly the usual size, on the sheet and on the board', () => {
    for (const { name, cell, stroke } of circles) {
      assert.equal(startTextSize("Start", cell, stroke), usual(cell), name);
    }
  });

  void test("six letters shrink until they touch the circle and stay over 85%; seven do not", () => {
    for (const { name, cell, stroke } of circles) {
      const six = startTextSize("abcdef", cell, stroke);
      assert.ok(six < usual(cell) && six >= 0.85 * usual(cell), `${name}: ${six / usual(cell)}`);
      assert.ok(Math.abs(reach("abcdef", six) - inside(cell, stroke)) < EPSILON, `${name}: not the largest size`);
      assert.ok(startTextSize("abcdefg", cell, stroke) < 0.85 * usual(cell), name);
    }
  });

  void test('the real width of "Départ" in bold stays in the circle', () => {
    // Measured in Chromium in bold Segoe UI and Arial, the wider of the two, as a share of the font size
    // (context/changes/french-version/print-fit).
    const departWidth = 3.24;
    for (const { name, cell, stroke } of circles) {
      const size = startTextSize("Départ", cell, stroke);
      assert.ok(reachOfWidth(departWidth, size) < inside(cell, stroke), `${name}: outside the circle`);
    }
  });
});
