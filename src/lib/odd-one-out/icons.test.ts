import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  ICON_BOX,
  ICON_CATEGORIES,
  ICON_CATEGORY_NAMES,
  ICON_CRAYONS,
  ICONS,
  iconById,
  iconsOfCategory,
  type IconFigure,
} from "./icons.ts";
import { ODD_ONE_OUT_LEVELS } from "./levels.ts";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** The coordinates a figure certainly reaches (rotation included). Curves of a path are checked at their end points. */
function reach(figure: IconFigure): { x: number; y: number }[] {
  switch (figure.kind) {
    case "circle":
      return [
        { x: figure.cx - figure.r, y: figure.cy - figure.r },
        { x: figure.cx + figure.r, y: figure.cy + figure.r },
      ];
    case "ellipse": {
      // A turned ellipse reaches at most its longer radius in every direction.
      const rx = figure.rotate === undefined ? figure.rx : Math.max(figure.rx, figure.ry);
      const ry = figure.rotate === undefined ? figure.ry : rx;
      return [
        { x: figure.cx - rx, y: figure.cy - ry },
        { x: figure.cx + rx, y: figure.cy + ry },
      ];
    }
    case "rect": {
      if (figure.rotate === undefined) {
        return [
          { x: figure.x, y: figure.y },
          { x: figure.x + figure.width, y: figure.y + figure.height },
        ];
      }
      const cx = figure.x + figure.width / 2;
      const cy = figure.y + figure.height / 2;
      const radius = Math.hypot(figure.width, figure.height) / 2;
      return [
        { x: cx - radius, y: cy - radius },
        { x: cx + radius, y: cy + radius },
      ];
    }
    case "polygon":
      return figure.points.map(([x, y]) => ({ x, y }));
    case "line":
      return [
        { x: figure.x1, y: figure.y1 },
        { x: figure.x2, y: figure.y2 },
      ];
    case "path": {
      const points: { x: number; y: number }[] = [];
      // A command letter may be followed by several argument groups (an implicit repetition: "L 1 2 3 4" is two lines,
      // "C a b c d e f g h i j k l" two curves), so every group is checked, not only the last one of the command.
      const ARITY: Record<string, number> = { M: 2, L: 2, Q: 4, C: 6, A: 7 };
      for (const match of figure.d.matchAll(/([MLQCAZ])([^MLQCAZ]*)/g)) {
        if (match[1] === "Z") {
          continue;
        }
        const numbers = (match[2].match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
        const arity = ARITY[match[1]];
        assert.ok(numbers.length > 0 && numbers.length % arity === 0, `${match[1]} takes groups of ${arity} numbers`);
        // Every group ends in its last pair: M and L have one pair, Q two, C three, A radii, flags and one pair.
        for (let end = arity; end <= numbers.length; end += arity) {
          points.push({ x: numbers[end - 2], y: numbers[end - 1] });
        }
      }
      return points;
    }
  }
}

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

  void test("the six replaced icons are gone and the 25 traced and 16 seasonal ones are in the catalog", () => {
    for (const id of ["ptak", "jablko", "gruszka", "lisc", "grzyb", "kwiat"]) {
      assert.equal(iconById(id), undefined, id);
    }
    const traced = {
      zwierzeta: ["kaczka", "pies", "krowa", "slon", "pszczola", "biedronka", "bocian", "pingwin"],
      jedzenie: ["truskawka", "arbuz", "ser", "babeczka", "pizza", "pisanka"],
      przyroda: ["szyszka", "zoladz", "slonecznik", "stokrotka", "chmura", "tulipan", "balwanek", "platek"],
      kosmos: ["traktor", "ciezarowka", "rower", "planeta", "autobus"],
      budowle: ["kosciol", "wiatrak", "zamek", "pagoda", "blok", "iglo"],
      ubrania: ["czapka", "rekawiczka", "szalik", "but", "kalosze", "kurtka", "sukienka", "skarpetka"],
    };
    for (const [category, ids] of Object.entries(traced)) {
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

  void test("every category has at least 5 icons, so a row of up to 6 pictures can be built from it", () => {
    // A row has itemCount pictures (6 at most); the 5 majority ones come from one category.
    const widest = Math.max(...ODD_ONE_OUT_LEVELS.map((level) => level.itemCount));
    assert.equal(widest, 6);
    for (const category of ICON_CATEGORIES) {
      assert.ok(iconsOfCategory(category).length >= 5, category);
    }
  });

  void test("ids and names are unique and lookups work", () => {
    assert.equal(new Set(ICONS.map((icon) => icon.id)).size, ICONS.length);
    assert.equal(new Set(ICONS.map((icon) => icon.name)).size, ICONS.length);
    assert.equal(iconById("kot")?.category, "zwierzeta");
    assert.equal(iconById("nie ma"), undefined);
  });

  void test("every icon has a silhouette and every figure stays inside the 100 × 100 box", () => {
    for (const icon of ICONS) {
      assert.ok(
        icon.figures.some((figure) => figure.tone === "ink"),
        icon.id,
      );
      for (const figure of icon.figures) {
        const points = reach(figure);
        assert.ok(points.length > 0, `${icon.id} ${figure.kind}`);
        for (const { x, y } of points) {
          assert.ok(
            Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x <= ICON_BOX && y <= ICON_BOX,
            `${icon.id} ${figure.kind} reaches ${x},${y}`,
          );
        }
      }
    }
  });

  void test("every icon has a crayon on its ink figures, taken from the allowed list", () => {
    for (const icon of ICONS) {
      const ink = icon.figures.filter((figure) => figure.tone === "ink");
      assert.ok(
        ink.some((figure) => figure.crayon !== undefined),
        icon.id,
      );
      for (const figure of ink) {
        assert.ok(figure.crayon !== undefined && ICON_CRAYONS.includes(figure.crayon), icon.id + " " + figure.kind);
      }
    }
  });

  void test("polygons have three points or more and strokes have a width", () => {
    for (const icon of ICONS) {
      for (const figure of icon.figures) {
        if (figure.kind === "polygon") {
          assert.ok(figure.points.length >= 3, icon.id);
        }
        if (figure.kind === "path" && figure.strokeWidth !== undefined) {
          assert.ok(figure.strokeWidth > 0, icon.id);
        }
        if (figure.kind === "line") {
          assert.ok(figure.strokeWidth > 0, icon.id);
        }
      }
    }
  });

  void test("the data holds no SVG text", () => {
    assert.ok(!JSON.stringify(ICONS).includes("<"));
  });

  void test("a traced icon has a path with holes, and every renderer draws a filled path even-odd", () => {
    // A hole of a traced icon is a second sub-path inside the outline; it stays a hole only with fill-rule evenodd.
    const withHoles = ICONS.filter((icon) =>
      icon.figures.some((figure) => figure.kind === "path" && (figure.d.match(/M/g) ?? []).length > 1),
    );
    assert.ok(withHoles.length > 0);
    for (const file of ["src/components/OddOneOutPicture.tsx", "src/components/SizeOrderRowPicture.tsx"]) {
      const filled = readFileSync(path.join(repoRoot, file), "utf8")
        .split("\n")
        .filter((row) => row.includes("<path d={figure.d} fill={color}"));
      assert.equal(filled.length, 1, file);
      assert.ok(filled[0].includes(`fillRule="evenodd"`), file);
    }
    const thumbnails = readFileSync(path.join(repoRoot, "scripts/build-thumbnails.mjs"), "utf8")
      .split("\n")
      .filter((row) => row.includes('<path d="${figure.d}" fill="${color}"'));
    assert.equal(thumbnails.length, 1);
    assert.ok(thumbnails[0].includes(`fill-rule="evenodd"`));
  });
});
