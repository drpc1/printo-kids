import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CardExhausted, CardInvariantError, VerifiedCard } from "../card-contract.ts";
import { seeded } from "../count/test-random.ts";
import { missingPieceEngine, missingPieceSpec } from "./engine.ts";
import { MISSING_PIECE_LEVELS } from "./levels.ts";

void describe("missing piece engine", () => {
  void test("a card of every level is verified, frozen and keyed", () => {
    for (const { id: level } of MISSING_PIECE_LEVELS) {
      const verified = missingPieceEngine.generate({ level }, seeded(1), null);
      assert.ok(verified instanceof VerifiedCard);
      assert.equal(verified.kind, "brakujacy");
      assert.ok(Object.isFrozen(verified.card.puzzles[0].pieces));
      assert.equal(verified.key, missingPieceSpec.keyOf(verified.card));
      assert.equal(verified.card.levelId, level);
    }
  });

  void test("the next card has another key", () => {
    const first = missingPieceEngine.generate({ level: "trudny" }, seeded(2), null);
    const second = missingPieceEngine.generate({ level: "trudny" }, seeded(2), first.key);
    assert.notEqual(second.key, first.key);
  });

  void test("the content key is the level", () => {
    assert.deepEqual(
      MISSING_PIECE_LEVELS.map(({ id: level }) => missingPieceSpec.contentKey({ level })),
      ["latwy", "sredni", "trudny"],
    );
  });

  void test("every known bad card is refused with its code, and the codes cover the rules", () => {
    for (const bad of missingPieceSpec.knownBad) {
      const codes = missingPieceSpec.problems(bad.card, bad.settings).map((problem) => problem.code);
      assert.ok(codes.includes(bad.expectedCode), `${bad.name}: ${codes.join(", ")}`);
      assert.throws(() => VerifiedCard.require(missingPieceSpec, bad.card, bad.settings), CardInvariantError);
    }
    const expected = missingPieceSpec.knownBad.map((bad) => `${bad.expectedCode}: ${bad.name}`);
    assert.deepEqual(expected, [
      "not-one-right-piece: two right pieces",
      "not-one-right-piece: no right piece",
      "piece-fits-hole: a wrong piece whose edge fits the hole",
      "poor-field: an almost empty hole",
      "same-family: two pictures of one family",
      "struck-out-piece: a piece struck out on the list of parts",
      "piece-mirrors-right: a mirror image of the right piece",
      "pieces-alike: two pieces that look alike",
      "answers-in-one-place: every right piece in the first place",
    ]);
  });

  void test("running out of attempts is CardExhausted", () => {
    // A random source stuck at 0 puts every right piece in the same place, which no card may have.
    assert.throws(() => missingPieceEngine.generate({ level: "latwy" }, () => 0, null), CardExhausted);
  });
});
