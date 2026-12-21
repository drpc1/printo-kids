import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { availableLanguages } from "../i18n/languages.ts";
import { languageSwitchTarget } from "./language-switch.ts";
import { PRODUCTION_HOSTNAME } from "./production-host.ts";

const everywhere = availableLanguages("localhost");
const production = availableLanguages(PRODUCTION_HOSTNAME);

function hrefOf(...args: Parameters<typeof languageSwitchTarget>): string | undefined {
  return languageSwitchTarget(...args)?.href;
}

void describe("languageSwitchTarget", () => {
  void test("a Polish page leads to the same page in English, and back", () => {
    const toEnglish = languageSwitchTarget("pl", "/pl/maze", "", everywhere);
    assert.equal(toEnglish?.language.id, "en");
    assert.equal(toEnglish.href, "/en/maze");
    const toPolish = languageSwitchTarget("en", "/en/maze", "", everywhere);
    assert.equal(toPolish?.language.id, "pl");
    assert.equal(toPolish.href, "/pl/maze");
  });

  void test("the Polish alias leads to the prefixed page of the other language", () => {
    assert.equal(hrefOf("pl", "/maze", "", everywhere), "/en/maze");
    assert.equal(hrefOf("pl", "/", "", everywhere), "/en/");
    assert.equal(hrefOf("pl", "/how-it-works", "", everywhere), "/en/how-it-works");
  });

  void test("the home page keeps its slash and other pages drop a trailing one", () => {
    for (const pathname of ["/pl", "/pl/"]) assert.equal(hrefOf("pl", pathname, "", everywhere), "/en/", pathname);
    assert.equal(hrefOf("pl", "/pl/maze/", "", everywhere), "/en/maze");
  });

  void test("the query is kept", () => {
    assert.equal(hrefOf("pl", "/pl/maze", "?a=1&b=2", everywhere), "/en/maze?a=1&b=2");
    assert.equal(hrefOf("en", "/en/", "?x", everywhere), "/pl/?x");
  });

  void test("an encoded address stays encoded", () => {
    assert.equal(hrefOf("pl", "/pl/100%25", "", everywhere), "/en/100%25");
  });

  void test("a host with one language has no switch", () => {
    assert.equal(languageSwitchTarget("pl", "/pl/maze", "", production), null);
    assert.equal(languageSwitchTarget("pl", "/maze", "", production), null);
  });
});
