// Every rule of the "Sklepik" card has a card that breaks it and gets its code.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { answerOf, shopCardKey, shopCardProblems, type ShopCard, type ShopProblem } from "./card.ts";
import { shopLevelById, shopNominals } from "./levels.ts";

interface Row {
  goodId: string;
  pictureId?: string;
  price: number;
  pile: number[];
}

function cardOf(levelId: ShopCard["levelId"], currency: ShopCard["currency"], rows: Row[]): ShopCard {
  return {
    levelId,
    currency,
    goods: rows.map(({ goodId, pictureId, price }) => ({ goodId, pictureId: pictureId ?? `${goodId}-2`, price })),
    piles: rows.map(({ pile }) => pile),
    pileOrder: rows.map((_, index) => (index + 1) % rows.length),
  };
}

const APPLE: Row = { goodId: "jablko", price: 2, pile: [1, 1] };
const BROCCOLI: Row = { goodId: "brokul", price: 4, pile: [2, 2] };
const BREAD: Row = { goodId: "chleb", price: 7, pile: [5, 2] };
const PENCIL: Row = { goodId: "olowek", price: 3, pile: [2, 1] };

/** Level 2 in złoty. */
const LEVEL2 = [APPLE, BROCCOLI, BREAD, PENCIL];

/** Level 1 in złoty: one single coin above 1, the other piles of ones. */
const LEVEL1: Row[] = [
  { goodId: "brokul", price: 5, pile: [5] },
  { goodId: "rogalik", price: 3, pile: [1, 1, 1] },
  { goodId: "lody", pictureId: "lody-galki-2", price: 4, pile: [1, 1, 1, 1] },
  { goodId: "banan", price: 2, pile: [1, 1] },
];

const problemsOf = (card: ShopCard, level = card.levelId): readonly ShopProblem[] =>
  [...shopCardProblems(card, shopLevelById(level))].sort();

const level2 = (rows: Row[] = LEVEL2): ShopCard => cardOf("poziom2", "pln", rows);
const level1 = (rows: Row[] = LEVEL1): ShopCard => cardOf("poziom1", "pln", rows);
const replaced = (rows: Row[], index: number, row: Partial<Row>): Row[] =>
  rows.map((current, i) => (i === index ? { ...current, ...row } : current));

function expect(card: ShopCard, codes: ShopProblem[], level = card.levelId): void {
  assert.deepEqual(problemsOf(card, level), [...codes].sort());
}

