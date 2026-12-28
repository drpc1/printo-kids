// Provenance: count-on-screen (S-80, phase 1). The rules of the on-screen "Policz" game (US-56): the three ways to answer,
// putting dots and taking them away, the way from group to group, marking counted pictures, the check and the keyboard.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { CountCard } from "./card.ts";
import { generateCountCard } from "./generate.ts";
import { COUNT_ANSWER_MODE_IDS, COUNT_LEVELS, type CountAnswerMode, type CountLevelId } from "./levels.ts";
import {
  acceptsDigit,
  canCheck,
  canErase,
  canGoOn,
  canTurn,
  checkPlay,
  chooseNumber,
  COUNT_DOT,
  eraseDigit,
  goOn,
  playInProgress,
  pressKey,
  startPlay,
  tapDots,
  tapGroup,
  toggleMark,
  turnGroup,
  typeDigit,
  type CountDot,
  type CountPlayState,
} from "./play.ts";
import { seeded } from "./test-random.ts";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

function cardOf(id: CountLevelId, seed = 1): CountCard {
  const level = COUNT_LEVELS.find((candidate) => candidate.id === id);
  assert.ok(level);
  const card = generateCountCard(seeded(seed), level);
  assert.ok(card);
  return card;
}

const ROWS = cardOf("poziom1");
const TENS = cardOf("poziom2");
const MIXED = cardOf("poziom4");

const texts = (state: CountPlayState) => state.entries.map((entry) => entry.text);
const dotCounts = (state: CountPlayState) => state.entries.map((entry) => entry.dots.length);
const digits = (state: CountPlayState, typed: string) => Array.from(typed).reduce(typeDigit, state);
/** The digits whose keys are on. */
const on = (state: CountPlayState) => DIGITS.filter((digit) => acceptsDigit(state, digit)).join("");
const apart = (a: CountDot, b: CountDot) => Math.hypot(a.x - b.x, a.y - b.y);

/** Puts `count` dots with taps far enough from each other that none hits another. */
function putDots(state: CountPlayState, count: number): CountPlayState {
  return Array.from({ length: count }, (_, index) => ({ x: 6 + (index % 5) * 10, y: 6 + Math.floor(index / 5) * 10 }))
    .slice(0, count)
    .reduce(tapDots, state);
}

/** Answers the group on view with a number, in the way of the game. */
function give(state: CountPlayState, value: number): CountPlayState {
  if (state.mode === "kropki") return putDots(state, value);
  return state.mode === "zakresl" ? chooseNumber(state, value) : digits(state, String(value));
}

/** Every group answered; `wrongAt` lists the groups that get another number. */
function answered(card: CountCard, mode: CountAnswerMode, wrongAt: readonly number[] = []): CountPlayState {
  return card.groups.reduce(
    (state, { count }, group) => {
      const shown = tapGroup(state, group);
      return give(shown, wrongAt.includes(group) ? count - 1 : count);
    },
    startPlay(card, mode),
  );
}

