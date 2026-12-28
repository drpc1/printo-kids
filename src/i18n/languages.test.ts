import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PRODUCTION_HOSTNAME } from "../lib/production-host.ts";
import {
  availableLanguages,
  DEFAULT_LANGUAGE,
  isLanguageId,
  languageOfTag,
  languagesOn,
  languageTag,
  LANGUAGES,
} from "./languages.ts";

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

  void test("Polish and English are ready for production, German, Spanish, Portuguese and French are in preparation", () => {
    assert.deepEqual(LANGUAGES, [
      { id: "pl", tag: "pl", hreflang: "pl", nativeName: "Polski", countryShort: "PL", inProduction: true },
      {
        id: "en",
        tag: "en-GB",
        hreflang: "en",
        nativeName: "English",
        countryShort: "UK",
        inProduction: true,
      },
      {
        id: "de",
        tag: "de-DE",
        hreflang: "de",
        nativeName: "Deutsch",
        countryShort: "DE",
        inProduction: false,
      },
      { id: "es", tag: "es-ES", hreflang: "es", nativeName: "Español", countryShort: "ES", inProduction: false },
      { id: "pt", tag: "pt-PT", hreflang: "pt", nativeName: "Português", countryShort: "PT", inProduction: false },
      { id: "fr", tag: "fr-FR", hreflang: "fr", nativeName: "Français", countryShort: "FR", inProduction: false },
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
    for (const value of ["xx", "en-GB", "EN", "", null, undefined, 1]) {
      assert.equal(isLanguageId(value), false, String(value));
    }
  });
});

void describe("availableLanguages", () => {
  void test("the production host gets Polish and English", () => {
    assert.deepEqual(
      availableLanguages(PRODUCTION_HOSTNAME).map((language) => language.id),
      ["pl", "en"],
    );
  });

  void test("every other host gets the whole registry", () => {
    for (const hostname of ["printo-kids-staging.printokids.workers.dev", "localhost", ""]) {
      assert.deepEqual(availableLanguages(hostname), LANGUAGES, hostname);
    }
  });
});

void describe("languagesOn", () => {
  const registry = [
    { id: "pl", inProduction: true },
    { id: "xx", inProduction: false },
  ];

  void test("the production host gets only the languages ready for production", () => {
    assert.deepEqual(languagesOn(PRODUCTION_HOSTNAME, registry), [registry[0]]);
  });

  void test("staging, localhost and any other host get a language in preparation too", () => {
    for (const hostname of ["printo-kids-staging.printokids.workers.dev", "localhost", "127.0.0.1", ""]) {
      assert.deepEqual(languagesOn(hostname, registry), registry, hostname);
    }
  });
});

void describe("languageTag", () => {
  void test("gives the tag of the registry, the inverse of languageOfTag", () => {
    assert.equal(languageTag("pl"), "pl");
    assert.equal(languageTag("en"), "en-GB");
    assert.equal(languageTag("de"), "de-DE");
    assert.equal(languageTag("es"), "es-ES");
    assert.equal(languageTag("pt"), "pt-PT");
    assert.equal(languageTag("fr"), "fr-FR");
    for (const language of LANGUAGES) assert.equal(languageOfTag(languageTag(language.id)), language.id);
  });
});

void describe("languageOfTag", () => {
  void test("the tag of every language of the registry reads as its id", () => {
    for (const language of LANGUAGES) assert.equal(languageOfTag(language.tag), language.id, language.tag);
    assert.equal(languageOfTag("en-GB"), "en");
  });

  void test("a tag in another case reads as the same language", () => {
    assert.equal(languageOfTag("EN-gb"), "en");
    assert.equal(languageOfTag("PL"), "pl");
  });

  void test("an unknown tag, another tag of a known language and no tag read as the default language", () => {
    for (const tag of ["xx", "en", "en-US", "de", "de-AT", "es", "es-MX", "pt", "pt-BR", "fr", "fr-CA", "", "x"]) {
      assert.equal(languageOfTag(tag), DEFAULT_LANGUAGE, tag);
    }
  });
});
