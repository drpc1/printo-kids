import {
  acceptsDigit as fieldAcceptsDigit,
  eraseDigit as erasedText,
  typeDigit as typedText,
  type DigitLimits,
} from "../play/digit-entry.ts";
import type { ClockCard } from "./card.ts";

/**
 * The rules of a "Zegar" card in the Odczytaj mode solved on screen (PRD US-53, Business Logic "Karty na ekranie"). Pure
 * functions over an immutable state; the game view keeps the state and draws it. Nothing here is saved anywhere.
 *
 * The view shows one dial at a time and the child writes its hour and minutes into two fields with the digit keypad
 * (`src/lib/play/digit-entry.ts`). A field takes two digits and only a number that can stand there; the range is the same
 * for every dial, so it gives nothing away. An entry ends when the child leaves the field in any way, and then a single
 * minute digit gets its leading zero ("5" → "05"). "Dalej" (→) leads on: from the hour to the minutes, from the minutes
 * to the next dial that still needs work. An hour no digit can follow leads on by itself.
 */

export type ClockReadPart = "hours" | "minutes";

/** The child's digits at one dial, `""` while a field is empty. */
export type ClockReadEntry = Readonly<Record<ClockReadPart, string>>;

export interface ClockReadPlayState {
  readonly h24: boolean;
  /** The child's time at every dial, in the order of `card.times`. */
  readonly entries: readonly ClockReadEntry[];
  /** The dial on view. */
  readonly dial: number;
  /** The field of the dial on view the keypad writes into, or `null`. */
  readonly part: ClockReadPart | null;
  /** The selected field held digits when it was selected: the first digit replaces them. */
  readonly replace: boolean;
  /** True until a check and again after any change: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Dials whose time differed from the answer at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

const PARTS: readonly ClockReadPart[] = ["hours", "minutes"];

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const MINUTES: DigitLimits = { maxDigits: 2, max: 59, leadingZero: "kept" };

function limitsOf(state: ClockReadPlayState, part: ClockReadPart): DigitLimits {
  return part === "minutes" ? MINUTES : { maxDigits: 2, max: state.h24 ? 23 : 12, leadingZero: "replaced" };
}

/** A field's digits once its entry ends: minutes always stand as two digits. An empty field stays empty. */
function ended(part: ClockReadPart, text: string): string {
  return part === "minutes" && text !== "" ? text.padStart(2, "0") : text;
}

/** A new game on an Odczytaj card, ready to write the first dial's hour; any other mode has no such game. */
export function startPlay(card: ClockCard): ClockReadPlayState {
  if (card.mode !== "odczytaj") {
    throw new Error(`The clock reading game is for the Odczytaj mode, not ${card.mode}`);
  }
  return {
    h24: card.h24,
    entries: card.times.map(() => ({ hours: "", minutes: "" })),
    dial: 0,
    part: "hours",
    replace: false,
    dirty: true,
    solved: false,
    wrong: [],
  };
}

function withText(state: ClockReadPlayState, part: ClockReadPart, text: string): ClockReadPlayState {
  return {
    ...state,
    entries: state.entries.map((entry, dial) => (dial === state.dial ? { ...entry, [part]: text } : entry)),
  };
}

/** Ends the entry in the selected field: a single minute digit gets its zero. Not a change of the child's answer. */
function endEntry(state: ClockReadPlayState): ClockReadPlayState {
  return state.part === null
    ? state
    : withText(state, state.part, ended(state.part, state.entries[state.dial][state.part]));
}

/** Ends the entry and shows `dial` with `part` selected; `replace` is armed when that field already holds digits. */
function select(state: ClockReadPlayState, dial: number, part: ClockReadPart | null): ClockReadPlayState {
  const next = endEntry(state);
  return { ...next, dial, part, replace: part !== null && next.entries[dial][part] !== "" };
}

/** Writes the selected field. The same value again ("7" over "7", "5" over "05") is no change of the answer. */
function write(state: ClockReadPlayState, part: ClockReadPart, text: string): ClockReadPlayState {
  const before = state.entries[state.dial][part];
  const next = { ...withText(state, part, text), replace: false };
  return ended(part, before) === ended(part, text)
    ? next
    : { ...next, dirty: true, wrong: state.wrong.filter((dial) => dial !== state.dial) };
}

/** A tap on a field of the dial on view: selects it, or ends the entry when it is the selected one. */
export function tapField(state: ClockReadPlayState, part: ClockReadPart): ClockReadPlayState {
  return state.solved ? state : select(state, state.dial, state.part === part ? null : part);
}

/**
 * A tap on a small dial of the strip: shows that dial and selects its hour. A tap on the dial already on view changes
 * nothing while one of its fields is selected.
 */
export function tapDial(state: ClockReadPlayState, dial: number): ClockReadPlayState {
  if (state.solved || !(dial in state.entries) || (dial === state.dial && state.part !== null)) {
    return state;
  }
  return select(state, dial, "hours");
}

/** Whether the arrow beside the dial is on: there is a dial before (-1) or after (1) the one on view. */
export function canTurn(state: ClockReadPlayState, step: -1 | 1): boolean {
  return !state.solved && state.dial + step in state.entries;
}

/** An arrow beside the dial: shows the previous or the next dial with its hour selected, with no going round. */
export function turnDial(state: ClockReadPlayState, step: -1 | 1): ClockReadPlayState {
  return canTurn(state, step) ? select(state, state.dial + step, "hours") : state;
}

/** A tap outside the fields: ends the entry, no field stays selected. */
export function tapOutside(state: ClockReadPlayState): ClockReadPlayState {
  return state.part === null ? state : select(state, state.dial, null);
}

/** Whether a digit key is on: a field is selected and the digit can stand in it. */
export function acceptsDigit(state: ClockReadPlayState, digit: string): boolean {
  return (
    !state.solved &&
    state.part !== null &&
    fieldAcceptsDigit(state.entries[state.dial][state.part], digit, state.replace, limitsOf(state, state.part))
  );
}

/**
 * A digit key: writes into the selected field. A digit that cannot stand there leaves the state as it is. An hour that is
 * full (no digit can follow it: "7", "12", but not "1") selects the minutes. The range is the same for every dial, so
 * this says nothing about the answer. Full minutes stay on view, for the child to look at.
 */
export function typeDigit(state: ClockReadPlayState, digit: string): ClockReadPlayState {
  if (state.part === null || !acceptsDigit(state, digit)) {
    return state;
  }
  const text = state.entries[state.dial][state.part];
  const limits = limitsOf(state, state.part);
  const typed = typedText(text, digit, state.replace, limits);
  const next = write(state, state.part, typed);
  const full = !DIGITS.some((more) => fieldAcceptsDigit(typed, more, false, limits));
  return state.part === "hours" && full ? select(next, state.dial, "minutes") : next;
}

/** Whether the backspace is on: the selected field holds a digit, or it is the minutes and leads back to the hour. */
export function canErase(state: ClockReadPlayState): boolean {
  return (
    !state.solved && state.part !== null && (state.part === "minutes" || state.entries[state.dial][state.part] !== "")
  );
}

/**
 * The backspace key: removes the last digit of the selected field and disarms `replace`. In empty minutes it goes back to
 * the hour, ready to be corrected digit by digit.
 */
export function eraseDigit(state: ClockReadPlayState): ClockReadPlayState {
  if (state.part === null || !canErase(state)) {
    return state;
  }
  if (state.entries[state.dial][state.part] === "") {
    return { ...select(state, state.dial, "hours"), replace: false };
  }
  return write(state, state.part, erasedText(state.entries[state.dial][state.part]));
}

/** The field a dial still needs: the hour of a wrong dial, the first empty field of another, or `null` for neither. */
function openPart(state: ClockReadPlayState, dial: number): ClockReadPart | null {
  if (state.wrong.includes(dial)) {
    return "hours";
  }
  return PARTS.find((part) => state.entries[dial][part] === "") ?? null;
}

/**
 * Whether "dalej" is on: a field is selected, but not empty minutes. A child used to → after the hour would otherwise jump
 * over the minutes of an hour that led on by itself; the arrows and the strip skip a dial.
 */
export function canFinish(state: ClockReadPlayState): boolean {
  return state.part === "hours" || (state.part === "minutes" && state.entries[state.dial].minutes !== "");
}

/**
 * "Dalej": from the hour to the minutes of the same dial, also when the hour is empty; from the minutes to the next dial
 * that is wrong or has an empty field, going round and looking at the dial on view last. With none left, no field stays
 * selected.
 */
export function finishEntry(state: ClockReadPlayState): ClockReadPlayState {
  if (!canFinish(state)) {
    return state;
  }
  if (state.part === "hours") {
    return select(state, state.dial, "minutes");
  }
  const count = state.entries.length;
  for (let step = 1; step <= count; step += 1) {
    const dial = (state.dial + step) % count;
    const part = openPart(state, dial);
    if (part !== null) {
      return select(state, dial, part);
    }
  }
  return select(state, state.dial, null);
}

/** How far an arrow moves the cursor in the row of fields: hour, minutes, hour of the next dial and so on. */
const ARROW_STEPS: Readonly<Partial<Record<string, number>>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -PARTS.length,
  ArrowDown: PARTS.length,
};