void describe("Policz on screen: a whole game", () => {
  void test("every level and every way to answer goes from an empty card to a solved one", () => {
    for (const level of COUNT_LEVELS) {
      for (const mode of COUNT_ANSWER_MODE_IDS) {
        for (let seed = 1; seed <= 5; seed += 1) {
          const card = cardOf(level.id, seed);
          const start = startPlay(card, mode);
          assert.equal(canCheck(start), false);
          const filled = answered(card, mode);
          assert.equal(canCheck(filled), true, `${level.id} ${mode}`);
          const done = checkPlay(filled, card);
          assert.equal(done.solved, true, `${level.id} ${mode}`);
          assert.deepEqual(done.wrong, []);
        }
      }
    }
  });

  void test("the mixed levels take a written number whatever Odpowiedź remembers", () => {
    for (const mode of COUNT_ANSWER_MODE_IDS) {
      for (const id of ["poziom3", "poziom4"] as const) {
        const state = startPlay(cardOf(id), mode);
        assert.equal(state.mode, "wpisz");
        assert.equal(state.dotsField, null);
      }
      assert.equal(startPlay(ROWS, mode).mode, mode);
    }
  });

  void test("the check button waits for the last group", () => {
    const { groups } = ROWS;
    const almost = groups
      .slice(0, -1)
      .reduce((state, { count }, group) => give(tapGroup(state, group), count), startPlay(ROWS, "wpisz"));
    assert.equal(canCheck(almost), false);
    assert.equal(checkPlay(almost, ROWS), almost);
  });

  void test("nothing changes on a solved card", () => {
    for (const mode of COUNT_ANSWER_MODE_IDS) {
      const done = checkPlay(answered(ROWS, mode), ROWS);
      assert.equal(tapGroup(done, 0), done);
      assert.equal(turnGroup(done, -1), done);
      assert.equal(tapDots(done, { x: 60, y: 35 }), done);
      assert.equal(chooseNumber(done, 1), done);
      assert.equal(typeDigit(done, "1"), done);
      assert.equal(eraseDigit(done), done);
      assert.equal(toggleMark(done, 0, 0), done);
      for (const key of ["Enter", "ArrowLeft", "5", "Backspace"]) assert.equal(pressKey(done, ROWS, key), done);
      assert.equal(canCheck(done), false);
      assert.equal(canGoOn(done), false);
    }
  });
});

void describe("Policz on screen: a wrong check", () => {
  void test("marks the wrong groups only, shows the first one and keeps every answer", () => {
    for (const mode of COUNT_ANSWER_MODE_IDS) {
      const filled = answered(ROWS, mode, [1, 3]);
      const checked = checkPlay(filled, ROWS);
      assert.equal(checked.solved, false);
      assert.deepEqual(checked.wrong, [1, 3]);
      assert.equal(checked.group, 1);
      assert.deepEqual(checked.entries, filled.entries);
    }
  });

  void test("one picture too many is as wrong as one too few", () => {
    const filled = answered(MIXED, "wpisz");
    const tooMany = digits(eraseAll(tapGroup(filled, 0)), String(MIXED.groups[0].count + 1));
    assert.deepEqual(checkPlay(tooMany, MIXED).wrong, [0]);
  });

  void test("the check waits for a changed answer, and a change clears the frame of that group only", () => {
    const checked = checkPlay(answered(ROWS, "kropki", [1, 3]), ROWS);
    assert.equal(canCheck(checked), false);
    assert.equal(canCheck(tapGroup(checked, 3)), false);
    assert.equal(canCheck(toggleMark(checked, 1, 0)), false);
    const changed = tapDots(checked, { x: 60, y: 35 });
    assert.deepEqual(changed.wrong, [3]);
    assert.equal(canCheck(changed), true);
    assert.deepEqual(checkPlay(changed, ROWS).wrong, [3]);
  });

  void test("the first digit replaces the wrong number, and the same number again is no change", () => {
    const [{ count }] = MIXED.groups;
    const checked = checkPlay(answered(MIXED, "wpisz", [0]), MIXED);
    assert.deepEqual(texts(digits(checked, String(count)))[0], String(count));
    assert.equal(checkPlay(digits(checked, String(count)), MIXED).solved, true);

    const seven = checkPlay(answered(ROWS, "zakresl", [2]), ROWS);
    const same = chooseNumber(seven, ROWS.groups[2].count - 1);
    assert.equal(canCheck(same), false);
    assert.deepEqual(same.wrong, [2]);
  });
});

function eraseAll(state: CountPlayState): CountPlayState {
  return canErase(state) ? eraseAll(eraseDigit(state)) : state;
}

