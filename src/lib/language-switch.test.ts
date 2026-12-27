import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES, languagesOn, type Language } from "../i18n/languages.ts";
import { languageSwitchTargets } from "./language-switch.ts";
import { PRODUCTION_HOSTNAME } from "./production-host.ts";

const polishAndEnglish = LANGUAGES.filter((language) => ["pl", "en"].includes(language.id));
const polishOnly = LANGUAGES.filter((language) => language.id === "pl");
// A language that will never be in the registry, in preparation: the list must take a third one without a change here.
const madeUp = {
  id: "xx",
  tag: "en-XX",
  hreflang: "xx",
  nativeName: "Xxxx",
  nativeCountry: "Xxxx",
  inProduction: false,
} as unknown as Language;
const three: readonly Language[] = [...polishAndEnglish, madeUp];

/** The list as "id address" lines. */
function listOf(...args: Parameters<typeof languageSwitchTargets>): string[] {
  return languageSwitchTargets(...args).map(({ language, href }) => `${language.id} ${href}`);
}

void describe("languageSwitchTargets", () => {
  void test("a page lists itself in every available language, its own included, alphabetically by its own name", () => {
    const list = ["en /en/maze", "pl /pl/maze"];
    assert.deepEqual(listOf("pl", "/pl/maze", "", polishAndEnglish), list);
    assert.deepEqual(listOf("en", "/en/maze", "", polishAndEnglish), list);
  });

  void test("a third language is on the list of every page", () => {
    const list = ["en /en/maze?a=1", "pl /pl/maze?a=1", "xx /xx/maze?a=1"];
    assert.deepEqual(listOf("pl", "/pl/maze", "?a=1", three), list);
    assert.deepEqual(listOf("en", "/en/maze", "?a=1", three), list);
    assert.deepEqual(listOf("pl", "/maze", "?a=1", three), list);
  });

  void test("the production host leaves out a language in preparation", () => {
    assert.deepEqual(listOf("pl", "/pl/", "", languagesOn(PRODUCTION_HOSTNAME, three)), ["en /en/", "pl /pl/"]);
    assert.deepEqual(listOf("pl", "/pl/", "", languagesOn("localhost", three)), ["en /en/", "pl /pl/", "xx /xx/"]);
  });

  void test("the Polish alias leads to the prefixed page of every language", () => {
    assert.deepEqual(listOf("pl", "/maze", "", polishAndEnglish), ["en /en/maze", "pl /pl/maze"]);
    assert.deepEqual(listOf("pl", "/", "", polishAndEnglish), ["en /en/", "pl /pl/"]);
    assert.deepEqual(listOf("pl", "/how-it-works", "", polishAndEnglish), [
      "en /en/how-it-works",
      "pl /pl/how-it-works",
    ]);
  });

  void test("the home page keeps its slash and other pages drop a trailing one", () => {
    for (const pathname of ["/pl", "/pl/"]) {
      assert.deepEqual(listOf("pl", pathname, "", polishAndEnglish), ["en /en/", "pl /pl/"], pathname);
    }
    assert.deepEqual(listOf("pl", "/pl/maze/", "", polishAndEnglish), ["en /en/maze", "pl /pl/maze"]);
  });

  void test("the query is kept", () => {
    assert.deepEqual(listOf("pl", "/pl/maze", "?a=1&b=2", polishAndEnglish), [
      "en /en/maze?a=1&b=2",
      "pl /pl/maze?a=1&b=2",
    ]);
    assert.deepEqual(listOf("en", "/en/", "?x", polishAndEnglish), ["en /en/?x", "pl /pl/?x"]);
  });

  void test("an encoded address stays encoded", () => {
    assert.deepEqual(listOf("pl", "/pl/100%25", "", polishAndEnglish), ["en /en/100%25", "pl /pl/100%25"]);
  });

  void test("a host with one language has no switch", () => {
    assert.deepEqual(listOf("pl", "/pl/maze", "", polishOnly), []);
    assert.deepEqual(listOf("pl", "/maze", "", polishOnly), []);
  });

  void test("the page of a language the host leaves out has no switch", () => {
    const withoutEnglish = three.filter((language) => language.id !== "en");
    assert.deepEqual(listOf("en", "/en/maze", "", withoutEnglish), []);
  });
});
