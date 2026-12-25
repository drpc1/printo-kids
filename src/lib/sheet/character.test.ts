import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_CHARACTER_IDS,
  CHARACTER_CHOICES,
  characterChoice,
  characterContentLeft,
  characterContentRight,
  characterPickRowsOn,
  characterRow,
  characterSheetSrc,
  OWN_IMAGE_LABEL_KEY,
} from "./character.ts";
import { t } from "../../i18n/t.ts";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

const catalog = [
  { id: "none", label: "Brak", src: null },
  { id: "balwanek", label: "Bałwanek", src: "/characters/balwanek.webp" },
  { id: "mikolaj", label: "Mikołaj", src: "/characters/mikolaj.webp" },
  { id: "renifer", label: "Renifer", src: "/characters/renifer.webp" },
  { id: "pingwin", label: "Pingwin", src: "/characters/pingwin.webp" },
  { id: "niedzwiedz-polarny", label: "Niedźwiedź polarny", src: "/characters/niedzwiedz-polarny.webp" },
  { id: "bocian", label: "Bocian", src: "/characters/bocian.webp" },
  { id: "motyl", label: "Motyl", src: "/characters/motyl.webp" },
  { id: "pszczolka", label: "Pszczółka", src: "/characters/pszczolka.webp" },
  { id: "biedronka", label: "Biedronka", src: "/characters/biedronka.webp" },
  { id: "krab", label: "Krab", src: "/characters/krab.webp" },
  { id: "jez", label: "Jeż", src: "/characters/jez.webp" },
  { id: "lis", label: "Lis", src: "/characters/lis.webp" },
  { id: "wiewiorka", label: "Wiewiórka", src: "/characters/wiewiorka.webp" },
  { id: "babcia", label: "Babcia", src: "/characters/babcia.webp" },
  { id: "dziadek", label: "Dziadek", src: "/characters/dziadek.webp" },
  { id: "mis", label: "Miś", src: "/characters/mis.webp" },
  { id: "amorek", label: "Amorek", src: "/characters/amorek.webp" },
  { id: "zajaczek", label: "Zajączek", src: "/characters/zajaczek.webp" },
  { id: "kurczaczek", label: "Kurczaczek", src: "/characters/kurczaczek.webp" },
  { id: "mama", label: "Mama", src: "/characters/mama.webp" },
  { id: "mis-z-balonem", label: "Miś z balonem", src: "/characters/mis-z-balonem.webp" },
  { id: "tata", label: "Tata", src: "/characters/tata.webp" },
  { id: "sowa", label: "Sowa", src: "/characters/sowa.webp" },
  { id: "dziecko", label: "Chłopiec z plecakiem", src: "/characters/dziecko.webp" },
  { id: "dziewczynka", label: "Dziewczynka z plecakiem", src: "/characters/dziewczynka.webp" },
  { id: "duszek", label: "Duszek", src: "/characters/duszek.webp" },
  { id: "nietoperz", label: "Nietoperz", src: "/characters/nietoperz.webp" },
  { id: "pajak", label: "Pająk na nitce", src: "/characters/pajak.webp" },
  { id: "dinozaur", label: "Dinozaur", src: "/characters/dinozaur.webp" },
  { id: "jednorozec", label: "Jednorożec", src: "/characters/jednorozec.webp" },
  { id: "kot", label: "Kot", src: "/characters/kot.webp" },
  { id: "pies", label: "Pies", src: "/characters/pies.webp" },
  { id: "rakieta", label: "Rakieta", src: "/characters/rakieta.webp" },
  { id: "robot", label: "Robot", src: "/characters/robot.webp" },
  { id: "samochodzik", label: "Samochodzik", src: "/characters/samochodzik.webp" },
  { id: "smok", label: "Smok", src: "/characters/smok.webp" },
  { id: "strazak", label: "Strażak", src: "/characters/strazak.webp" },
  { id: "syrenka", label: "Syrenka", src: "/characters/syrenka.webp" },
  { id: "wrozka", label: "Wróżka", src: "/characters/wrozka.webp" },
] as const;

