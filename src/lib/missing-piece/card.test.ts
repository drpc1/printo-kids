// Every rule of "Brakujący element" has a card that breaks it and gets the code of that rule.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  answerOf,
  missingPieceCardKey,
  missingPieceCardProblems,
  type MissingPieceCard,
  type MissingPieceProblem,
  type MissingPiecePuzzle,
} from "./card.ts";
import { missingPieceLevelById, type MissingPieceLevelId } from "./levels.ts";

/** "col,row" fields; the first is the hole. */
function puzzle(pictureId: string, hole: string, ...pieces: string[]): MissingPiecePuzzle {
  const cell = (text: string) => {
    const [col, row] = text.split(",").map(Number);
    return { col, row };
  };
  return { pictureId, hole: cell(hole), pieces: pieces.map(cell) };
}

const CAT = puzzle("koty-1", "2,0", "0,1", "2,0", "1,1", "1,2");
const TRACTOR = puzzle("traktor-2", "0,2", "0,2", "0,1", "1,1", "2,1");
const TRAIN = puzzle("lokomotywy-3", "0,1", "1,1", "2,1", "0,1", "0,2");

const cardOf = (levelId: MissingPieceLevelId, ...puzzles: MissingPiecePuzzle[]): MissingPieceCard => ({
  levelId,
  puzzles,
});
const problemsOf = (card: MissingPieceCard, levelId = card.levelId) =>
  missingPieceCardProblems(card, missingPieceLevelById(levelId));
/** The problems of a medium card with the first puzzle replaced. */
const problemsWith = (first: MissingPiecePuzzle) => problemsOf(cardOf("sredni", first, TRACTOR, TRAIN));

