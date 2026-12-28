import {
  acceptsDigit as fieldAcceptsDigit,
  eraseDigit as erasedText,
  typeDigit as typedText,
  type DigitLimits,
} from "../play/digit-entry.ts";
import type { CountCard } from "./card.ts";
import { countLevelById, type CountAnswerMode, type CountSize } from "./levels.ts";

/**
 * The rules of a "Policz" card solved on screen (PRD US-56, Business Logic "Karty na ekranie"). Pure functions over an
 * immutable state; the game view keeps the state and draws it. Nothing here is saved anywhere.
 *
 * The child answers every group of the card: a row on the levels with rows, a kind of picture on the mixed ones. How it
 * answers is the card's "Odpowiedź": dots put by taps ("Narysuj kropki"), one of three numbers ("Zakreśl liczbę") or a
 * number from the digit keypad ("Wpisz liczbę", and always on the mixed levels). A tap on a picture marks it as counted;
 * that only helps the child to remember, so the check never looks at it.
 */

/** Centre of a dot in the units of the dots field (`CountPlayState.dotsField`), so turning the phone moves nothing. */
export interface CountDot {
  readonly x: number;
  readonly y: number;
}

/** Sizes of a dot, in the units of the dots field. */
export const COUNT_DOT = {
  radius: 3.4,
  /** A tap this close to the centre is a tap on the dot: a little past its edge, because a finger is wide. */
  reach: 4.5,
  /** Smallest distance between two centres: the dots never touch. */
  spacing: 8,
  /** Free edge of the field around every dot. */
  edge: 1,
} as const;

/** The child's answer in one group: its digits, or its dots with "Narysuj kropki". Empty until the child answers. */
export interface CountPlayEntry {
  readonly text: string;
  readonly dots: readonly CountDot[];
}

export interface CountPlayState {
  readonly mode: CountAnswerMode;
  /** The field the dots are put in; null when the child answers with a number. */
  readonly dotsField: CountSize | null;
  /** The child's answers, in the order of `card.groups`. */
  readonly entries: readonly CountPlayEntry[];
  /** The group being answered. */
  readonly group: number;
  /** The group held a typed number when it was shown: the first digit replaces it. */
  readonly replace: boolean;
  /** The pictures marked as counted, for every group in the order of its `spots`. */
  readonly marks: readonly (readonly boolean[])[];
  /** True until a check and again after any changed answer: the check button waits for a change. */
  readonly dirty: boolean;
  readonly solved: boolean;
  /** Groups whose answer was wrong at the last check, minus those changed since. */
  readonly wrong: readonly number[];
}

/** The same on every level, so it gives nothing away. */
const LIMITS: DigitLimits = { maxDigits: 2, leadingZero: "replaced" };

/** How the child answers on screen: the mixed levels always take a written number, whatever "Odpowiedź" remembers. */
function playMode(card: CountCard, answerMode: CountAnswerMode): CountAnswerMode {
  return countLevelById(card.levelId).mixed ? "wpisz" : answerMode;
}

export function startPlay(card: CountCard, answerMode: CountAnswerMode): CountPlayState {
  const mode = playMode(card, answerMode);
  return {
    mode,
    dotsField: mode === "kropki" ? countLevelById(card.levelId).dots : null,
    entries: card.groups.map(() => ({ text: "", dots: [] })),
    group: 0,
    replace: false,
    marks: card.groups.map((group) => group.spots.map(() => false)),
    dirty: true,
    solved: false,
    wrong: [],
  };
}

/** The number the child gave in a group, or `null` while it has not answered. */
function answerOf(state: CountPlayState, group: number): number | null {
  const { text, dots } = state.entries[group];
  if (state.mode === "kropki") {
    return dots.length === 0 ? null : dots.length;
  }
  return text === "" ? null : Number(text);
}

/** Shows a group; `replace` is armed when it already holds a typed number. */
function show(state: CountPlayState, group: number): CountPlayState {
  return { ...state, group, replace: state.mode === "wpisz" && state.entries[group].text !== "" };
}