void describe("character catalog", () => {
  void test("holds Brak, the thirteen seasonal characters, the fifteen event characters and the eleven permanent ones", () => {
    assert.deepEqual(
      CHARACTER_CHOICES.map((row) => ({ id: row.id, label: t("pl", row.labelKey), src: row.src })),
      [...catalog],
    );
  });

  void test("returns the smok sheet file", () => {
    assert.equal(characterSheetSrc("smok"), "/characters/smok.webp");
  });

  void test("catalog drawings start after the empty left margin of the square file", () => {
    assert.equal(characterContentLeft("kot"), 208 / 1024);
    assert.equal(characterContentLeft("syrenka"), 366 / 1024);
    assert.equal(characterContentLeft("none"), 0);
    assert.equal(characterContentLeft("wlasne"), 0);
  });

  void test("an id outside the catalog is Brak", () => {
    assert.equal(characterSheetSrc("poza-katalogiem"), null);

    const row = characterRow("poza-katalogiem");

    assert.equal(row.id, "none");
    assert.equal(t("pl", row.labelKey), "Brak");
    assert.equal(row.src, null);
  });

  void test("every catalog sheet file exists under public", () => {
    for (const row of CHARACTER_CHOICES) {
      if (row.src === null) {
        continue;
      }

      const relative = row.src.startsWith("/") ? row.src.slice(1) : row.src;
      assert.equal(existsSync(path.join(repoRoot, "public", relative)), true, row.src);
    }
  });

  void test("the worksheet generator calls characterSheetSrc and does not repeat catalog file paths", () => {
    const generator = readRepoFile("src/components/WorksheetGenerator.tsx");

    assert.equal(generator.includes("characterSheetSrc("), true);

    for (const row of CHARACTER_CHOICES) {
      if (row.src === null) {
        continue;
      }

      assert.equal(generator.includes(row.src), false, row.src);
    }
  });
});

function readRepoFile(relativePath: string): string {
  return readFileSync(path.join(repoRoot, relativePath), "utf8");
}

void describe("the label the bar shows", () => {
  void test("every catalog id has its own row, so the bar names the chosen character", () => {
    for (const entry of catalog) {
      assert.equal(t("pl", characterRow(entry.id).labelKey), entry.label, entry.id);
    }
  });

  void test("a parent photo is labelled Własny obrazek", () => {
    assert.equal(t("pl", OWN_IMAGE_LABEL_KEY), "Własny obrazek");
  });
});

void describe("characterChoice", () => {
  void test("keeps a catalog id and turns anything else into none", () => {
    assert.equal(characterChoice("kot"), "kot");
    assert.equal(characterChoice("none"), "none");
    assert.equal(characterChoice("kangur"), "none");
    assert.equal(characterChoice(""), "none");
    assert.equal(characterChoice("data:image/png;base64,aaaa"), "none");
  });

  void test("the allowed ids are the catalog ids in catalog order, then wlasne", () => {
    assert.deepEqual(ALLOWED_CHARACTER_IDS, [...CHARACTER_CHOICES.map((option) => option.id), "wlasne"]);
    assert.equal(ALLOWED_CHARACTER_IDS[0], "none");
    const catalogIds: readonly string[] = CHARACTER_CHOICES.map((row) => row.id);
    assert.equal(catalogIds.includes("wlasne"), false);
    assert.equal(characterSheetSrc("wlasne"), null);
    assert.equal(characterChoice("wlasne"), "wlasne");
  });
});

void describe("character drawing margins", () => {
  void test("every catalog character has a drawing narrower than its square file, and own images have no margins", () => {
    for (const row of CHARACTER_CHOICES) {
      if (row.src === null) {
        continue;
      }
      const left = characterContentLeft(row.id);
      const right = characterContentRight(row.id);
      assert.ok(left > 0 && right > 0, `${row.id} has margins on both sides`);
      assert.ok(1 - left - right > 0 && 1 - left - right <= 1, `${row.id} drawing fits the file`);
    }
    assert.equal(characterContentRight("wlasne"), 0);
    assert.equal(characterContentRight("none"), 0);
    assert.equal(characterContentRight("unknown"), 0);
  });

  void test("the right margin of a few characters matches the measured file", () => {
    assert.equal(characterContentRight("dinozaur"), 212 / 1024);
    assert.equal(characterContentRight("samochodzik"), 189 / 1024);
  });
});

