import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { availableLanguages, LANGUAGES } from "../i18n/languages.ts";
import { parseLanguagePath } from "./language-route.ts";

const everywhere = availableLanguages("localhost");
// A host that leaves English out, as the production host does with a language in preparation (languagesOn).
const withoutEnglish = LANGUAGES.filter((language) => language.id !== "en");

void describe("parseLanguagePath", () => {
  void test("a prefixed address is the page without the prefix in that language", () => {
    assert.deepEqual(parseLanguagePath("/pl/maze", everywhere), { language: "pl", rest: "/maze", prefixed: true });
    assert.deepEqual(parseLanguagePath("/en/maze", everywhere), { language: "en", rest: "/maze", prefixed: true });
    assert.deepEqual(parseLanguagePath("/en/maze/", everywhere), { language: "en", rest: "/maze/", prefixed: true });
  });

  void test("the language alone, with or without a slash, is the home page", () => {
    for (const pathname of ["/pl", "/pl/", "/en", "/en/"]) {
      const language = pathname.slice(1, 3);
      assert.deepEqual(parseLanguagePath(pathname, everywhere), { language, rest: "/", prefixed: true }, pathname);
    }
  });

  void test("an address without a prefix is the Polish alias of itself", () => {
    for (const pathname of ["/", "/maze", "/how-it-works", "/labirynt"]) {
      assert.deepEqual(
        parseLanguagePath(pathname, everywhere),
        { language: "pl", rest: pathname, prefixed: false },
        pathname,
      );
    }
  });

  void test("an unknown first segment, a tag or another case is an ordinary address", () => {
    for (const pathname of ["/xx/maze", "/en-GB/maze", "/EN/maze", "/english", "/plmaze"]) {
      assert.deepEqual(
        parseLanguagePath(pathname, everywhere),
        { language: "pl", rest: pathname, prefixed: false },
        pathname,
      );
    }
  });

  void test("a language the host leaves out is not found, Polish still works", () => {
    assert.deepEqual(parseLanguagePath("/en/maze", withoutEnglish), { notFound: true });
    assert.deepEqual(parseLanguagePath("/en/", withoutEnglish), { notFound: true });
    assert.deepEqual(parseLanguagePath("/pl/maze", withoutEnglish), { language: "pl", rest: "/maze", prefixed: true });
    assert.deepEqual(parseLanguagePath("/maze", withoutEnglish), { language: "pl", rest: "/maze", prefixed: false });
  });
});