/**
 * A key on a computer, the same as the digit keypad: digits 0–9 and Backspace (or Delete) write into the selected field;
 * Enter is "dalej" with a field selected, otherwise it checks when the check is ready. Left and right go to the previous
 * and next field, up and down to the same field of the previous and next dial, with no wrapping; with no field selected
 * an arrow selects the hour of the dial on view. Any other key leaves the state as it is.
 */
export function pressKey(state: ClockReadPlayState, card: ClockCard, key: string): ClockReadPlayState {
  if (key === "Enter") {
    return state.part === null ? checkPlay(state, card) : finishEntry(state);
  }
  if (state.solved) {
    return state;
  }
  const step = ARROW_STEPS[key];
  if (step !== undefined) {
    if (state.part === null) {
      return select(state, state.dial, "hours");
    }
    const target = state.dial * PARTS.length + PARTS.indexOf(state.part) + step;
    const dial = Math.floor(target / PARTS.length);
    return dial in state.entries ? select(state, dial, PARTS[target % PARTS.length]) : state;
  }
  return key === "Backspace" || key === "Delete" ? eraseDigit(state) : typeDigit(state, key);
}

/** The check button is on when every field holds a digit and something changed since the last check. */
export function canCheck(state: ClockReadPlayState): boolean {
  return !state.solved && state.dirty && state.entries.every((entry) => PARTS.every((part) => entry[part] !== ""));
}

/**
 * Ends the entry and compares every dial with the card's time: without "24 h" the hour on the dial, with it the 24-hour
 * one that fits the part of the day. A wrong card shows its first wrong dial with the hour selected and does not say
 * which field is wrong; no wrong dial solves the card. Not ready (see `canCheck`) → no change.
 */
export function checkPlay(state: ClockReadPlayState, card: ClockCard): ClockReadPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const checked = { ...endEntry(state), dirty: false };
  const wrong = card.times.flatMap((time, dial) => {
    const entry = checked.entries[dial];
    return Number(entry.hours) === time.h && Number(entry.minutes) === time.m ? [] : [dial];
  });
  if (wrong.length > 0) {
    return select({ ...checked, wrong }, wrong[0], "hours");
  }
  return { ...checked, wrong, solved: true, part: null, replace: false };
}

/**
 * True while leaving would lose the child's work: a field holds a digit and the card is not solved. Only then does
 * leaving the game view ask the parent first.
 */
export function playInProgress(state: ClockReadPlayState): boolean {
  return !state.solved && state.entries.some((entry) => PARTS.some((part) => entry[part] !== ""));
}
