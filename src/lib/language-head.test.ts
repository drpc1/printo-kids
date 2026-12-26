import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { availableLanguages, LANGUAGES } from "../i18n/languages.ts";
import { languageHead } from "./language-head.ts";
import { PRODUCTION_HOSTNAME } from "./production-host.ts";

const ORIGIN = "https://example.test";
const everywhere = availableLanguages("localhost");

void describe("languageHead", () => {
  void test("the Polish page points its canonical at /pl/… and lists every language and x-default", () => {
    assert.deepEqual(languageHead("pl", "/maze", ORIGIN, everywhere), {
      lang: "pl",
      canonical: `${ORIGIN}/pl/maze`,
      alternates: [
        { hreflang: "pl", href: `${ORIGIN}/pl/maze` },
        { hreflang: "en", href: `${ORIGIN}/en/maze` },
        { hreflang: "x-default", href: `${ORIGIN}/pl/maze` },
      ],
    });
  });

  void test("the English page is en-GB with its own canonical", () => {
    const head = languageHead("en", "/maze", ORIGIN, everywhere);
    assert.equal(head.lang, "en-GB");
    assert.equal(head.canonical, `${ORIGIN}/en/maze`);
  });

  void test("the production host lists both languages", () => {
    const head = languageHead("pl", "/maze", ORIGIN, availableLanguages(PRODUCTION_HOSTNAME));
    assert.deepEqual(
      head.alternates.map((alternate) => alternate.hreflang),
      ["pl", "en", "x-default"],
    );
  });

  void test("the home page keeps its slash and another page drops a trailing one", () => {
    assert.equal(languageHead("pl", "/", ORIGIN, everywhere).canonical, `${ORIGIN}/pl/`);
    assert.equal(languageHead("en", "/", ORIGIN, everywhere).alternates.at(-1)?.href, `${ORIGIN}/pl/`);
    assert.equal(languageHead("pl", "/maze/", ORIGIN, everywhere).canonical, `${ORIGIN}/pl/maze`);
  });

  void test("hreflang leaves out a language the host does not serve", () => {
    const head = languageHead(
      "pl",
      "/maze",
      ORIGIN,
      LANGUAGES.filter((language) => language.id === "pl"),
    );
    assert.deepEqual(
      head.alternates.map((alternate) => alternate.hreflang),
      ["pl", "x-default"],
    );
  });
});
