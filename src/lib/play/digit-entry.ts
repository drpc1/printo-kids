/**
 * The rules of the digit keypad of a game view (PRD US-52, glossary "Klawiatura cyfr"): what a digit and the backspace
 * do to the number in the selected field. Shared by every card that takes numbers on screen (the math crossword now,
 * the clock's "Odczytaj" later), so nothing here knows a card. The field's number is kept as its digits, `""` while
 * the field is empty.
 */

/** A field takes at most three digits: the numbers on the cards stay within 100. */
export const DIGIT_ENTRY_MAX = 3;

const DIGIT = /^[0-9]$/;

/**
 * The field's digits after a digit is typed. `replace` (the field was just selected and already held a number) makes the
 * digit replace the whole number. A lone leading zero is replaced by the next digit, so "07" never stands in a field.
 * With `DIGIT_ENTRY_MAX` digits and no `replace`, or for anything but one digit 0–9, the text stays as it is.
 */
export function typeDigit(text: string, digit: string, replace: boolean): string {
  if (!DIGIT.test(digit)) {
    return text;
  }
  if (replace || text === "0") {
    return digit;
  }
  return text.length >= DIGIT_ENTRY_MAX ? text : text + digit;
}

/** The field's digits after the backspace: the last digit goes; an empty field stays empty. */
export function eraseDigit(text: string): string {
  return text.slice(0, -1);
}

/** Whether a digit key changes the field: off only at `DIGIT_ENTRY_MAX` digits without `replace`. */
export function canType(text: string, replace: boolean): boolean {
  return replace || text.length < DIGIT_ENTRY_MAX;
}
