// Provenance: clock-read-on-screen (S-78, phase 1). The rules of the on-screen "Zegar" game in the Odczytaj mode (US-53):
// the two fields of a dial and their ranges, a full hour and "dalej" that lead on, the arrows, the strip of dials, the check and the keyboard.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { ClockCard } from "./card.ts";
import { generateClockCard } from "./generate.ts";
import { CLOCK_LEVELS, clockModeById } from "./levels.ts";
import {
  acceptsDigit,
  canCheck,
  canErase,
  canFinish,
  canTurn,
  checkPlay,
  eraseDigit,
  finishEntry,
  playInProgress,
  pressKey,
  startPlay,
  tapDial,
  tapField,
  tapOutside,
  turnDial,
  typeDigit,
  type ClockReadEntry,
  type ClockReadPlayState,
} from "./read-play.ts";

const CARD: ClockCard = {
  level: "poziom5",
  mode: "odczytaj",
  h24: false,
  times: [
    { h: 7, m: 30 },
    { h: 12, m: 5 },
    { h: 3, m: 0 },
    { h: 10, m: 47 },
    { h: 1, m: 15 },
    { h: 8, m: 59 },
  ],
  order: [0, 1, 2, 3, 4, 5],
};
const CARD_24: ClockCard = { ...CARD, h24: true, times: [{ h: 19, m: 30 }, ...CARD.times.slice(1)] };
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const entry = (hours: string, minutes: string): ClockReadEntry => ({ hours, minutes });

/** Presses keys of the digit keypad: digits, "<" for the backspace and "." for "dalej". */
function keys(state: ClockReadPlayState, pressed: string): ClockReadPlayState {
  return Array.from(pressed).reduce(
    (now, key) => (key === "." ? finishEntry(now) : key === "<" ? eraseDigit(now) : typeDigit(now, key)),
    state,
  );
}

/** The digits whose keys are on. */
function on(state: ClockReadPlayState): string {
  return DIGITS.filter((digit) => acceptsDigit(state, digit)).join("");
}

/** Every dial answered through the keypad, "dalej" after each field (it does nothing where a full hour led on already). */
function answered(card: ClockCard = CARD): ClockReadPlayState {
  return card.times.reduce((state, time) => keys(state, `${time.h}.${time.m}.`), startPlay(card));
}

