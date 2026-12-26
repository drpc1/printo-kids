// Provenance: math-crossword-on-screen (S-70, phase 1). The rules of the shared digit keypad (US-52): at most three
// digits, a leading zero, replacing the number of a field selected again, and the backspace.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { acceptsDigit, canType, DIGIT_ENTRY_MAX, eraseDigit, typeDigit, type DigitLimits } from "./digit-entry.ts";

void describe("typeDigit", () => {
  void test("appends digits to the field's number", () => {
    assert.equal(typeDigit("", "4", false), "4");
    assert.equal(typeDigit("4", "2", false), "42");
    assert.equal(typeDigit("10", "0", false), "100");
  });

  void test(`takes at most ${DIGIT_ENTRY_MAX} digits`, () => {
    assert.equal(DIGIT_ENTRY_MAX, 3);
    assert.equal(typeDigit("100", "5", false), "100");
    assert.equal(typeDigit("99", "9", false), "999");
  });

  void test("a lone leading zero is replaced by the next digit", () => {
    assert.equal(typeDigit("0", "7", false), "7");
    assert.equal(typeDigit("0", "0", false), "0");
    assert.equal(typeDigit("", "0", false), "0");
  });

  void test("replace: the first digit replaces the whole number, also a full one", () => {
    assert.equal(typeDigit("42", "5", true), "5");
    assert.equal(typeDigit("100", "3", true), "3");
    assert.equal(typeDigit("", "8", true), "8");
  });

  void test("anything but one digit 0–9 leaves the field as it is", () => {
    for (const key of ["a", "", "12", "-", " ", "٣"]) {
      assert.equal(typeDigit("4", key, false), "4", key);
      assert.equal(typeDigit("4", key, true), "4", key);
    }
  });
});

void describe("eraseDigit", () => {
  void test("removes the last digit; an empty field stays empty", () => {
    assert.equal(eraseDigit("123"), "12");
    assert.equal(eraseDigit("7"), "");
    assert.equal(eraseDigit(""), "");
  });
});

void describe("canType", () => {
  void test("digit keys are off only at three digits without replace", () => {
    assert.equal(canType("", false), true);
    assert.equal(canType("12", false), true);
    assert.equal(canType("100", false), false);
    assert.equal(canType("100", true), true);
  });
});

void describe("limits of a card's field", () => {
  const hour: DigitLimits = { maxDigits: 2, max: 12, leadingZero: "replaced" };
  const minutes: DigitLimits = { maxDigits: 2, max: 59, leadingZero: "kept" };

  void test("a digit that would take the field over its largest number is not written", () => {
    assert.equal(typeDigit("1", "2", false, hour), "12");
    assert.equal(typeDigit("1", "3", false, hour), "1");
    assert.equal(typeDigit("5", "9", false, minutes), "59");
    assert.equal(typeDigit("6", "0", false, minutes), "6");
  });

  void test("no more digits than the field takes, also when the number would fit", () => {
    assert.equal(typeDigit("05", "1", false, minutes), "05");
    assert.equal(typeDigit("12", "3", false, { maxDigits: 2, leadingZero: "replaced" }), "12");
  });

  void test("a lone leading zero is replaced or kept", () => {
    assert.equal(typeDigit("0", "7", false, hour), "7");
    assert.equal(typeDigit("0", "7", false, minutes), "07");
    assert.equal(typeDigit("0", "0", false, minutes), "00");
  });

  void test("acceptsDigit: the key does something in the field", () => {
    assert.equal(acceptsDigit("1", "2", false, hour), true);
    assert.equal(acceptsDigit("1", "3", false, hour), false);
    assert.equal(acceptsDigit("0", "0", false, hour), false);
    assert.equal(acceptsDigit("0", "0", false, minutes), true);
    assert.equal(acceptsDigit("7", "7", true, hour), true);
    assert.equal(acceptsDigit("12", "9", true, hour), true);
    assert.equal(acceptsDigit("7", "a", true, hour), false);
    assert.equal(acceptsDigit("", "9", true, { ...hour, max: 5 }), false);
  });
});