void describe("rules of the missing piece card", () => {
  void test("a legal card has no problems, and named parts are fine on the medium level too", () => {
    assert.deepEqual(problemsOf(cardOf("latwy", CAT, TRACTOR, TRAIN)), []);
    assert.deepEqual(problemsOf(cardOf("sredni", CAT, TRACTOR, TRAIN)), []);
  });

  void test("rule 1: the card is of the level, with its number of puzzles and different fields of its grid", () => {
    assert.deepEqual(problemsOf(cardOf("latwy", CAT, TRACTOR, TRAIN), "sredni"), ["settings-mismatch"]);
    assert.deepEqual(problemsOf(cardOf("sredni", CAT, TRACTOR)), ["wrong-puzzle-count"]);
    assert.ok(problemsWith(puzzle("koty-1", "2,0", "3,1", "2,0", "1,1", "1,2")).includes("cell-outside-grid"));
    assert.ok(problemsWith(puzzle("koty-1", "2,3", "0,1", "2,3", "1,1", "1,2")).includes("cell-outside-grid"));
    assert.ok(problemsWith(puzzle("koty-1", "2,0", "1,1", "2,0", "1,1", "1,2")).includes("repeated-piece"));
  });

  void test("rule 2: known pictures, each of another family", () => {
    assert.ok(problemsWith({ ...CAT, pictureId: "safari-5" }).includes("unknown-picture"));
    const another = puzzle("lokomotywy-1", "0,1", "0,1", "1,0", "2,1", "1,2");
    assert.ok(problemsWith(another).includes("same-family"));
    assert.ok(problemsWith(TRAIN).includes("same-family"));
  });

  void test("rule 3: no almost empty hole or piece, and on the easy level the hole is a part from the list", () => {
    assert.ok(problemsWith(puzzle("kubek-2", "2,2", "2,2", "0,0", "1,0", "2,0")).includes("poor-field"));
    assert.deepEqual(problemsWith(puzzle("koty-1", "2,0", "0,0", "2,0", "1,1", "1,2")).includes("poor-field"), true);
    const noName = puzzle("koty-1", "1,2", "0,1", "1,2", "1,1", "2,0");
    assert.ok(problemsOf(cardOf("latwy", noName, TRACTOR, TRAIN)).includes("hole-not-a-part"));
    assert.ok(!problemsWith(noName).includes("hole-not-a-part"));
  });

  void test("rule 4: four pieces and exactly one of them from the hole", () => {
    assert.deepEqual(problemsWith({ ...CAT, pieces: CAT.pieces.slice(0, 3) }), ["wrong-piece-count"]);
    assert.ok(problemsWith(puzzle("koty-1", "2,0", "2,0", "2,0", "1,1", "1,2")).includes("not-one-right-piece"));
    assert.deepEqual(problemsWith(puzzle("koty-1", "2,0", "0,1", "1,1", "1,2", "2,2")), ["not-one-right-piece"]);
  });

  void test("rule 5: two pieces that look alike", () => {
    const problems = problemsWith(puzzle("dzbanek-2", "0,0", "0,0", "1,0", "1,1", "2,0"));
    assert.deepEqual(problems, ["pieces-alike"]);
    // Without the right piece, a wrong one that looks like it is still reported.
    const onlyAlike = puzzle("dzbanek-2", "1,0", "0,0", "1,1", "2,0", "0,1");
    assert.ok(problemsWith(onlyAlike).includes("pieces-alike"));
  });

  void test("rule 6: a wrong piece whose edge continues the picture around the hole", () => {
    const problems = problemsWith(puzzle("kubek-2", "0,0", "0,1", "2,0", "1,1", "0,0"));
    assert.deepEqual(problems, ["piece-fits-hole"]);
  });

  void test("rule 7: a wrong piece that mirrors the right one", () => {
    const problems = problemsWith(puzzle("kubek-dwa-uszy-2", "0,1", "0,1", "2,1", "1,0", "1,1"));
    assert.deepEqual(problems, ["piece-mirrors-right"]);
  });

  void test("the list of parts forbids a piece that the measures let pass", () => {
    const tractor = puzzle("traktor-2", "0,2", "0,2", "0,1", "1,1", "2,2");
    assert.deepEqual(problemsOf(cardOf("sredni", CAT, tractor, TRAIN)), ["struck-out-piece"]);
    assert.deepEqual(problemsOf(cardOf("latwy", CAT, tractor, TRAIN)), ["struck-out-piece"]);
  });

  void test("rule 9: the right pieces do not all stand in the same place", () => {
    const moved = (item: MissingPiecePuzzle): MissingPiecePuzzle => ({
      ...item,
      pieces: [item.hole, ...item.pieces.filter((piece) => piece !== item.pieces[answerOf(cardOf("sredni", item))[0]])],
    });
    const card = cardOf("sredni", moved(CAT), moved(TRACTOR), moved(TRAIN));
    assert.deepEqual(problemsOf(card), ["answers-in-one-place"] satisfies MissingPieceProblem[]);
  });

  void test("the grid is that of the level: a hard card may use the fourth column", () => {
    const wide = puzzle("koty-1", "3,0", "3,0", "1,1", "2,2", "3,3");
    assert.ok(!problemsOf(cardOf("trudny", wide, wide, wide)).includes("cell-outside-grid"));
    assert.ok(problemsOf(cardOf("sredni", wide, wide, wide)).includes("cell-outside-grid"));
  });
});

void describe("the card as data", () => {
  void test("the answer is the place of the right piece, -1 when there is none", () => {
    assert.deepEqual(answerOf(cardOf("latwy", CAT, TRACTOR, TRAIN)), [1, 0, 2]);
    assert.deepEqual(answerOf(cardOf("latwy", puzzle("koty-1", "2,0", "0,1", "1,1", "1,2", "2,2"))), [-1]);
  });

  void test("the key names the level, the pictures, the holes and the order of pieces", () => {
    const card = cardOf("latwy", CAT, TRACTOR, TRAIN);
    const others: MissingPieceCard[] = [
      { ...card, levelId: "sredni" },
      cardOf("latwy", TRACTOR, CAT, TRAIN),
      cardOf("latwy", { ...CAT, pictureId: "koty-3" }, TRACTOR, TRAIN),
      cardOf("latwy", { ...CAT, hole: { col: 0, row: 1 } }, TRACTOR, TRAIN),
      cardOf("latwy", { ...CAT, pieces: [...CAT.pieces].reverse() }, TRACTOR, TRAIN),
    ];
    assert.equal(missingPieceCardKey(structuredClone(card)), missingPieceCardKey(card));
    assert.equal(new Set([card, ...others].map(missingPieceCardKey)).size, others.length + 1);
  });
});