/** Changes the answer of the group on view. The same number again ("7" over "7") is no change of the answer. */
function answer(state: CountPlayState, change: Partial<CountPlayEntry>): CountPlayState {
  const next = {
    ...state,
    replace: false,
    entries: state.entries.map((entry, group) => (group === state.group ? { ...entry, ...change } : entry)),
  };
  return answerOf(next, state.group) === answerOf(state, state.group)
    ? next
    : { ...next, dirty: true, wrong: state.wrong.filter((group) => group !== state.group) };
}

/** A tap on a row of the strip, or on the answer field of a kind. */
export function tapGroup(state: CountPlayState, group: number): CountPlayState {
  return state.solved || group === state.group || !(group in state.entries) ? state : show(state, group);
}

/** Whether the arrow is on: there is a group before (-1) or after (1) the one on view. */
export function canTurn(state: CountPlayState, step: -1 | 1): boolean {
  return !state.solved && state.group + step in state.entries;
}

/** An arrow beside the answer: the previous or the next group, with no going round. */
export function turnGroup(state: CountPlayState, step: -1 | 1): CountPlayState {
  return canTurn(state, step) ? show(state, state.group + step) : state;
}

const distance = (a: CountDot, b: CountDot): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Every place of the field a dot may have its centre at, one unit apart, the far edges included. */
function dotPlaces(field: CountSize): CountDot[] {
  const margin = COUNT_DOT.radius + COUNT_DOT.edge;
  const along = (length: number): number[] => {
    const span = length - 2 * margin;
    return Array.from({ length: Math.floor(span) + 1 }, (_, index) => margin + index).concat(margin + span);
  };
  return along(field.height).flatMap((y) => along(field.width).map((x) => ({ x, y })));
}

/**
 * Where a new dot lands: at the tap, or, when it would cross the edge or touch another dot, at the nearest place that is
 * free. `null` when the field is full.
 */
function freePlace(field: CountSize, dots: readonly CountDot[], tap: CountDot): CountDot | null {
  const margin = COUNT_DOT.radius + COUNT_DOT.edge;
  const inside = (value: number, length: number) => Math.min(Math.max(value, margin), length - margin);
  const near = { x: inside(tap.x, field.width), y: inside(tap.y, field.height) };
  const free = (place: CountDot) => dots.every((dot) => distance(dot, place) >= COUNT_DOT.spacing);
  if (free(near)) {
    return near;
  }
  return dotPlaces(field)
    .filter(free)
    .reduce<CountDot | null>(
      (best, place) => (best === null || distance(place, near) < distance(best, near) ? place : best),
      null,
    );
}

/** A tap in the dots field: on a dot it takes the dot away, anywhere else it puts a new one there. */
export function tapDots(state: CountPlayState, tap: CountDot): CountPlayState {
  if (state.solved || state.dotsField === null) {
    return state;
  }
  const { dots } = state.entries[state.group];
  // Two neighbours can both be within reach: the nearer one is the one tapped.
  const nearest = dots.reduce<CountDot | null>(
    (best, dot) => (best === null || distance(dot, tap) < distance(best, tap) ? dot : best),
    null,
  );
  if (nearest !== null && distance(nearest, tap) <= COUNT_DOT.reach) {
    return answer(state, { dots: dots.filter((dot) => dot !== nearest) });
  }
  const place = freePlace(state.dotsField, dots, tap);
  return place === null ? state : answer(state, { dots: [...dots, place] });
}

/** A tap on one of the three numbers ("Zakreśl liczbę"): it replaces the one chosen before. */
export function chooseNumber(state: CountPlayState, value: number): CountPlayState {
  return state.solved || state.mode !== "zakresl" ? state : answer(state, { text: String(value) });
}

