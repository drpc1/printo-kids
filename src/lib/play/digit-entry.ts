/**
 * The rules of the digit keypad of a game view (PRD US-52, glossary "Klawiatura cyfr"): what a digit and the backspace
 * do to the number in the selected field. Shared by every card that takes numbers on screen (the math crossword and the
 * clock's "Odczytaj"), so nothing here knows a card: a card whose fields differ passes its own `DigitLimits`. The
 * field's number is kept as its digits, `""` while the field is empty.
 */

/** A field takes at most three digits unless its card says otherwise: the numbers on the cards stay within 100. */
export const DIGIT_ENTRY_MAX = 3;

/** What a field takes. */
export interface DigitLimits {
  readonly maxDigits: number;
  /** The largest number of the field; no limit but the digits when left out. */
  readonly max?: number;
  /** A lone leading zero: the next digit replaces it ("0", "7" → "7") or follows it ("0", "5" → "05"). */
  readonly leadingZero: "replaced" | "kept";
}

const DEFAULT_LIMITS: DigitLimits = { maxDigits: DIGIT_ENTRY_MAX, leadingZero: "replaced" };

const DIGIT = /^[0-9]$/;

/**
 * The field's digits after a digit is typed. `replace` (the field was just selected and already held a number) makes the
 * digit replace the whole number. Without other limits a lone leading zero is replaced by the next digit, so "07" never
 * stands in a field. A digit that would take the field over its limits, or anything but one digit 0–9, leaves the text
 * as it is.
 */
export function typeDigit(text: string, digit: string, replace: boolean, limits: DigitLimits = DEFAULT_LIMITS): string {
  if (!DIGIT.test(digit)) {
    return text;
  }
  const startsOver = replace || (text === "0" && limits.leadingZero === "replaced");
  const typed = startsOver ? digit : text + digit;
  const fits = typed.length <= limits.maxDigits && (limits.max === undefined || Number(typed) <= limits.max);
  return fits ? typed : text;
}

/**
 * Whether one digit key does something in the field: what it makes stays within the limits and changes the field. With
 * `replace` the digit already in the field counts too, because it starts the number over.
 */
export function acceptsDigit(text: string, digit: string, replace: boolean, limits: DigitLimits): boolean {
  const typed = typeDigit(text, digit, replace, limits);
  return typed !== text || (replace && typed === digit);
}

/** The field's digits after the backspace: the last digit goes; an empty field stays empty. */
export function eraseDigit(text: string): string {
  return text.slice(0, -1);
}

/** Whether a digit key changes the field: off only at `DIGIT_ENTRY_MAX` digits without `replace`. */
export function canType(text: string, replace: boolean): boolean {
  return replace || text.length < DIGIT_ENTRY_MAX;
}
