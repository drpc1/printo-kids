import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { SPEECH_BAND } from "../sheet/speech.ts";
import type { CountCard } from "./card.ts";
import { generateCountCard } from "./generate.ts";
import { iconBounds } from "../odd-one-out/icon-bounds.ts";
import { ICON_BOX, iconById } from "../odd-one-out/icons.ts";
import { iconSquare, layoutCountSheet, type CountRect } from "./layout.ts";
import { COUNT_ANSWER_MODE_IDS, COUNT_LEVELS, countLevelById, type CountLevelId } from "./levels.ts";
import { COUNT_SHEET } from "./sheet.ts";
import { seeded } from "./test-random.ts";

function card(levelId: CountLevelId, seed = 5): CountCard {
  const made = generateCountCard(seeded(seed), countLevelById(levelId));
  assert.ok(made);
  return made;
}

const overlap = (a: CountRect, b: CountRect) =>
  a.x < b.x + b.width - 1e-9 &&
  b.x < a.x + a.width - 1e-9 &&
  a.y < b.y + b.height - 1e-9 &&
  b.y < a.y + a.height - 1e-9;

void describe("layoutCountSheet", () => {
  void test("an icon drawn from its square lands exactly on the picture", () => {
    for (const level of COUNT_LEVELS) {
      for (const picture of layoutCountSheet(card(level.id), "wpisz").pictures) {
        const icon = iconById(picture.iconId);
        assert.ok(icon);
        const bounds = iconBounds(icon);
        const { cx, cy, size } = iconSquare(picture);
        const scale = size / ICON_BOX;
        const drawn = [cx - size / 2 + bounds.x0 * scale, cy - size / 2 + bounds.y0 * scale];
        const sides = [(bounds.x1 - bounds.x0) * scale, (bounds.y1 - bounds.y0) * scale];
        for (const [made, wanted] of [
          [drawn[0], picture.x],
          [drawn[1], picture.y],
          [sides[0], picture.width],
          [sides[1], picture.height],
        ]) {
          assert.ok(Math.abs(made - wanted) < 1e-6, `${picture.iconId}: ${made} != ${wanted}`);
        }
      }
    }
  });

  void test("the band has the height of the shared character size", () => {
    assert.equal(COUNT_SHEET.bandHeight, SPEECH_BAND.characterSize);
  });

  void test("the fields of the levels match the page geometry", () => {
    const { pageHeight, pageWidth, inset, bandHeight, bandGap, rowFieldPad, pile, answers } = COUNT_SHEET;
    const top = inset + bandHeight + bandGap;
    for (const level of COUNT_LEVELS) {
      if (level.mixed) {
        assert.equal(level.field.width, pageWidth - 2 * inset - 2 * pile.pad, level.id);
        const frame = pageHeight - inset - answers.height - pile.gapBelow - top;
        assert.equal(level.field.height, frame - 2 * pile.pad, level.id);
        continue;
      }
      assert.equal(level.field.height, (pageHeight - inset - top) / level.kinds - 2 * rowFieldPad.y, level.id);
      // The field of a row ends before the widest answer box.
      const widest = Math.max(level.dots?.width ?? 0, COUNT_SHEET.choiceBox.width);
      assert.ok(inset + rowFieldPad.x + level.field.width < pageWidth - inset - widest, level.id);
    }
  });

  void test("everything stays inside the 10 mm margin, under the instruction, and no answer covers a picture", () => {
    for (const level of COUNT_LEVELS) {
      for (let seed = 1; seed <= 50; seed += 1) {
        const c = card(level.id, seed);
        for (const mode of COUNT_ANSWER_MODE_IDS) {
          const layout = layoutCountSheet(c, mode);
          const all = [...layout.pictures, ...layout.keys, ...layout.answers];
          for (const rect of all) {
            assert.ok(rect.x >= 10 - 1e-6 && rect.x + rect.width <= 200 + 1e-6, `${level.id} ${mode} ${seed}`);
            assert.ok(rect.y >= 44 - 1e-6 && rect.y + rect.height <= 287 + 1e-6, `${level.id} ${mode} ${seed}`);
          }
          for (const answer of layout.answers) {
            assert.ok(![...layout.pictures, ...layout.keys].some((picture) => overlap(answer, picture)));
          }
          assert.equal(
            layout.pictures.length,
            c.groups.reduce((sum, group) => sum + group.count, 0),
          );
          assert.equal(layout.answers.length, level.kinds);
        }
      }
    }
  });

  void test("the answer mode changes the boxes, never the pictures", () => {
    const c = card("poziom2");
    const [dots, circle, write] = COUNT_ANSWER_MODE_IDS.map((mode) => layoutCountSheet(c, mode));
    assert.deepEqual(circle.pictures, dots.pictures);
    assert.deepEqual(write.pictures, dots.pictures);
    assert.deepEqual(circle.dividers, dots.dividers);
    assert.deepEqual(
      [dots, circle, write].map((layout) => [layout.answers[0].width, layout.answers[0].height]),
      [
        [62, 42],
        [62, 28],
        [32, 28],
      ],
    );
    assert.equal(dots.numbers.length, 0);
    assert.equal(write.numbers.length, 0);
  });

  void test("three numbers of a row stand rising inside its frame", () => {
    const c = card("poziom1");
    const layout = layoutCountSheet(c, "zakresl");
    assert.equal(layout.numbers.length, 12);
    for (const [index, frame] of layout.answers.entries()) {
      const own = layout.numbers.filter((number) => number.group === index);
      assert.deepEqual(
        own.map((number) => number.value),
        c.groups[index].choices,
      );
      assert.ok(own[0].x < own[1].x && own[1].x < own[2].x);
      assert.ok(own[0].x > frame.x && own[2].x < frame.x + frame.width);
    }
    assert.equal(layout.dividers.length, 3);
    assert.equal(layout.pile, null);
    assert.equal(layout.keys.length, 0);
  });

  void test("a mixed level has one field with a picture and a box for every kind under it", () => {
    for (const id of ["poziom3", "poziom4"] as const) {
      const c = card(id);
      const layout = layoutCountSheet(c, "kropki");
      const pile = layout.pile;
      assert.ok(pile);
      assert.deepEqual(layout, layoutCountSheet(c, "zakresl"));
      assert.equal(layout.keys.length, c.groups.length);
      for (const picture of layout.pictures) {
        assert.ok(picture.y + picture.height <= pile.y + pile.height);
      }
      for (const [index, key] of layout.keys.entries()) {
        assert.equal(key.iconId, c.groups[index].iconId);
        assert.equal(Math.max(key.width, key.height), 19);
        assert.ok(key.y > pile.y + pile.height);
        assert.ok(layout.answers[index].y > key.y + key.height);
      }
    }
  });
});