/** Whether a digit key is on: there is room for the digit, and a number never starts with a zero. */
export function acceptsDigit(state: CountPlayState, digit: string): boolean {
  const { text } = state.entries[state.group];
  const starts = state.replace || text === "";
  return (
    !state.solved &&
    state.mode === "wpisz" &&
    !(starts && digit === "0") &&
    fieldAcceptsDigit(text, digit, state.replace, LIMITS)
  );
}

export function typeDigit(state: CountPlayState, digit: string): CountPlayState {
  if (!acceptsDigit(state, digit)) {
    return state;
  }
  return answer(state, { text: typedText(state.entries[state.group].text, digit, state.replace, LIMITS) });
}

/** Whether the backspace is on: the group on view holds a digit. */
export function canErase(state: CountPlayState): boolean {
  return !state.solved && state.mode === "wpisz" && state.entries[state.group].text !== "";
}

export function eraseDigit(state: CountPlayState): CountPlayState {
  return canErase(state) ? answer(state, { text: erasedText(state.entries[state.group].text) }) : state;
}

/** The next group that still needs work (no answer, or a wrong one), going round; `null` when no other does. */
function nextOpen(state: CountPlayState): number | null {
  const count = state.entries.length;
  const others = Array.from({ length: count - 1 }, (_, index) => (state.group + 1 + index) % count);
  return others.find((group) => answerOf(state, group) === null || state.wrong.includes(group)) ?? null;
}

/** Whether "dalej" is on: another group still needs work. */
export function canGoOn(state: CountPlayState): boolean {
  return !state.solved && nextOpen(state) !== null;
}

/** The last key of the keypad, "dalej" (→): leads to the next group that still needs work. */
export function goOn(state: CountPlayState): CountPlayState {
  const next = state.solved ? null : nextOpen(state);
  return next === null ? state : show(state, next);
}

/** A tap on a picture: marks it as counted, or takes the mark off. Not a change of the answer. */
export function toggleMark(state: CountPlayState, group: number, picture: number): CountPlayState {
  if (state.solved) {
    return state;
  }
  return {
    ...state,
    marks: state.marks.map((row, at) =>
      at === group ? row.map((marked, index) => (index === picture ? !marked : marked)) : row,
    ),
  };
}

/**
 * A key of a computer's keyboard: digits and Backspace as on the digit keypad, Enter checks a filled card and otherwise
 * leads on as "dalej", the arrows to the left and right show the group beside. Any other key does nothing.
 */
export function pressKey(state: CountPlayState, card: CountCard, key: string): CountPlayState {
  switch (key) {
    case "Enter":
      return canCheck(state) ? checkPlay(state, card) : goOn(state);
    case "ArrowLeft":
      return turnGroup(state, -1);
    case "ArrowRight":
      return turnGroup(state, 1);
    case "Backspace":
    case "Delete":
      return eraseDigit(state);
    default:
      return typeDigit(state, key);
  }
}

/** The check button is on when every group has an answer and one changed since the last check. */
export function canCheck(state: CountPlayState): boolean {
  return !state.solved && state.dirty && state.entries.every((_, group) => answerOf(state, group) !== null);
}

/**
 * The check: every answer against the number of pictures of its group. Wrong groups are marked, with no word on the
 * right number or on too many and too few, and the first of them is shown.
 */
export function checkPlay(state: CountPlayState, card: CountCard): CountPlayState {
  if (!canCheck(state)) {
    return state;
  }
  const wrong = card.groups.flatMap(({ count }, group) => (answerOf(state, group) === count ? [] : [group]));
  const checked = { ...state, dirty: false, wrong };
  return wrong.length > 0 ? show(checked, wrong[0]) : { ...checked, solved: true, replace: false };
}

/**
 * True while leaving would lose the child's work: an answer or a mark, on a card not solved yet. Only then does leaving
 * the game view ask the parent first.
 */
export function playInProgress(state: CountPlayState): boolean {
  return (
    !state.solved &&
    (state.entries.some((_, group) => answerOf(state, group) !== null) || state.marks.some((row) => row.includes(true)))
  );
}
