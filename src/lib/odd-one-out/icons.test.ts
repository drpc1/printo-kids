import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { cardDrawingById } from "../drawings/catalog.ts";
import { ICON_DRAWING_DATA } from "../drawings/icon-pictures.data.ts";
import { ICON_CATEGORIES, ICON_CATEGORY_NAMES, ICONS, iconById, iconsOfCategory } from "./icons.ts";
import { ODD_ONE_OUT_LEVELS } from "./levels.ts";
import { MIN_PICTURE_SHADOW_DIFFERENCE, pictureShadowDifference } from "./pictures.ts";

void describe("ICONS", () => {
  void test("six categories with 12, 9, 10, 10, 11 and 8 icons, 60 in all", () => {
    assert.equal(ICONS.length, 60);
    const counts: Record<string, number> = {
      zwierzeta: 12,
      jedzenie: 9,
      przyroda: 10,
      kosmos: 10,
      budowle: 11,
      ubrania: 8,
    };
    for (const category of ICON_CATEGORIES) {
      assert.equal(iconsOfCategory(category).length, counts[category], category);
      assert.ok(ICON_CATEGORY_NAMES[category].length > 0);
    }
    assert.deepEqual(
      ICON_CATEGORIES.map((category) => ICON_CATEGORY_NAMES[category]),
      ["Zwierzęta", "Jedzenie", "Przyroda", "Kosmos i maszyny", "Domy i budowle", "Ubrania"],
    );
  });

  void test("the six replaced icons are gone and the 41 added later are in the catalog", () => {
    for (const id of ["ptak", "jablko", "gruszka", "lisc", "grzyb", "kwiat"]) {
      assert.equal(iconById(id), undefined, id);
    }
    const added = {
      zwierzeta: ["kaczka", "pies", "krowa", "slon", "pszczola", "biedronka", "bocian", "pingwin"],
      jedzenie: ["truskawka", "arbuz", "ser", "babeczka", "pizza", "pisanka"],
      przyroda: ["szyszka", "zoladz", "slonecznik", "stokrotka", "chmura", "tulipan", "balwanek", "platek"],
      kosmos: ["traktor", "ciezarowka", "rower", "planeta", "autobus"],
      budowle: ["kosciol", "wiatrak", "zamek", "pagoda", "blok", "iglo"],
      ubrania: ["czapka", "rekawiczka", "szalik", "but", "kalosze", "kurtka", "sukienka", "skarpetka"],
    };
    for (const [category, ids] of Object.entries(added)) {
      for (const id of ids) {
        assert.equal(iconById(id)?.category, category, id);
      }
    }
    for (const icon of ICONS) {
      assert.match(icon.id, /^[a-z]+$/, "ids have no Polish letters");
    }
  });

  void test("every category has enough different icons for the majority of the widest category row", () => {
    // A category row puts itemCount - 1 different icons of one category next to one icon of another.
    const widest = Math.max(...ODD_ONE_OUT_LEVELS.map((level) => level.itemCount));
    for (const category of ICON_CATEGORIES) {
      assert.ok(iconsOfCategory(category).length >= widest - 1, category);
    }
  });

  void test("ids and names are unique and lookups work", () => {
    assert.equal(new Set(ICONS.map((icon) => icon.id)).size, ICONS.length);
    assert.equal(new Set(ICONS.map((icon) => icon.name)).size, ICONS.length);
    assert.equal(iconById("kot")?.category, "zwierzeta");
    assert.equal(iconById("nie ma"), undefined);
  });

  void test("every icon has a drawing of its own, an image in color and in black", () => {
    assert.equal(new Set(ICONS.map((icon) => icon.drawing)).size, ICONS.length);
    for (const icon of ICONS) {
      assert.ok(cardDrawingById(icon.drawing)?.raster, icon.id);
    }
  });

  void test("the twenty drawings made for the icons stand for the icon they were made for", () => {
    assert.equal(ICON_DRAWING_DATA.length, 20);
    for (const { id, replaces } of ICON_DRAWING_DATA) {
      assert.equal(iconById(replaces)?.drawing, id);
    }
  });

  void test("no two icons read as one in black, so any of them can share a row", () => {
    ICONS.forEach((left, index) => {
      for (const right of ICONS.slice(index + 1)) {
        assert.ok(
          pictureShadowDifference(left.drawing, right.drawing) >= MIN_PICTURE_SHADOW_DIFFERENCE,
          `${left.id} and ${right.id}`,
        );
      }
    });
  });
});
