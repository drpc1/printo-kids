// The category rule with pictures of the shadows catalog (GitHub 498). Rows are written by hand, so the test does not
// repeat the code under test; the generator is checked against an independent count of categories.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { SHADOW_FAMILIES } from "../shadows/families.ts";
import { generateOddOneOutCard } from "./generate.ts";
import { oddOneOutLevelById } from "./levels.ts";
import { PICTURE_CATEGORIES, pictureCategoryOf, picturesOfCategory } from "../drawings/categories.ts";
import { pictureShadowDifference, MIN_PICTURE_SHADOW_DIFFERENCE } from "./pictures.ts";
import { oddOneOutCardProblems, oddOneOutRowProblems, type OddItem, type OddRow } from "./rules.ts";

function pic(id: string, size: "big" | "small" = "big"): OddItem {
  return { shape: null, icon: null, picture: id, size, count: 1, crayon: null };
}

function icon(id: string): OddItem {
  return { shape: null, icon: id, size: "big", count: 1, crayon: null };
}

function categoryRow(answer: number, ...items: OddItem[]): OddRow {
  return { rule: "category", items, answer };
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

void describe("picture categories", () => {
  void test("every family is in at most one category and exists", () => {
    const familyIds = new Set(SHADOW_FAMILIES.map((family) => family.id));
    const seen = new Set<string>();
    for (const category of PICTURE_CATEGORIES) {
      for (const id of category.familyIds) {
        assert.ok(familyIds.has(id), `${category.id}: unknown family ${id}`);
        assert.ok(!seen.has(id), `family ${id} is in two categories`);
        seen.add(id);
      }
    }
  });

  void test("every category has enough pictures for a row and no picture is in two categories", () => {
    const owner = new Map<string, string>();
    for (const category of PICTURE_CATEGORIES) {
      assert.ok(picturesOfCategory(category.id).length >= 10, category.id);
      for (const picture of picturesOfCategory(category.id)) {
        assert.equal(owner.get(picture.id), undefined, `${picture.id} is in two categories`);
        owner.set(picture.id, category.id);
        assert.equal(pictureCategoryOf(picture.id), category.id);
      }
    }
  });
});

void describe("oddOneOutRowProblems: rows of pictures", () => {
  void test("one fruit among clothes is a clear row", () => {
    const items = [pic("koszulka-2"), pic("spodnie-2"), pic("jablko-2"), pic("sukienka-2")];
    assert.deepEqual(oddOneOutRowProblems(categoryRow(2, ...items), false), []);
    assert.deepEqual(oddOneOutRowProblems(categoryRow(2, ...items), true), []);
  });

  void test("sizes in pairs are a distractor, not an answer", () => {
    const items = [pic("koszulka-2", "small"), pic("spodnie-2"), pic("jablko-2", "small"), pic("sukienka-2")];
    assert.deepEqual(oddOneOutRowProblems(categoryRow(2, ...items), false), []);
  });

  void test("an icon among pictures is a mixed row", () => {
    const items = [pic("koszulka-2"), pic("spodnie-2"), pic("jablko-2"), icon("kot")];
    assert.ok(oddOneOutRowProblems(categoryRow(2, ...items), false).includes("mixed-sources"));
  });

  void test("two pictures from the odd category are not a clear row", () => {
    const items = [pic("koszulka-2"), pic("spodnie-2"), pic("jablko-2"), pic("gruszka-2")];
    assert.ok(oddOneOutRowProblems(categoryRow(2, ...items), false).includes("category-row"));
  });

  void test("the same picture twice is not a clear row", () => {
    const items = [pic("koszulka-2"), pic("koszulka-2"), pic("jablko-2"), pic("spodnie-2")];
    assert.ok(oddOneOutRowProblems(categoryRow(2, ...items), false).includes("category-row"));
  });

  void test("two shadows that read as one are not a clear row", () => {
    const [first, second] =
      picturesOfCategory("pojazdy")
        .flatMap((left, index, all) => all.slice(index + 1).map((right) => [left, right] as const))
        .find(([left, right]) => pictureShadowDifference(left.id, right.id) < MIN_PICTURE_SHADOW_DIFFERENCE) ?? [];
    assert.ok(first !== undefined && second !== undefined, "the catalog has a close pair among vehicles");
    const items = [pic(first.id), pic(second.id), pic("kubek-2"), pic("auta-1")];
    assert.ok(oddOneOutRowProblems(categoryRow(2, ...items), false).includes("similar-shadows"));
  });

  void test("a picture outside the rule or a group of pictures is a broken item", () => {
    assert.ok(
      oddOneOutRowProblems(categoryRow(1, pic("koszulka-2"), pic("nie-ma-takiego")), false).includes("item-kind"),
    );
    const group: OddItem = { shape: null, icon: null, picture: "koszulka-2", size: "big", count: 2, crayon: null };
    assert.ok(oddOneOutRowProblems(categoryRow(0, group, pic("spodnie-2")), false).includes("item-kind"));
  });

  void test("a picture with a crayon is a broken item", () => {
    const colored: OddItem = { ...pic("koszulka-2"), crayon: "red" };
    assert.ok(oddOneOutRowProblems(categoryRow(0, colored, pic("spodnie-2")), true).includes("item-kind"));
  });
});

void describe("generated cards with pictures", () => {
  const level = oddOneOutLevelById("trudny");

  for (const colors of [false, true]) {
    void test(`colors ${String(colors)}: 200 cards keep every rule, rows of pictures have one odd category`, () => {
      let rowsOfPictures = 0;
      let rowsOfIcons = 0;
      for (let seed = 1; seed <= 200; seed += 1) {
        const card = generateOddOneOutCard(mulberry32(seed), null, level, colors);
        assert.ok(card, `seed ${seed}`);
        assert.deepEqual(oddOneOutCardProblems(card, level, colors), [], `seed ${seed}`);
        for (const row of card.rows.filter((candidate) => candidate.rule === "category")) {
          if (row.items.every((item) => item.picture != null)) {
            rowsOfPictures += 1;
            // Independent oracle: count the categories by hand, exactly one of them stands once and it is the answer.
            const categories = row.items.map((item) => pictureCategoryOf(item.picture ?? ""));
            assert.ok(categories.every((category) => category !== undefined));
            const lone = categories.flatMap((category, index) =>
              categories.filter((other) => other === category).length === 1 ? [index] : [],
            );
            assert.deepEqual(lone, [row.answer], `seed ${seed}`);
          } else {
            rowsOfIcons += 1;
          }
        }
      }
      assert.ok(rowsOfPictures > 0 && rowsOfIcons > 0, "both sources show up");
    });
  }
});