void describe("Policz on screen: dots", () => {
  const start = startPlay(TENS, "kropki");

  void test("a tap puts a dot where the finger is, and a tap on the dot takes it away", () => {
    const one = tapDots(start, { x: 30, y: 20 });
    assert.deepEqual(one.entries[0].dots, [{ x: 30, y: 20 }]);
    const reach = tapDots(one, { x: 30 + COUNT_DOT.reach, y: 20 });
    assert.deepEqual(dotCounts(reach), [0, 0, 0, 0]);
    assert.equal(canCheck(reach), false);
  });

  void test("a tap just beside a dot puts a second one that does not touch it, as near the finger as it can", () => {
    const beside = tapDots(tapDots(start, { x: 30, y: 20 }), { x: 30 + COUNT_DOT.reach + 0.1, y: 20 });
    const [first, second] = beside.entries[0].dots;
    assert.deepEqual(first, { x: 30, y: 20 });
    assert.ok(apart(first, second) >= COUNT_DOT.spacing);
    assert.ok(apart(second, { x: 34.6, y: 20 }) < COUNT_DOT.spacing / 2 + 1);
  });

  void test("of two dots within reach the nearer one goes", () => {
    const two = [
      { x: 20, y: 20 },
      { x: 28, y: 20 },
    ].reduce(tapDots, start);
    assert.deepEqual(tapDots(two, { x: 24.2, y: 20 }).entries[0].dots, [{ x: 20, y: 20 }]);
    assert.deepEqual(tapDots(two, { x: 23.8, y: 20 }).entries[0].dots, [{ x: 28, y: 20 }]);
  });

  void test("a tap at the edge keeps the whole dot in the field", () => {
    const margin = COUNT_DOT.radius + COUNT_DOT.edge;
    assert.ok(start.dotsField);
    const { width, height } = start.dotsField;
    assert.deepEqual(tapDots(start, { x: 0, y: 0 }).entries[0].dots, [{ x: margin, y: margin }]);
    assert.deepEqual(tapDots(start, { x: width, y: height }).entries[0].dots, [
      { x: width - margin, y: height - margin },
    ]);
  });

  void test("any taps: each changes the count by one, no two dots touch and none leaves the field", () => {
    for (const card of [ROWS, TENS]) {
      const random = seeded(7);
      let state = startPlay(card, "kropki");
      assert.ok(state.dotsField);
      const { width, height } = state.dotsField;
      const margin = COUNT_DOT.radius + COUNT_DOT.edge - 1e-9;
      for (let tap = 0; tap < 60; tap += 1) {
        const before = state.entries[0].dots.length;
        // Few enough dots that the field never fills up.
        if (before > 12) state = startPlay(card, "kropki");
        const from = state.entries[0].dots.length;
        state = tapDots(state, { x: random() * width, y: random() * height });
        const { dots } = state.entries[0];
        assert.equal(Math.abs(dots.length - from), 1);
        for (const [index, dot] of dots.entries()) {
          assert.ok(dot.x >= margin && dot.y >= margin && dot.x <= width - margin && dot.y <= height - margin);
          assert.ok(dots.slice(index + 1).every((other) => apart(dot, other) >= COUNT_DOT.spacing));
        }
      }
    }
  });

  void test("however the dots are scattered, the largest answer fits, and a full field takes no more", () => {
    const largest = Math.max(...COUNT_LEVELS.filter((level) => level.dots !== null).map((level) => level.max));
    for (const card of [ROWS, TENS]) {
      for (let seed = 1; seed <= 8; seed += 1) {
        const random = seeded(seed);
        let state = startPlay(card, "kropki");
        const field = state.dotsField;
        assert.ok(field);
        // Taps beside every dot, until one finds no free place.
        for (let full = false; !full;) {
          const tap = { x: random() * field.width, y: random() * field.height };
          if (state.entries[0].dots.some((dot) => apart(dot, tap) <= COUNT_DOT.reach)) continue;
          const next = tapDots(state, tap);
          full = next === state;
          state = next;
        }
        const { dots } = state.entries[0];
        const { length } = dots;
        assert.ok(dots.every(({ x, y }) => x > 0 && y > 0 && x < field.width && y < field.height));
        assert.ok(length > largest, `${card.levelId}, seed ${seed}: only ${length} dots fit`);
      }
    }
  });

  void test("the other ways to answer have no dots, and dots have no digits", () => {
    for (const mode of ["zakresl", "wpisz"] as const) {
      const state = startPlay(ROWS, mode);
      assert.equal(tapDots(state, { x: 20, y: 20 }), state);
    }
    assert.equal(on(start), "");
    assert.equal(chooseNumber(start, 7), start);
  });
});