/** The answered card with other digits at some dials, nothing selected. */
function answeredBut(changes: Record<number, ClockReadEntry>): ClockReadPlayState {
  const state = answered();
  return { ...state, entries: state.entries.map((given, dial) => changes[dial] ?? given) };
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

void describe("starting a game", () => {
  void test("shows the first dial with its hour selected and every field empty", () => {
    const state = startPlay(CARD);
    assert.deepEqual(
      state.entries,
      CARD.times.map(() => entry("", "")),
    );
    assert.equal(state.dial, 0);
    assert.equal(state.part, "hours");
    // An empty field shows the caret, not the ground of a number to replace.
    assert.equal(state.replace, false);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
  });

  void test("there is no such game outside Odczytaj", () => {
    assert.throws(() => startPlay({ ...CARD, mode: "polacz" }));
    assert.throws(() => startPlay({ ...CARD, mode: "dorysuj" }));
  });
});

void describe("what a field takes", () => {
  void test("the hour goes up to 12 without 24 h", () => {
    const state = startPlay(CARD);
    assert.equal(on(state), "0123456789");
    assert.equal(on(keys(state, "1")), "012");
    assert.equal(keys(state, "13").entries[0].hours, "1");
    assert.equal(keys(state, "12").entries[0].hours, "12");
  });

  void test("the hour goes up to 23 with 24 h", () => {
    const state = startPlay(CARD_24);
    assert.equal(on(keys(state, "1")), "0123456789");
    assert.equal(on(keys(state, "2")), "0123");
    assert.equal(keys(state, "24").entries[0].hours, "2");
    assert.equal(keys(state, "19").entries[0].hours, "19");
  });

  void test("the minutes go up to 59 and keep a leading zero", () => {
    const state = keys(startPlay(CARD), "7.");
    assert.equal(on(keys(state, "5")), "0123456789");
    assert.equal(on(keys(state, "6")), "");
    assert.equal(on(keys(state, "0")), "0123456789");
    assert.equal(keys(state, "05").entries[0].minutes, "05");
    assert.equal(keys(state, "075").entries[0].minutes, "07");
  });

  void test("the range is the same for every dial, whatever its answer", () => {
    CARD.times.forEach((_, dial) => {
      assert.equal(on(keys(tapDial(startPlay(CARD), dial), "1")), "012", `dial ${dial}`);
    });
  });

  void test("a leading zero of the hour is replaced by the next digit", () => {
    assert.equal(keys(startPlay(CARD), "07").entries[0].hours, "7");
    assert.equal(on(keys(startPlay(CARD), "0")), "123456789");
  });

  void test("with no field selected no digit is on and no key changes anything", () => {
    const state = tapOutside(keys(startPlay(CARD), "7"));
    assert.equal(state.part, null);
    assert.equal(on(state), "");
    assert.equal(typeDigit(state, "1"), state);
    assert.equal(eraseDigit(state), state);
    assert.equal(finishEntry(state), state);
    assert.equal(tapOutside(state), state);
  });
});

void describe("ending an entry", () => {
  void test("a single minute digit gets its zero, whichever way the entry ends", () => {
    const state = keys(startPlay(CARD), "7.5");
    assert.equal(state.entries[0].minutes, "5");
    for (const [way, next] of Object.entries({
      done: finishEntry(state),
      field: tapField(state, "hours"),
      "same field": tapField(state, "minutes"),
      dial: tapDial(state, 3),
      outside: tapOutside(state),
      arrow: pressKey(state, CARD, "ArrowRight"),
    })) {
      assert.equal(next.entries[0].minutes, "05", way);
    }
    assert.equal(keys(startPlay(CARD), "7.0.").entries[0].minutes, "00");
  });

  void test("a tap on the selected field leaves no field selected", () => {
    const state = tapField(keys(startPlay(CARD), "1"), "hours");
    assert.deepEqual([state.dial, state.part], [0, null]);
    assert.equal(state.entries[0].hours, "1");
  });

  void test("the hour gets no zero and an empty field stays empty", () => {
    assert.deepEqual(tapOutside(keys(startPlay(CARD), "7")).entries[0], entry("7", ""));
    assert.deepEqual(tapOutside(keys(startPlay(CARD), "1")).entries[0], entry("1", ""));
    assert.deepEqual(tapOutside(startPlay(CARD)).entries[0], entry("", ""));
  });

  void test("in a field selected again the first digit replaces the number, the backspace takes one digit", () => {
    const again = tapField(tapField(keys(startPlay(CARD), "12."), "hours"), "minutes");
    const hours = tapField(again, "hours");
    assert.equal(hours.replace, true);
    assert.equal(on(hours), "0123456789");
    assert.equal(keys(hours, "7").entries[0].hours, "7");
    assert.equal(keys(hours, "<").entries[0].hours, "1");
    assert.equal(keys(hours, "<1").entries[0].hours, "11");
  });
});

void describe("a full hour leads on by itself", () => {
  const at = (state: ClockReadPlayState) => [state.dial, state.part];

  void test("to the minutes once no digit can follow it; 1 waits, and with 24 h also 2", () => {
    for (const [card, waiting, full] of [
      [CARD, ["0", "1"], ["2", "9", "10", "12"]],
      [CARD_24, ["0", "1", "2"], ["3", "9", "10", "19", "20", "23"]],
    ] as const) {
      for (const hour of waiting) {
        assert.deepEqual(at(keys(startPlay(card), hour)), [0, "hours"], hour);
      }
      for (const hour of full) {
        const state = keys(startPlay(card), hour);
        assert.deepEqual(at(state), [0, "minutes"], hour);
        assert.equal(state.entries[0].hours, hour);
        assert.equal(state.replace, false);
      }
    }
  });

  void test("minutes already there wait to be replaced, and full minutes stay on view", () => {
    const again = keys(tapDial(answeredBut({}), 0), "8");
    assert.deepEqual([at(again), again.replace], [[0, "minutes"], true]);
    assert.deepEqual(at(keys(startPlay(CARD), "730")), [0, "minutes"]);
  });

  void test("dalej after it does not jump over the empty minutes", () => {
    const state = keys(startPlay(CARD), "7");
    assert.equal(canFinish(state), false);
    assert.equal(finishEntry(state), state);
    assert.equal(canFinish(keys(state, "3")), true);
    assert.equal(canFinish(startPlay(CARD)), true);
    assert.equal(canFinish(tapOutside(state)), false);
  });

  void test("the backspace in empty minutes goes back to the hour, digit by digit", () => {
    const state = keys(startPlay(CARD), "12");
    assert.equal(canErase(state), true);
    const back = eraseDigit(state);
    assert.deepEqual([at(back), back.replace], [[0, "hours"], false]);
    assert.equal(back.entries[0].hours, "12");
    assert.equal(keys(back, "<1").entries[0].hours, "11");
    assert.equal(canErase(startPlay(CARD)), false);
    assert.equal(eraseDigit(startPlay(CARD)).part, "hours");
    assert.equal(canErase(tapOutside(state)), false);
  });
});

void describe("the arrows beside the dial", () => {
  void test("show the previous and the next dial with its hour selected, ending the entry", () => {
    const next = turnDial(keys(startPlay(CARD), "7.5"), 1);
    assert.deepEqual([next.dial, next.part, next.entries[0].minutes], [1, "hours", "05"]);
    const back = turnDial(next, -1);
    assert.deepEqual([back.dial, back.part, back.replace], [0, "hours", true]);
    assert.equal(turnDial(tapOutside(next), 1).part, "hours");
  });

  void test("are off at the ends and on a solved card", () => {
    const first = startPlay(CARD);
    const last = tapDial(first, 5);
    assert.deepEqual([canTurn(first, -1), canTurn(first, 1)], [false, true]);
    assert.deepEqual([canTurn(last, -1), canTurn(last, 1)], [true, false]);
    assert.equal(turnDial(first, -1), first);
    assert.equal(turnDial(last, 1), last);
    const solved = checkPlay(answered(), CARD);
    assert.equal(canTurn(solved, -1), false);
    assert.equal(turnDial(solved, -1), solved);
  });
});

void describe("dalej leads on", () => {
  void test("from the hour to the minutes, from the minutes to the next dial", () => {
    const minutes = keys(startPlay(CARD), "7.");
    assert.deepEqual([minutes.dial, minutes.part], [0, "minutes"]);
    const next = keys(minutes, "30.");
    assert.deepEqual([next.dial, next.part], [1, "hours"]);
  });

  void test("skips finished dials, goes round and stops at the first empty field", () => {
    let state = turnDial(keys(startPlay(CARD), "7"), 1);
    assert.deepEqual([state.dial, state.part], [1, "hours"]);
    state = keys(tapDial(state, 2), "3.00.");
    assert.deepEqual([state.dial, state.part], [3, "hours"]);
    state = keys(state, "10.47.1.15.8.59.");
    // Dial 0 has its hour, so its minutes come first.
    assert.deepEqual([state.dial, state.part], [0, "minutes"]);
  });

  void test("comes back to the dial on view when only that one is unfinished", () => {
    const state = tapField(answeredBut({ 4: entry("", "15") }), "hours");
    const minutes = tapField(tapDial(tapOutside(state), 4), "minutes");
    assert.deepEqual([finishEntry(minutes).dial, finishEntry(minutes).part], [4, "hours"]);
  });

  void test("unselects when every dial is done", () => {
    const state = answered();
    assert.equal(state.part, null);
    assert.equal(state.dial, 5);
    assert.equal(canCheck(state), true);
  });
});

void describe("the strip of dials", () => {
  void test("a small dial shows that dial with its hour selected", () => {
    const state = tapDial(keys(startPlay(CARD), "7"), 3);
    assert.deepEqual([state.dial, state.part, state.replace], [3, "hours", false]);
    const back = tapDial(state, 0);
    assert.deepEqual([back.dial, back.part, back.replace], [0, "hours", true]);
  });

  void test("the dial on view: nothing changes with a field selected, otherwise its hour is selected", () => {
    const minutes = tapField(startPlay(CARD), "minutes");
    assert.equal(tapDial(minutes, 0), minutes);
    assert.equal(tapDial(tapOutside(minutes), 0).part, "hours");
  });

  void test("a dial off the card changes nothing", () => {
    const state = startPlay(CARD);
    assert.equal(tapDial(state, 6), state);
    assert.equal(tapDial(state, -1), state);
  });
});

void describe("checking", () => {
  void test("waits for a digit in every field; one minute digit is enough", () => {
    const state = tapField(answeredBut({ 2: entry("3", "") }), "hours");
    assert.equal(canCheck(state), false);
    assert.equal(checkPlay(state, CARD), state);
    const last = keys(tapField(tapDial(tapOutside(state), 2), "minutes"), "0");
    assert.equal(last.entries[2].minutes, "0");
    assert.equal(canCheck(last), true);
    const solved = checkPlay(last, CARD);
    assert.equal(solved.solved, true);
    assert.equal(solved.entries[2].minutes, "00");
  });

  void test("the right times solve the card and nothing changes it any more", () => {
    const state = checkPlay(answered(), CARD);
    assert.equal(state.solved, true);
    assert.equal(state.part, null);
    assert.deepEqual(state.wrong, []);
    assert.equal(playInProgress(state), false);
    assert.equal(canCheck(state), false);
    assert.equal(tapDial(state, 2), state);
    assert.equal(tapField(state, "hours"), state);
    assert.equal(pressKey(state, CARD, "ArrowDown"), state);
    assert.equal(pressKey(state, CARD, "Enter"), state);
  });

  void test("holds on generated cards of every level, with and without 24 h", () => {
    for (const level of CLOCK_LEVELS) {
      for (const h24 of [false, true]) {
        for (let seed = 1; seed <= 5; seed += 1) {
          const card = generateClockCard(mulberry32(seed * 31), null, level, clockModeById("odczytaj"), h24);
          assert.ok(card !== null);
          assert.equal(checkPlay(answered(card), card).solved, true, `${level.id} ${h24} ${seed}`);
        }
      }
    }
  });

  void test("with 24 h the hour on the dial alone is not the answer: 19:30 is not 7:30", () => {
    const state = answered(CARD_24);
    const morning = { ...state, entries: [entry("7", "30"), ...state.entries.slice(1)] };
    assert.deepEqual(checkPlay(morning, CARD_24).wrong, [0]);
    assert.equal(checkPlay(state, CARD_24).solved, true);
  });

  void test("a wrong hour or wrong minutes mark the dial; the first wrong one is on view, its hour selected", () => {
    const state = checkPlay(answeredBut({ 1: entry("12", "50"), 4: entry("3", "15") }), CARD);
    assert.equal(state.solved, false);
    assert.deepEqual(state.wrong, [1, 4]);
    assert.deepEqual([state.dial, state.part, state.replace], [1, "hours", true]);
    assert.equal(canCheck(state), false);
    assert.equal(playInProgress(state), true);
  });

  void test("a change takes the mark off its dial only and turns the check on", () => {
    const checked = checkPlay(answeredBut({ 1: entry("12", "50"), 4: entry("3", "15") }), CARD);
    const fixed = keys(checked, ".05");
    assert.deepEqual(fixed.wrong, [4]);
    assert.equal(canCheck(fixed), true);
    const next = finishEntry(fixed);
    assert.deepEqual([next.dial, next.part], [4, "hours"]);
    assert.equal(checkPlay(keys(next, "1."), CARD).solved, true);
    assert.deepEqual(eraseDigit(checked).wrong, [4]);
  });

  void test("a wrong dial left as it is comes back after the others", () => {
    const checked = checkPlay(answeredBut({ 1: entry("12", "50") }), CARD);
    const round = keys(checked, "..");
    assert.deepEqual([round.dial, round.part], [1, "hours"]);
    assert.deepEqual(round.wrong, [1]);
    assert.equal(canCheck(round), false);
  });

  void test("the same value typed again keeps the mark and the check off", () => {
    const checked = checkPlay(answeredBut({ 2: entry("4", "05") }), CARD);
    const hour = keys(checked, "4");
    assert.deepEqual(hour.wrong, [2]);
    assert.equal(hour.dirty, false);
    assert.equal(hour.part, "minutes");
    const minutes = tapOutside(keys(hour, "5"));
    assert.deepEqual(minutes.entries[2], entry("4", "05"));
    assert.deepEqual(minutes.wrong, [2]);
    assert.equal(minutes.dirty, false);
  });
});

void describe("the keyboard", () => {
  const at = (state: ClockReadPlayState) => [state.dial, state.part];
  const press = (state: ClockReadPlayState, ...pressed: string[]) =>
    pressed.reduce((now, key) => pressKey(now, CARD, key), state);

  void test("digits, Backspace and Delete write like the keypad; other keys do nothing", () => {
    const state = press(startPlay(CARD), "1", "2");
    assert.equal(state.entries[0].hours, "12");
    assert.equal(press(state, "Backspace", "Backspace").entries[0].hours, "1");
    assert.equal(press(state, "Delete", "Delete").entries[0].hours, "1");
    assert.equal(press(state, "a"), state);
    assert.equal(press(state, " "), state);
  });

  void test("Enter is dalej with a field selected, otherwise it checks when the check is ready", () => {
    assert.deepEqual(at(press(startPlay(CARD), "1", "Enter")), [0, "minutes"]);
    assert.equal(press(answered(), "Enter").solved, true);
    const empty = tapOutside(startPlay(CARD));
    assert.equal(press(empty, "Enter"), empty);
  });

  void test("left and right go field by field across the dials, up and down dial by dial, without wrapping", () => {
    const start = startPlay(CARD);
    assert.deepEqual(at(press(start, "ArrowRight")), [0, "minutes"]);
    assert.deepEqual(at(press(start, "ArrowRight", "ArrowRight")), [1, "hours"]);
    assert.deepEqual(at(press(start, "ArrowRight", "ArrowRight", "ArrowLeft")), [0, "minutes"]);
    assert.deepEqual(at(press(start, "ArrowRight", "ArrowDown")), [1, "minutes"]);
    assert.deepEqual(at(press(start, "ArrowDown", "ArrowDown", "ArrowUp")), [1, "hours"]);
    assert.equal(press(start, "ArrowLeft"), start);
    assert.equal(press(start, "ArrowUp"), start);
    const last = tapField(tapDial(start, 5), "minutes");
    assert.equal(press(last, "ArrowRight"), last);
    assert.equal(press(last, "ArrowDown"), last);
  });

  void test("with no field selected an arrow selects the hour of the dial on view", () => {
    const state = tapOutside(tapDial(startPlay(CARD), 2));
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) {
      assert.deepEqual(at(press(state, key)), [2, "hours"], key);
    }
  });
});

void describe("the child's work in progress", () => {
  void test("a digit in any field counts, an erased one does not", () => {
    assert.equal(playInProgress(keys(startPlay(CARD), "7")), true);
    assert.equal(playInProgress(keys(startPlay(CARD), ".5")), true);
    assert.equal(playInProgress(keys(startPlay(CARD), "1<")), false);
  });
});