void describe("shop card rules", () => {
  void test("the base cards are legal", () => {
    expect(level1(), []);
    expect(level2(), []);
  });

  void test("1: the level of the card is the level on the bar", () => {
    expect({ ...level2(), levelId: "poziom3" }, ["settings-mismatch"], "poziom2");
  });

  void test("1: the level has its number of pairs", () => {
    expect(level2(LEVEL2.slice(1)), ["wrong-pair-count"]);
    expect({ ...level2(), piles: level2().piles.slice(1) }, ["pile-not-price", "wrong-pair-count"]);
  });

  void test("1: a price stays in the range of the level", () => {
    expect(level1(replaced(LEVEL1, 0, { goodId: "brokul", price: 6, pile: [5] })), [
      "pile-not-price",
      "price-out-of-level",
    ]);
    expect(level2(replaced(LEVEL2, 0, { price: 1, pile: [1] })), ["price-out-of-level", "wrong-piece-count"]);
  });

  void test("1: a pile is paid with the values of the level", () => {
    const rows = replaced(LEVEL2, 2, { goodId: "truskawki", price: 10, pile: [10, 0] });
    expect(level2(rows), ["wrong-nominal"]);
    // The dollar has no 2.
    assert.deepEqual(shopNominals(shopLevelById("poziom2"), "usd"), [1, 5]);
    assert.ok(problemsOf(cardOf("poziom2", "usd", LEVEL2)).includes("wrong-nominal"));
  });

  void test("1: a pile has as many pieces as the level allows", () => {
    expect(level2(replaced(LEVEL2, 2, { price: 7, pile: [2, 1, 1, 1, 1, 1] })), ["wrong-piece-count"]);
  });

  void test("2: a pile is worth the price", () => {
    expect(level2(replaced(LEVEL2, 2, { pile: [5, 1] })), ["pile-not-price"]);
  });

  void test("2: no two prices are the same", () => {
    expect(level2(replaced(LEVEL2, 3, { price: 2, pile: [1, 1] })), ["duplicate-price"]);
  });

  void test("3: the picture belongs to the good", () => {
    expect(level2(replaced(LEVEL2, 3, { pictureId: "gruszka-2" })), ["same-family", "unknown-good"]);
    expect(level2(replaced(LEVEL2, 3, { pictureId: "nothing" })), ["unknown-good"]);
  });

  void test("3: a price stays in the range of the good", () => {
    expect(level2(replaced(LEVEL2, 0, { price: 6, pile: [5, 1] })), ["price-out-of-good"]);
  });

  void test("3: Level 1 sells small things only", () => {
    // Scissors cost from 5 zł, and they are not a small thing.
    expect(level1(replaced(LEVEL1, 0, { goodId: "nozyczki" })), ["good-not-small"]);
  });

  void test("4: at most one good of a drawing family", () => {
    expect(level2(replaced(LEVEL2, 3, { goodId: "gruszka" })), ["same-family"]);
  });

  void test("4: at most one good of a kind, also from two families", () => {
    const rows = [
      { goodId: "czapka", pictureId: "czapki-3", price: 20, pile: [10, 10] },
      { goodId: "czapka", pictureId: "czapka-2", price: 21, pile: [20, 1] },
      { goodId: "miod", price: 18, pile: [10, 5, 2, 1] },
      { goodId: "ksiazka", price: 25, pile: [20, 5] },
      { goodId: "lalka", price: 30, pile: [20, 10] },
    ];
    expect(cardOf("poziom4", "pln", rows), ["same-good"]);
  });

  void test("4: every two shadows differ enough", () => {
    const rows = [
      { goodId: "pilka-nozna", price: 10, pile: [5, 5] },
      { goodId: "pilka-plazowa", pictureId: "plaza-1", price: 8, pile: [5, 2, 1] },
      { goodId: "autko", price: 9, pile: [5, 2, 2] },
      { goodId: "kwiat", pictureId: "tulipan-2", price: 4, pile: [2, 2] },
    ];
    // The football costs more than 10 zł, so only the shadow code and the price of that good are expected.
    expect(cardOf("poziom2", "pln", rows), ["price-out-of-good", "shadows-too-similar"]);
  });

  void test("5: Level 1 asks for no adding of different values", () => {
    expect(level1(replaced(LEVEL1, 2, { price: 4, pile: [2, 1, 1] })), ["adding-needed"]);
  });

  void test("5: Level 1 has a single piece worth more than 1", () => {
    expect(level1(replaced(LEVEL1, 0, { price: 5, pile: [1, 1, 1, 1, 1] })), ["no-single-piece"]);
    // A single 1 is not enough: the child has to see one piece worth more than 1.
    const rows = [
      { goodId: "banan", price: 1, pile: [1] },
      { goodId: "gruszka", price: 2, pile: [1, 1] },
      LEVEL1[1],
      LEVEL1[2],
    ];
    expect(level1(rows), ["no-single-piece"]);
  });

  void test("5: Level 1 has two piles of several ones", () => {
    const rows = [
      LEVEL1[0],
      LEVEL1[1],
      { goodId: "lody", pictureId: "lody-galki-2", price: 4, pile: [1, 1, 1, 1] },
      { goodId: "banan", price: 2, pile: [2] },
    ];
    expect(level1(rows), []);
    expect(level1(replaced(rows, 2, { price: 1, pile: [1] })), ["price-out-of-good", "too-few-piles-of-ones"]);
  });

  void test("6: the order is a permutation and no pile stands in the row of its good", () => {
    expect({ ...level2(), pileOrder: [1, 1, 3, 0] }, ["pile-order-invalid"]);
    expect({ ...level2(), pileOrder: [0, 2, 3, 1] }, ["pile-in-own-row"]);
  });

  void test("7: every pile fits its frame", () => {
    // Four notes are two rows and the coins a third one, which is too tall for a frame of Level 4.
    const rows = [
      { goodId: "miod", price: 25, pile: [20, 5] },
      { goodId: "autko", price: 15, pile: [10, 5] },
      { goodId: "konewka", price: 17, pile: [10, 5, 2] },
      { goodId: "kaktus", pictureId: "kaktus-okragly-2", price: 22, pile: [20, 2] },
      { goodId: "ksiazka", price: 44, pile: [10, 10, 10, 10, 2, 2] },
    ];
    expect(cardOf("poziom4", "pln", rows), ["pile-too-big"]);
  });

  void test("the key names what the card shows, and the answer is the row of each pile", () => {
    const card = level2();
    assert.equal(shopCardKey(card), shopCardKey(level2()));
    assert.notEqual(shopCardKey(card), shopCardKey({ ...card, pileOrder: [2, 3, 0, 1] }));
    assert.notEqual(shopCardKey(card), shopCardKey({ ...card, currency: "eur" }));
    assert.deepEqual(answerOf(card), [3, 0, 1, 2]);
  });
});