void describe("Policz on screen: numbers", () => {
  void test("another number replaces the chosen one", () => {
    const state = chooseNumber(chooseNumber(startPlay(ROWS, "zakresl"), 2), 3);
    assert.deepEqual(texts(state), ["3", "", "", ""]);
    assert.equal(on(state), "");
    assert.equal(chooseNumber(startPlay(ROWS, "wpisz"), 2).entries[0].text, "");
  });

  void test("a number has two digits at most and no zero in front, the same on every level", () => {
    for (const level of COUNT_LEVELS) {
      const empty = startPlay(cardOf(level.id), "wpisz");
      assert.equal(on(empty), "123456789");
      const one = typeDigit(empty, "1");
      assert.equal(on(one), "0123456789");
      const ten = typeDigit(one, "0");
      assert.equal(ten.entries[0].text, "10");
      assert.equal(on(ten), "");
      assert.equal(typeDigit(ten, "5"), ten);
      assert.equal(typeDigit(empty, "0"), empty);
    }
  });

  void test("back at a number the first digit starts it over, and the backspace takes its last digit", () => {
    const back = turnGroup(turnGroup(digits(startPlay(MIXED, "wpisz"), "12"), 1), -1);
    assert.equal(on(back), "123456789");
    assert.deepEqual(texts(digits(back, "15")), ["15", "", ""]);
    const erased = eraseDigit(back);
    assert.equal(erased.entries[0].text, "1");
    assert.equal(typeDigit(erased, "7").entries[0].text, "17");
    const empty = eraseDigit(erased);
    assert.equal(canErase(empty), false);
    assert.equal(eraseDigit(empty), empty);
  });

  void test("only a group shown with a number waits to be started over", () => {
    const start = startPlay(ROWS, "wpisz");
    assert.equal(start.replace, false);
    const typed = digits(start, "1");
    // An empty field shows the caret, not the grey of a number to replace.
    const second = turnGroup(typed, 1);
    assert.equal(second.replace, false);
    assert.equal(turnGroup(second, -1).replace, true);
    // A tap on the field being typed in changes nothing, so "1" goes on to "12".
    assert.equal(tapGroup(typed, 0), typed);
    // Nor does a solved card show a number as waiting.
    assert.equal(checkPlay(answered(ROWS, "wpisz"), ROWS).replace, false);
  });
});

void describe("Policz on screen: from group to group", () => {
  void test("the arrows go one group at a time and stop at the ends", () => {
    const first = startPlay(ROWS, "kropki");
    assert.equal(canTurn(first, -1), false);
    assert.equal(turnGroup(first, -1), first);
    const last = [1, 1, 1].reduce<CountPlayState>((state) => turnGroup(state, 1), first);
    assert.equal(last.group, 3);
    assert.equal(canTurn(last, 1), false);
    assert.equal(turnGroup(last, 1), last);
    assert.equal(tapGroup(last, 1).group, 1);
    assert.equal(tapGroup(last, 4), last);
  });

  void test("an answer never leads on by itself", () => {
    for (const mode of COUNT_ANSWER_MODE_IDS) {
      assert.equal(give(startPlay(ROWS, mode), ROWS.groups[0].count).group, 0);
    }
  });

  void test("dalej leads to the next group with no answer, going round, and is off when there is none", () => {
    const third = digits(tapGroup(startPlay(ROWS, "wpisz"), 2), "3");
    assert.equal(canGoOn(third), true);
    assert.equal(goOn(third).group, 3);
    const round = goOn(digits(goOn(third), "4"));
    assert.equal(round.group, 0);
    const skipped = goOn(digits(round, "5"));
    assert.equal(skipped.group, 1);
    // Only the group on view is still empty: there is nowhere to lead.
    assert.equal(canGoOn(skipped), false);
    assert.equal(goOn(skipped), skipped);
  });

  void test("after a wrong check dalej leads to the next wrong group", () => {
    const checked = checkPlay(answered(ROWS, "wpisz", [0, 2]), ROWS);
    const next = goOn(checked);
    assert.equal(next.group, 2);
    assert.equal(goOn(next).group, 0);
  });
});

