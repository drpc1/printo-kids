import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { localizedPath } from "./paths.ts";

void describe("localizedPath", () => {
  void test("puts the language in front of a card page, Polish included", () => {
    assert.equal(localizedPath("pl", "/maze"), "/pl/maze");
    assert.equal(localizedPath("en", "/how-it-works"), "/en/how-it-works");
  });

  void test("the home page always ends with a slash", () => {
    assert.equal(localizedPath("pl", "/"), "/pl/");
    assert.equal(localizedPath("en", "/"), "/en/");
  });

  void test("any other page drops a trailing slash", () => {
    assert.equal(localizedPath("pl", "/maze/"), "/pl/maze");
  });
});
