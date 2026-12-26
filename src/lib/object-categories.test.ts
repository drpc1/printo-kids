import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { DICTATION_LEVELS } from "./dictation/levels.ts";
import { dictationVariantCount, generateDictationCard, type DictationCard } from "./dictation/generate.ts";
import {
  nonogramCardProblems,
  composeNonogramCard,
  generateNonogramCard,
  nonogramVariants,
} from "./nonogram/generate.ts";
import { composeSimpleNonogramCard, simpleNonogramProblems } from "./nonogram/simple.ts";
import { NONOGRAM_SIZES } from "./nonogram/sizes.ts";
import { generateSymmetryCard, type SymmetryCard } from "./symmetry/generate.ts";
import { SYMMETRY_LEVELS } from "./symmetry/levels.ts";
import {
  OBJECT_CATEGORIES,
  objectCategoryChoices,
  objectCategoryChoicesOn,
  objectCategorySeparatorAfterOn,
  symmetryTemplatesFor,
  visibleCategoryOn,
  type ObjectCategoryChoiceId,
} from "./symmetry/templates.ts";

const DRAWS = 40;
const OBJECT_CATEGORY_CHOICES = objectCategoryChoices("pl");
const CATEGORIES = OBJECT_CATEGORIES.map((category) => category.id);

/** The template id inside a card key: symmetry "level:template:...", nonogram "size:template:...". */
function templateOf(key: string): string {
  return key.split(":")[1];
}

/** A deterministic stream that still visits many draws, so a few draws cover the catalog. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Ids of the objects that list the category themselves, read from the full catalog and not from the filter under test. */
function idsOf(levelId: (typeof SYMMETRY_LEVELS)[number]["id"], category: ObjectCategoryChoiceId): Set<string> {
  const all = symmetryTemplatesFor(levelId, "wszystkie");
  const own = category === "wszystkie" ? all : all.filter((template) => template.categories.includes(category));
  return new Set(own.map((template) => template.id));
}

function drawn<Card>(card: Card | null): Card {
  assert.notEqual(card, null);
  return card as Card;
}

