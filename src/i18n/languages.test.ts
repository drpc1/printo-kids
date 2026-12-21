import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PRODUCTION_HOSTNAME } from "../lib/production-host.ts";
import { availableLanguages, DEFAULT_LANGUAGE, isLanguageId, LANGUAGES } from "./languages.ts";

void describe("LANGUAGES", () => {
  void test("ids, tags and hreflang values are unique", () => {
    for (const field of ["id", "tag", "hreflang"] as const) {
      const values = LANGUAGES.map((language) => language[field]);
      assert.equal(new Set(values).size, values.length, field);
    }
  });

  void test("every tag is a canonical BCP 47 tag", () => {
    for (const language of LANGUAGES) {
      assert.deepEqual(Intl.getCanonicalLocales(language.tag), [language.tag]);
    }
  });

  void test("Polish is ready for production and English is still in preparation", () => {
    assert.deepEqual(LANGUAGES, [
      { id: "pl", tag: "pl", hreflang: "pl", nativeName: "Polski", inProduction: true },
      { id: "en", tag: "en-GB", hreflang: "en", nativeName: "English", inProduction: false },
    ]);
  });

  void test("the default language is in the registry and ready for production", () => {
    const entry = LANGUAGES.find((language) => language.id === DEFAULT_LANGUAGE);
    assert.equal(entry?.inProduction, true);
  });
});

void describe("isLanguageId", () => {
  void test("accepts the ids of the registry", () => {
    for (const language of LANGUAGES) assert.equal(isLanguageId(language.id), true);
  });

  void test("rejects an unknown id, a tag, another case and non-strings", () => {
    for (const value of ["de", "en-GB", "EN", "", null, undefined, 1]) {
      assert.equal(isLanguageId(value), false, String(value));
    }
  });
});

void describe("availableLanguages", () => {
  void test("the production host gets only the languages ready for production", () => {
    assert.deepEqual(
      availableLanguages(PRODUCTION_HOSTNAME).map((language) => language.id),
      ["pl"],
    );
  });

  void test("staging, localhost and any other host get every language", () => {
    for (const hostname of ["printo-kids-staging.printokids.workers.dev", "localhost", "127.0.0.1", ""]) {
      assert.deepEqual(
        availableLanguages(hostname).map((language) => language.id),
        ["pl", "en"],
        hostname,
      );
    }
  });
});
