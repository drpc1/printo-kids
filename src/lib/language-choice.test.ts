import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES } from "../i18n/languages.ts";
import { readLanguageChoice, writeLanguageChoice, type LanguageChoiceStorage } from "./language-choice.ts";

const KEY = "printo-kids:language";

void describe("readLanguageChoice", () => {
  void test("a missing key reads null", () => {
    assert.equal(readLanguageChoice(memoryStorage(null)), null);
  });

  void test("a stored language id reads back as that id", () => {
    for (const { id } of LANGUAGES) assert.equal(readLanguageChoice(memoryStorage(id)), id);
  });

  void test("an unknown language, a tag instead of an id and an empty string read null", () => {
    assert.equal(readLanguageChoice(memoryStorage("xx")), null);
    assert.equal(readLanguageChoice(memoryStorage("en-GB")), null);
    assert.equal(readLanguageChoice(memoryStorage("")), null);
  });

  void test("a throwing getItem reads null", () => {
    assert.equal(readLanguageChoice(blockedStorage()), null);
  });
});

void describe("writeLanguageChoice", () => {
  void test("the id is stored as a raw string under the key, reads back and reports success", () => {
    const storage = memoryStorage("pl");

    assert.equal(writeLanguageChoice(storage, "en"), true);

    assert.equal(storage.items.get(KEY), "en");
    assert.equal(readLanguageChoice(storage), "en");
  });

  void test("a throwing setItem does not throw and reports failure", () => {
    let written: boolean | undefined;
    assert.doesNotThrow(() => {
      written = writeLanguageChoice(blockedStorage(), "en");
    });
    assert.equal(written, false);
  });
});

function memoryStorage(storedValue: string | null): LanguageChoiceStorage & { items: Map<string, string> } {
  const items = new Map<string, string>();
  if (storedValue !== null) {
    items.set(KEY, storedValue);
  }

  return {
    items,
    getItem(key: string): string | null {
      return items.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      items.set(key, value);
    },
  };
}

function blockedStorage(): LanguageChoiceStorage {
  return {
    getItem(): string | null {
      throw new Error("getItem blocked");
    },
    setItem(): void {
      throw new Error("setItem blocked");
    },
  };
}
