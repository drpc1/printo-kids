// Cards from the real generator on many seeds, checked without missingPieceCardProblems where the rule is simple.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { seeded } from "../count/test-random.ts";
import { cpuClock } from "../cpu-clock.ts";
import { answerOf, missingPieceCardKey, missingPieceCardProblems, type MissingPieceCard } from "./card.ts";
import { generateMissingPieceCard, puzzleHoles } from "./generate.ts";
import { MISSING_PIECE_LEVELS, missingPieceLevelById, type MissingPieceLevelId } from "./levels.ts";
import { sameCell } from "./measure.ts";
import { familyOfPicture, MISSING_PIECE_PICTURES, TELLING_PARTS, tellingPartAt } from "./pictures.ts";

const SEEDS = 500;

const holesOfLevel = (id: MissingPieceLevelId) =>
  MISSING_PIECE_PICTURES.flatMap((pictureId) => puzzleHoles(pictureId, missingPieceLevelById(id)));

void describe("holes the generator may use", () => {
  // The numbers of phase 1 (plan.md, „Ustalenia z fazy 1”): another number means another set of pieces than approved.
  for (const [id, count] of [
    ["latwy", 110],
    ["sredni", 1868],
    ["trudny", 3792],
  ] as const) {
    void test(`${id}: ${count}, as measured in phase 1`, () => {
      assert.equal(holesOfLevel(id).length, count);
    });
  }

  void test("every entry of the list of parts makes a puzzle, without the struck out pieces", () => {
    const easy = missingPieceLevelById("latwy");
    for (const { pictureId, cell, without = [] } of TELLING_PARTS) {
      const found = puzzleHoles(pictureId, easy).find(({ hole }) => sameCell(hole, cell));
      assert.ok(found !== undefined && found.wrong.length > 0, pictureId);
      assert.ok(!found.wrong.flat().some((piece) => without.some((struck) => sameCell(struck, piece))), pictureId);
    }
  });
});

void describe("generateMissingPieceCard", () => {
  const cards = new Map<MissingPieceLevelId, MissingPieceCard[]>();
  let slowest = 0;
  for (const level of MISSING_PIECE_LEVELS) {
    const drawn: MissingPieceCard[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const start = cpuClock();
      const card = generateMissingPieceCard(seeded(seed), level);
      slowest = Math.max(slowest, cpuClock() - start);
      if (card !== null) drawn.push(card);
    }
    cards.set(level.id, drawn);
  }
  const cardsOf = (id: MissingPieceLevelId) => cards.get(id) ?? [];

  void test(`never runs out of attempts on ${SEEDS} seeds of every level, and a card takes less than 5 s of CPU time`, () => {
    for (const level of MISSING_PIECE_LEVELS) assert.equal(cardsOf(level.id).length, SEEDS, level.id);
    assert.ok(slowest < 5000, `${slowest} ms`);
  });

  void test("every card keeps the rules", () => {
    for (const level of MISSING_PIECE_LEVELS) {
      for (const card of cardsOf(level.id)) {
        assert.deepEqual(missingPieceCardProblems(card, level), [], missingPieceCardKey(card));
        assert.equal(card.puzzles.length, 3);
        assert.equal(new Set(card.puzzles.map(({ pictureId }) => familyOfPicture(pictureId))).size, 3);
        for (const { hole, pieces } of card.puzzles) {
          assert.equal(pieces.length, 4);
          assert.equal(pieces.filter((piece) => sameCell(piece, hole)).length, 1);
        }
      }
    }
  });

  void test("the easy level always hides a part from the list, the others also hide other fields", () => {
    const named = (id: MissingPieceLevelId) =>
      cardsOf(id).flatMap(({ puzzles }) => puzzles.map((p) => tellingPartAt(p.pictureId, p.hole) !== undefined));
    assert.ok(named("latwy").every(Boolean));
    assert.ok(named("sredni").some((isPart) => !isPart));
    assert.ok(named("sredni").some(Boolean));
  });

  void test("the hard level uses the 4×4 grid", () => {
    const columns = cardsOf("trudny").flatMap(({ puzzles }) => puzzles.map(({ hole }) => hole.col));
    assert.deepEqual([...new Set(columns)].sort(), [0, 1, 2, 3]);
  });

  void test("the right piece stands in every place about equally often", () => {
    for (const level of MISSING_PIECE_LEVELS) {
      const places = [0, 0, 0, 0];
      for (const card of cardsOf(level.id)) for (const place of answerOf(card)) places[place]++;
      const expected = (3 * SEEDS) / 4;
      assert.ok(
        places.every((count) => Math.abs(count - expected) < expected * 0.2),
        `${level.id}: ${places.join(", ")}`,
      );
    }
  });

  void test("the cards are varied: families, pictures, holes of a picture and wrong pieces of a hole", () => {
    for (const level of MISSING_PIECE_LEVELS) {
      const puzzles = cardsOf(level.id).flatMap((card) => card.puzzles);
      const distinct = (name: (puzzle: (typeof puzzles)[number]) => string | undefined) =>
        new Set(puzzles.map(name)).size;
      const hole = (puzzle: (typeof puzzles)[number]) => `${puzzle.pictureId} ${puzzle.hole.col},${puzzle.hole.row}`;
      const families = distinct(({ pictureId }) => familyOfPicture(pictureId));
      const pictures = distinct(({ pictureId }) => pictureId);
      const holes = distinct(hole);
      const sets = distinct((puzzle) =>
        [hole(puzzle), ...puzzle.pieces.map(({ col, row }) => `${col},${row}`).sort()].join(" "),
      );
      // Every family with a hole appears, most pictures do, and neither the hole nor the wrong pieces are fixed.
      assert.equal(families, { latwy: 50, sredni: 69, trudny: 71 }[level.id], level.id);
      assert.ok(pictures >= { latwy: 100, sredni: 280, trudny: 370 }[level.id], `${level.id}: ${pictures} pictures`);
      if (level.holes === "dowolne") assert.ok(holes > 2 * pictures, `${level.id}: ${holes} holes`);
      assert.ok(sets > 1.2 * holes, `${level.id}: ${sets} sets of pieces`);
    }
  });

  void test("the next card differs from the previous one", () => {
    const level = missingPieceLevelById("latwy");
    for (let seed = 1; seed <= 20; seed++) {
      const first = generateMissingPieceCard(seeded(seed), level);
      assert.ok(first);
      const second = generateMissingPieceCard(seeded(seed), level, missingPieceCardKey(first));
      assert.ok(second);
      assert.notEqual(missingPieceCardKey(second), missingPieceCardKey(first));
    }
  });
});
