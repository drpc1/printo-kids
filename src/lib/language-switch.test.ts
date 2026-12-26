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
  inProduction: false,
} as unknown as Language;
const three: readonly Language[] = [...polishAndEnglish, madeUp];

/** The list as "id address" lines. */
function listOf(...args: Parameters<typeof languageSwitchTargets>): string[] {
  return languageSwitchTargets(...args).map(({ language, href }) => `${language.id} ${href}`);
}

void describe("languageSwitchTargets", () => {
  void test("a page lists itself in every available language, its own included, in the order of the registry", () => {
    const list = ["pl /pl/maze", "en /en/maze"];
    assert.deepEqual(listOf("pl", "/pl/maze", "", polishAndEnglish), list);
    assert.deepEqual(listOf("en", "/en/maze", "", polishAndEnglish), list);
  });

  void test("a third language is on the list of every page", () => {
    const list = ["pl /pl/maze?a=1", "en /en/maze?a=1", "xx /xx/maze?a=1"];
    assert.deepEqual(listOf("pl", "/pl/maze", "?a=1", three), list);
    assert.deepEqual(listOf("en", "/en/maze", "?a=1", three), list);
    assert.deepEqual(listOf("pl", "/maze", "?a=1", three), list);
  });

  void test("the production host leaves out a language in preparation", () => {
    assert.deepEqual(listOf("pl", "/pl/", "", languagesOn(PRODUCTION_HOSTNAME, three)), ["pl /pl/", "en /en/"]);
    assert.deepEqual(listOf("pl", "/pl/", "", languagesOn("localhost", three)), ["pl /pl/", "en /en/", "xx /xx/"]);
  });

  void test("the Polish alias leads to the prefixed page of every language", () => {
    assert.deepEqual(listOf("pl", "/maze", "", polishAndEnglish), ["pl /pl/maze", "en /en/maze"]);
    assert.deepEqual(listOf("pl", "/", "", polishAndEnglish), ["pl /pl/", "en /en/"]);
    assert.deepEqual(listOf("pl", "/how-it-works", "", polishAndEnglish), [
      "pl /pl/how-it-works",
      "en /en/how-it-works",
    ]);
  });

  void test("the home page keeps its slash and other pages drop a trailing one", () => {
    for (const pathname of ["/pl", "/pl/"]) {
      assert.deepEqual(listOf("pl", pathname, "", polishAndEnglish), ["pl /pl/", "en /en/"], pathname);
    }
    assert.deepEqual(listOf("pl", "/pl/maze/", "", polishAndEnglish), ["pl /pl/maze", "en /en/maze"]);
  });

  void test("the query is kept", () => {
    assert.deepEqual(listOf("pl", "/pl/maze", "?a=1&b=2", polishAndEnglish), [
      "pl /pl/maze?a=1&b=2",
      "en /en/maze?a=1&b=2",
    ]);
    assert.deepEqual(listOf("en", "/en/", "?x", polishAndEnglish), ["pl /pl/?x", "en /en/?x"]);
  });

  void test("an encoded address stays encoded", () => {
    assert.deepEqual(listOf("pl", "/pl/100%25", "", polishAndEnglish), ["pl /pl/100%25", "en /en/100%25"]);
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