void describe("Policz on screen: counted pictures", () => {
  void test("a tap marks one picture, a second tap takes the mark off", () => {
    const start = startPlay(ROWS, "kropki");
    const marked = toggleMark(start, 1, 0);
    assert.deepEqual(
      marked.marks.map((row) => row.filter(Boolean).length),
      [0, 1, 0, 0],
    );
    assert.equal(marked.marks[1][0], true);
    assert.deepEqual(toggleMark(marked, 1, 0).marks, start.marks);
    assert.deepEqual(
      start.marks.map((row) => row.length),
      ROWS.groups.map((group) => group.count),
    );
  });

  void test("marks answer nothing, survive a wrong check and do not make a card right or wrong", () => {
    const allMarked = ROWS.groups.reduce(
      (state, { count }, group) =>
        Array.from({ length: count }, (_, at) => at).reduce((s, at) => toggleMark(s, group, at), state),
      startPlay(ROWS, "wpisz"),
    );
    assert.equal(canCheck(allMarked), false);
    assert.deepEqual(texts(allMarked), ["", "", "", ""]);

    const wrong = checkPlay(toggleMark(answered(ROWS, "wpisz", [0]), 0, 1), ROWS);
    assert.equal(wrong.marks[0][1], true);
    assert.equal(checkPlay(toggleMark(answered(ROWS, "wpisz"), 0, 1), ROWS).solved, true);
  });
});

void describe("Policz on screen: the keyboard and leaving", () => {
  void test("digits, Backspace, the arrows and Enter play the card", () => {
    const [{ count }] = MIXED.groups;
    let state = startPlay(MIXED, "wpisz");
    for (const digit of `${count}9`) state = pressKey(state, MIXED, digit);
    assert.equal(state.entries[0].text, String(count));
    assert.equal(pressKey(state, MIXED, "Backspace").entries[0].text, String(count)[0]);
    assert.equal(pressKey(state, MIXED, "Delete").entries[0].text, String(count)[0]);
    assert.equal(pressKey(state, MIXED, "ArrowRight").group, 1);
    assert.equal(pressKey(pressKey(state, MIXED, "ArrowRight"), MIXED, "ArrowLeft").group, 0);
    assert.equal(pressKey(state, MIXED, "ArrowLeft"), state);
    assert.equal(pressKey(state, MIXED, "a"), state);

    for (const group of [1, 2]) {
      state = pressKey(state, MIXED, "Enter");
      assert.equal(state.group, group);
      for (const digit of String(MIXED.groups[group].count)) state = pressKey(state, MIXED, digit);
    }
    assert.equal(pressKey(state, MIXED, "Enter").solved, true);

    // "Zakreśl liczbę" has no digits to take back: the chosen number stays.
    const chosen = chooseNumber(startPlay(ROWS, "zakresl"), 2);
    assert.equal(pressKey(chosen, ROWS, "Backspace"), chosen);
  });

  void test("leaving asks only when an answer or a mark would be lost", () => {
    for (const mode of COUNT_ANSWER_MODE_IDS) {
      const start = startPlay(ROWS, mode);
      assert.equal(playInProgress(start), false);
      assert.equal(playInProgress(turnGroup(start, 1)), false);
      assert.equal(playInProgress(give(start, 2)), true);
      assert.equal(playInProgress(toggleMark(start, 0, 0)), true);
      assert.equal(playInProgress(checkPlay(answered(ROWS, mode), ROWS)), false);
    }
  });
});
