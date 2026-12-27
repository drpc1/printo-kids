import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { dictionaryOf as dictionaryOfPage } from "./dictionaries.browser.ts";
import { dictionaryOf, MESSAGES } from "./dictionaries.ts";
import { LANGUAGES } from "./languages.ts";

void describe("dictionaryOf on the server", () => {
  void test("returns the dictionary of every language of the registry", () => {
    for (const { id } of LANGUAGES) {
      assert.equal(dictionaryOf(id), MESSAGES[id]);
    }
  });
});

void describe("dictionaryOf in the browser", () => {
  afterEach(() => {
    globalThis.printoKidsTexts = undefined;
  });

  void test("returns the texts written into the page", () => {
    globalThis.printoKidsTexts = { language: "en", messages: MESSAGES.en };
    assert.equal(dictionaryOfPage("en"), MESSAGES.en);
  });

  void test("throws for a language the page does not carry, naming both", () => {
    globalThis.printoKidsTexts = { language: "en", messages: MESSAGES.en };
    assert.throws(() => dictionaryOfPage("pl"), /no dictionary of "pl" \(it has: en\)/);
  });

  void test("throws on a page without texts", () => {
    assert.throws(() => dictionaryOfPage("pl"), /no dictionary of "pl" \(it has: none\)/);
  });
});