void describe("category choices", () => {
  void test("in English the list is sorted by the English names, windowed categories still first", () => {
    assert.deepEqual(
      objectCategoryChoices("en").map((choice) => choice.label),
      [
        "All",
        "Christmas",
        "Spring",
        "Summer",
        "Winter",
        "Animals",
        "Food",
        "Houses and buildings",
        "Nature",
        "Shapes",
        "Space and machines",
      ],
    );
    assert.equal(objectCategorySeparatorAfterOn("en", new Date(2027, 0, 3)), "zima");
    assert.equal(objectCategorySeparatorAfterOn("en", new Date(2027, 2, 3)), "wiosna");
  });

  void test("in German the list is sorted by the German names, windowed categories still first", () => {
    assert.deepEqual(
      objectCategoryChoices("de").map((choice) => choice.label),
      [
        "Alle",
        "Frühling",
        "Sommer",
        "Weihnachten",
        "Winter",
        "Essen",
        "Formen",
        "Häuser und Gebäude",
        "Natur",
        "Tiere",
        "Weltall und Maschinen",
      ],
    );
  });

  void test("the full list has Wszystkie first, then the categories with a window, then the others, alphabetically, each once", () => {
    assert.equal(OBJECT_CATEGORY_CHOICES[0].id, "wszystkie");
    assert.deepEqual(
      OBJECT_CATEGORY_CHOICES.slice(1)
        .map((choice) => choice.id)
        .sort(),
      [...CATEGORIES].sort(),
    );
    assert.deepEqual(
      OBJECT_CATEGORY_CHOICES.map((choice) => choice.label),
      [
        "Wszystkie",
        "Boże Narodzenie",
        "Lato",
        "Wiosna",
        "Zima",
        "Domy i budowle",
        "Jedzenie",
        "Kosmos i maszyny",
        "Kształty",
        "Przyroda",
        "Zwierzęta",
      ],
    );
  });

  void test("Boże Narodzenie is on the bar from 1 December to 6 January, both ends included, in local time", () => {
    const inside = [
      new Date(2026, 11, 1),
      new Date(2026, 11, 10),
      new Date(2026, 11, 31),
      new Date(2027, 0, 1),
      new Date(2027, 0, 6, 23, 59),
    ];
    const outside = [
      new Date(2026, 10, 15),
      new Date(2026, 10, 30, 23, 59),
      new Date(2027, 0, 7),
      new Date(2027, 6, 10),
    ];
    for (const day of inside) {
      assert.equal(objectCategoryChoicesOn("pl", day)[1].id, "boze-narodzenie", day.toDateString());
    }
    for (const day of outside) {
      const ids = objectCategoryChoicesOn("pl", day).map((choice) => choice.id);
      assert.ok(!ids.includes("boze-narodzenie"), day.toDateString());
      assert.equal(ids[0], "wszystkie");
    }
  });

  void test("Zima is on the bar from 1 December to the end of February, both ends included, also in a leap year", () => {
    const inside = [
      new Date(2026, 11, 1),
      new Date(2027, 0, 6),
      new Date(2027, 0, 7),
      new Date(2027, 1, 28, 23, 59),
      new Date(2028, 1, 29),
    ];
    const outside = [new Date(2026, 10, 30, 23, 59), new Date(2027, 2, 1), new Date(2028, 2, 1), new Date(2027, 6, 10)];
    for (const day of inside) {
      const ids = objectCategoryChoicesOn("pl", day).map((choice) => choice.id);
      assert.ok(ids.includes("zima"), day.toDateString());
    }
    for (const day of outside) {
      const ids = objectCategoryChoicesOn("pl", day).map((choice) => choice.id);
      assert.ok(!ids.includes("zima"), day.toDateString());
    }
  });

  void test("Wiosna is on the bar from 1 March to 31 May, both ends included", () => {
    const inside = [new Date(2027, 2, 1), new Date(2027, 3, 20), new Date(2027, 4, 31, 23, 59)];
    const outside = [
      new Date(2027, 1, 28, 23, 59),
      new Date(2027, 5, 1),
      new Date(2027, 6, 10),
      new Date(2026, 11, 10),
    ];
    for (const day of inside) {
      assert.ok(
        objectCategoryChoicesOn("pl", day).some((choice) => choice.id === "wiosna"),
        day.toDateString(),
      );
    }
    for (const day of outside) {
      assert.ok(!objectCategoryChoicesOn("pl", day).some((choice) => choice.id === "wiosna"), day.toDateString());
    }
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2027, 3, 10)), "wiosna");
  });

  void test("Lato is on the bar from 1 June to 31 August, both ends included, and a remembered one reads as Wszystkie outside", () => {
    const inside = [new Date(2027, 5, 1), new Date(2027, 6, 10), new Date(2027, 7, 31, 23, 59)];
    const outside = [
      new Date(2027, 4, 31, 23, 59),
      new Date(2027, 8, 1),
      new Date(2027, 3, 20),
      new Date(2026, 11, 10),
    ];
    for (const day of inside) {
      assert.ok(
        objectCategoryChoicesOn("pl", day).some((choice) => choice.id === "lato"),
        day.toDateString(),
      );
      assert.equal(visibleCategoryOn("lato", day), "lato", day.toDateString());
    }
    for (const day of outside) {
      assert.ok(!objectCategoryChoicesOn("pl", day).some((choice) => choice.id === "lato"), day.toDateString());
      assert.equal(visibleCategoryOn("lato", day), "wszystkie", day.toDateString());
    }
    assert.equal(objectCategoryChoicesOn("pl", new Date(2027, 6, 10))[1].id, "lato");
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2027, 6, 10)), "lato");
  });

  void test("the line goes under the last seasonal category on the bar and nowhere outside the windows", () => {
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2026, 10, 20)), null);
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2027, 0, 3)), "zima");
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2026, 11, 10)), "zima");
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2027, 1, 10)), "zima");
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2026, 6, 10)), "lato");
    assert.equal(objectCategorySeparatorAfterOn("pl", new Date(2026, 8, 10)), null);
  });

  void test("the bar lists both seasonal categories in December, only Zima in February and neither in summer", () => {
    const seasonal = (day: Date): string[] =>
      objectCategoryChoicesOn("pl", day)
        .map((choice) => choice.id)
        .filter((id) => id === "boze-narodzenie" || id === "zima");
    const fixed = OBJECT_CATEGORY_CHOICES.length - 5;

    assert.deepEqual(seasonal(new Date(2026, 10, 20)), []);
    assert.deepEqual(seasonal(new Date(2026, 11, 10)), ["boze-narodzenie", "zima"]);
    assert.deepEqual(
      objectCategoryChoicesOn("pl", new Date(2026, 11, 10))
        .slice(0, 3)
        .map((choice) => choice.id),
      ["wszystkie", "boze-narodzenie", "zima"],
    );
    assert.deepEqual(seasonal(new Date(2027, 1, 10)), ["zima"]);
    assert.equal(objectCategoryChoicesOn("pl", new Date(2027, 1, 10))[1].id, "zima");
    assert.deepEqual(seasonal(new Date(2027, 6, 10)), []);
    assert.equal(objectCategoryChoicesOn("pl", new Date(2027, 6, 10)).length, fixed + 2);
    assert.equal(objectCategoryChoicesOn("pl", new Date(2027, 8, 10)).length, fixed + 1);
  });

  void test("a remembered category reads as Wszystkie only when its window does not include the day", () => {
    const winter = new Date(2026, 11, 24);
    const summer = new Date(2027, 6, 10);
    const february = new Date(2027, 1, 10);
    assert.equal(visibleCategoryOn("boze-narodzenie", winter), "boze-narodzenie");
    assert.equal(visibleCategoryOn("boze-narodzenie", summer), "wszystkie");
    assert.equal(visibleCategoryOn("boze-narodzenie", february), "wszystkie");
    assert.equal(visibleCategoryOn("zima", winter), "zima");
    assert.equal(visibleCategoryOn("zima", february), "zima");
    assert.equal(visibleCategoryOn("zima", summer), "wszystkie");
    assert.equal(visibleCategoryOn("zwierzeta", summer), "zwierzeta");
    assert.equal(visibleCategoryOn("wszystkie", summer), "wszystkie");
    assert.equal(visibleCategoryOn("wszystkie", winter), "wszystkie");
  });

  void test("Wszystkie draws from the whole catalog all year, Christmas objects included", () => {
    for (const level of SYMMETRY_LEVELS) {
      assert.ok(idsOf(level.id, "wszystkie").has("choinka"), level.id);
      assert.ok(idsOf(level.id, "wszystkie").has("gwiazda"), level.id);
    }
  });

  void test("Wszystkie is every object and each category is a proper non-empty part of it", () => {
    for (const level of SYMMETRY_LEVELS) {
      const all = idsOf(level.id, "wszystkie");
      for (const category of CATEGORIES) {
        const part = idsOf(level.id, category);
        assert.ok(part.size > 0, `${category} has no object at ${level.id}`);
        assert.ok(part.size < all.size, `${category} is not a part of all at ${level.id}`);
        for (const id of part) {
          assert.ok(all.has(id));
        }
      }
    }
  });
});