void describe("the pick list and the windows of the seasonal characters", () => {
  const ids = (today: Date, selected = "none"): string[] =>
    characterPickRowsOn("pl", today, selected).rows.map((row) => row.id);
  const names = (language: "pl" | "en", today: Date, selected = "none"): string[] =>
    characterPickRowsOn(language, today, selected).rows.map((row) => t(language, row.labelKey));

  void test("10 December: Brak, the characters with a window and then the permanent ones, each in the alphabet of the page", () => {
    const day = new Date(2026, 11, 10);
    assert.deepEqual(names("pl", day), [
      "Brak",
      "Bałwanek",
      "Mikołaj",
      "Niedźwiedź polarny",
      "Pingwin",
      "Renifer",
      "Dinozaur",
      "Jednorożec",
      "Kot",
      "Pies",
      "Rakieta",
      "Robot",
      "Samochodzik",
      "Smok",
      "Strażak",
      "Syrenka",
      "Wróżka",
    ]);
    assert.deepEqual(names("en", day), [
      "None",
      "Father Christmas",
      "Penguin",
      "Polar bear",
      "Reindeer",
      "Snowman",
      "Cat",
      "Dinosaur",
      "Dog",
      "Dragon",
      "Fairy",
      "Firefighter",
      "Mermaid",
      "Robot",
      "Rocket",
      "Toy car",
      "Unicorn",
    ]);
  });
  const AUTUMN = ["jez", "lis", "wiewiorka"];

  void test("autumn, 1 September - 30 November: the autumn characters (Christmas starts on 1 December), 15 rows, a line after Wiewiórka", () => {
    for (const day of [
      new Date(2026, 8, 8),
      new Date(2026, 9, 15),
      new Date(2026, 10, 10),
      new Date(2026, 10, 30, 23, 59),
    ]) {
      const pick = characterPickRowsOn("pl", day, "none");
      assert.equal(pick.rows.length, 15, day.toDateString());
      assert.deepEqual(ids(day).slice(0, 4), ["none", ...AUTUMN], day.toDateString());
      assert.equal(pick.separatorAfter, "wiewiorka", day.toDateString());
    }
  });

  void test("1 December - 6 January: Christmas and winter characters, 17 rows, a line after Renifer", () => {
    for (const day of [new Date(2026, 11, 1), new Date(2026, 11, 31), new Date(2027, 0, 6)]) {
      const pick = characterPickRowsOn("pl", day, "none");
      assert.equal(pick.rows.length, 17, day.toDateString());
      assert.deepEqual(
        ids(day).slice(0, 6),
        ["none", "balwanek", "mikolaj", "niedzwiedz-polarny", "pingwin", "renifer"],
        day.toDateString(),
      );
      assert.equal(pick.separatorAfter, "renifer", day.toDateString());
    }
  });

  void test("24 January - end of February outside the events: Bałwanek, Pingwin and Niedźwiedź polarny, 15 rows, also on 29 February", () => {
    for (const day of [
      new Date(2027, 0, 24),
      new Date(2027, 0, 30, 23, 59),
      new Date(2027, 1, 16),
      new Date(2027, 1, 28),
      new Date(2028, 1, 29),
    ]) {
      const pick = characterPickRowsOn("pl", day, "none");
      assert.equal(pick.rows.length, 15, day.toDateString());
      assert.deepEqual(ids(day).slice(0, 4), ["none", "balwanek", "niedzwiedz-polarny", "pingwin"], day.toDateString());
      assert.equal(pick.separatorAfter, "pingwin", day.toDateString());
    }
  });

  void test("spring is 1 March - 31 May: Bocian, Motyl, Pszczółka, 15 rows", () => {
    for (const day of [new Date(2027, 2, 1), new Date(2027, 4, 5), new Date(2027, 4, 11, 23, 59)]) {
      const pick = characterPickRowsOn("pl", day, "none");
      assert.equal(pick.rows.length, 15, day.toDateString());
      assert.deepEqual(ids(day).slice(0, 4), ["none", "bocian", "motyl", "pszczolka"], day.toDateString());
      assert.equal(pick.separatorAfter, "pszczolka", day.toDateString());
    }
  });

  void test("summer is 1 June - 31 August: Biedronka and Krab, 14 rows", () => {
    for (const day of [
      new Date(2027, 5, 3),
      new Date(2027, 5, 8),
      new Date(2027, 5, 25),
      new Date(2027, 7, 14, 23, 59),
    ]) {
      const pick = characterPickRowsOn("pl", day, "none");
      assert.equal(pick.rows.length, 14, day.toDateString());
      assert.deepEqual(ids(day).slice(0, 3), ["none", "biedronka", "krab"], day.toDateString());
      assert.equal(pick.separatorAfter, "krab", day.toDateString());
    }
  });

  void test("every day of the year has at least one seasonal row, and the windows leave no gap", () => {
    for (let day = new Date(2027, 0, 1); day.getFullYear() === 2027; day.setDate(day.getDate() + 1)) {
      assert.notEqual(characterPickRowsOn("pl", day, "none").separatorAfter, null, day.toDateString());
    }
  });

  void test("a selected Christmas character keeps its row outside the window, in its place among the summer ones", () => {
    const summer = new Date(2026, 6, 1);
    assert.deepEqual(ids(summer, "mikolaj").slice(0, 4), ["none", "biedronka", "krab", "mikolaj"]);
    assert.equal(characterPickRowsOn("pl", summer, "mikolaj").separatorAfter, "mikolaj");
  });

  void test("a selected Pszczółka stays on the list in autumn, among the autumn characters", () => {
    const autumn = new Date(2026, 9, 1);
    assert.deepEqual(ids(autumn, "pszczolka").slice(1, 5), ["jez", "lis", "pszczolka", "wiewiorka"]);
    assert.equal(characterPickRowsOn("pl", autumn, "pszczolka").separatorAfter, "wiewiorka");
    assert.equal(ids(autumn).includes("pszczolka"), false);
  });

  void test("the catalog does not depend on the date: a saved Christmas character is never Brak", () => {
    assert.equal(characterChoice("mikolaj"), "mikolaj");
    assert.equal(characterSheetSrc("renifer"), "/characters/renifer.webp");
    assert.equal(ALLOWED_CHARACTER_IDS.includes("balwanek"), true);
    assert.equal(characterChoice("pingwin"), "pingwin");
  });

  void test("Dzień Babci i Dziadka, 7-23 January: Babcia and Dziadek among the winter characters", () => {
    for (const day of [new Date(2027, 0, 7), new Date(2027, 0, 23, 23, 59)]) {
      const pick = characterPickRowsOn("pl", day, "none");
      assert.equal(ids(day).includes("babcia") && ids(day).includes("dziadek"), true, day.toDateString());
      assert.deepEqual(
        ids(day).slice(1, 6),
        ["babcia", "balwanek", "dziadek", "niedzwiedz-polarny", "pingwin"],
        day.toDateString(),
      );
      assert.equal(pick.separatorAfter, "pingwin", day.toDateString());
    }
    for (const day of [new Date(2027, 0, 6), new Date(2027, 0, 24)]) {
      assert.equal(ids(day).includes("babcia"), false, day.toDateString());
    }
  });

  void test("Walentynki, 31 January - 15 February: Miś and Amorek among the winter characters", () => {
    for (const day of [new Date(2027, 0, 31), new Date(2027, 1, 14), new Date(2027, 1, 15, 23, 59)]) {
      assert.deepEqual(
        ids(day).slice(1, 6),
        ["amorek", "balwanek", "mis", "niedzwiedz-polarny", "pingwin"],
        day.toDateString(),
      );
      assert.equal(characterPickRowsOn("pl", day, "none").separatorAfter, "pingwin", day.toDateString());
    }
    assert.equal(ids(new Date(2027, 1, 16)).includes("amorek"), false);
  });

  void test("Miś has two windows: Walentynki and Dzień Pluszowego Misia (11-26 November)", () => {
    const november = [new Date(2026, 10, 11), new Date(2026, 10, 25), new Date(2026, 10, 26, 23, 59)];
    for (const day of november) {
      assert.deepEqual(ids(day).slice(1, 5), ["jez", "lis", "mis", "wiewiorka"], day.toDateString());
      assert.equal(characterPickRowsOn("pl", day, "none").separatorAfter, "wiewiorka", day.toDateString());
    }
    for (const day of [new Date(2026, 10, 10), new Date(2026, 10, 27), new Date(2027, 5, 1)]) {
      assert.equal(ids(day).includes("mis"), false, day.toDateString());
    }
  });

  void test("Wielkanoc, 8 March - 30 April, covers every date of Easter (22 March - 25 April) with a margin", () => {
    for (const day of [new Date(2027, 2, 8), new Date(2027, 3, 4), new Date(2027, 3, 30, 23, 59)]) {
      assert.deepEqual(
        ids(day).slice(1, 6),
        ["bocian", "kurczaczek", "motyl", "pszczolka", "zajaczek"],
        day.toDateString(),
      );
      assert.equal(characterPickRowsOn("pl", day, "none").separatorAfter, "zajaczek", day.toDateString());
    }
    for (const day of [new Date(2027, 2, 7), new Date(2027, 4, 1)]) {
      assert.equal(ids(day).includes("zajaczek"), false, day.toDateString());
    }
  });

  void test("the single-day occasions have windows of 14 days before and 1 day after: Dzień Mamy, Dziecka, Taty", () => {
    const cases: [string, Date[], Date[], string[]][] = [
      [
        "mama",
        [new Date(2027, 4, 12), new Date(2027, 4, 27, 23, 59)],
        [new Date(2027, 4, 11), new Date(2027, 4, 28)],
        ["mama"],
      ],
      [
        "mis-z-balonem",
        [new Date(2027, 4, 18), new Date(2027, 5, 2, 23, 59)],
        [new Date(2027, 4, 17), new Date(2027, 5, 3)],
        ["mis-z-balonem"],
      ],
      [
        "tata",
        [new Date(2027, 5, 9), new Date(2027, 5, 24, 23, 59)],
        [new Date(2027, 5, 8), new Date(2027, 5, 25)],
        ["tata"],
      ],
    ];
    for (const [id, inside, outside] of cases) {
      for (const day of inside) assert.equal(ids(day).includes(id), true, `${id} ${day.toDateString()}`);
      for (const day of outside) assert.equal(ids(day).includes(id), false, `${id} ${day.toDateString()}`);
    }
  });

  void test("20 May has Mama and Miś z balonem among the spring characters", () => {
    const day = new Date(2027, 4, 20);
    assert.deepEqual(ids(day).slice(1, 6), ["bocian", "mama", "mis-z-balonem", "motyl", "pszczolka"]);
    assert.equal(characterPickRowsOn("pl", day, "none").separatorAfter, "pszczolka");
  });

  void test("Pierwszy dzwonek, 15 August - 7 September: Sowa and both Dziecko rows; Dynioween, 17 October - 1 November: Duszek, Nietoperz, Pająk", () => {
    for (const day of [new Date(2026, 7, 15), new Date(2026, 8, 7, 23, 59)]) {
      for (const id of ["sowa", "dziecko", "dziewczynka"])
        assert.equal(ids(day).includes(id), true, day.toDateString());
    }
    for (const day of [new Date(2026, 7, 14), new Date(2026, 8, 8)]) {
      assert.equal(ids(day).includes("sowa"), false, day.toDateString());
    }
    for (const day of [new Date(2026, 9, 17), new Date(2026, 10, 1, 23, 59)]) {
      assert.deepEqual(
        ids(day).slice(1, 7),
        ["duszek", "jez", "lis", "nietoperz", "pajak", "wiewiorka"],
        day.toDateString(),
      );
    }
    for (const day of [new Date(2026, 9, 16), new Date(2026, 10, 2)]) {
      assert.equal(ids(day).includes("duszek"), false, day.toDateString());
    }
  });

  void test("a selected Zajączek stays on the list outside Easter, in its place among the season characters", () => {
    const summer = new Date(2027, 6, 1);
    assert.deepEqual(ids(summer, "zajaczek").slice(1, 4), ["biedronka", "krab", "zajaczek"]);
    assert.equal(characterPickRowsOn("pl", summer, "zajaczek").separatorAfter, "zajaczek");
    assert.equal(ids(summer).includes("zajaczek"), false);
  });

  void test("at most 3 characters share one window, whatever the occasion", () => {
    const perWindow = new Map<string, number>();
    for (const row of CHARACTER_CHOICES) {
      if (!("window" in row)) continue;
      const windows = "from" in row.window ? [row.window] : row.window;
      for (const window of windows) {
        perWindow.set(JSON.stringify(window), (perWindow.get(JSON.stringify(window)) ?? 0) + 1);
      }
    }
    for (const [window, count] of perWindow) {
      assert.equal(count <= 3, true, window);
    }
  });
});