void describe("symmetry category", () => {
  for (const category of CATEGORIES) {
    for (const level of SYMMETRY_LEVELS) {
      void test(`${category} at ${level.id} draws only its objects and never repeats the last card`, () => {
        const allowed = idsOf(level.id, category);
        const random = seeded(7);
        let previous: string | null = null;
        for (let draw = 0; draw < DRAWS; draw += 1) {
          const card: SymmetryCard = drawn(generateSymmetryCard(random, previous, level, category));
          assert.ok(allowed.has(templateOf(card.key)), card.key);
          assert.notEqual(card.key, previous);
          previous = card.key;
        }
      });
    }
  }

  void test("a category without objects gives no card instead of throwing", () => {
    assert.equal(
      generateSymmetryCard(Math.random, null, SYMMETRY_LEVELS[0], "nieznana" as ObjectCategoryChoiceId),
      null,
    );
  });
});

void describe("nonogram category", () => {
  for (const category of CATEGORIES) {
    for (const size of NONOGRAM_SIZES) {
      void test(`${category} at ${size.id} draws only its objects, with at least two valid cards`, () => {
        const allowed = idsOf(size.templateLevel, category);
        const valid = nonogramVariants(size, category).filter(({ template, variants }) =>
          size.kind === "znaczki"
            ? simpleNonogramProblems(composeSimpleNonogramCard(template, variants, size)).length === 0
            : nonogramCardProblems(composeNonogramCard(template, variants, size)).length === 0,
        );
        assert.ok(valid.length >= 2, `${category} at ${size.id} has ${valid.length} valid card(s)`);
        const random = seeded(11);
        let previous: string | null = null;
        for (let draw = 0; draw < DRAWS; draw += 1) {
          const card: { key: string } = drawn(generateNonogramCard(random, previous, size, category));
          assert.ok(allowed.has(templateOf(card.key)), card.key);
          assert.notEqual(card.key, previous);
          previous = card.key;
        }
      });
    }
  }

  void test("a category without objects gives no card instead of throwing", () => {
    assert.equal(
      generateNonogramCard(Math.random, null, NONOGRAM_SIZES[0], "nieznana" as ObjectCategoryChoiceId),
      null,
    );
  });
});

void describe("dictation category", () => {
  for (const category of CATEGORIES) {
    for (const level of DICTATION_LEVELS) {
      void test(`${category} at ${level.id} has at least two outlines and never repeats the last one`, () => {
        const outlines = dictationVariantCount(level, category).distinctOutlines;
        assert.ok(outlines >= 2, `${category} at ${level.id} has ${outlines} outline(s)`);
        const random = seeded(13);
        let previous: string | null = null;
        const seen = new Set<string>();
        for (let draw = 0; draw < DRAWS; draw += 1) {
          const card: DictationCard = drawn(generateDictationCard(random, previous, level, category));
          assert.notEqual(card.key, previous);
          seen.add(card.key);
          previous = card.key;
        }
        assert.ok(seen.size <= outlines);
      });
    }
  }

  void test("a category narrows the outlines: no category has more than all objects", () => {
    for (const level of DICTATION_LEVELS) {
      const all = dictationVariantCount(level).distinctOutlines;
      for (const category of CATEGORIES) {
        assert.ok(dictationVariantCount(level, category).distinctOutlines < all);
      }
    }
  });

  void test("a category without objects gives no card instead of throwing", () => {
    assert.equal(
      generateDictationCard(Math.random, null, DICTATION_LEVELS[0], "nieznana" as ObjectCategoryChoiceId),
      null,
    );
  });
});
