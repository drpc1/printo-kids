import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { pickVoice, type VoiceLike } from "./speech-voice.ts";

function voice(name: string, lang: string, localService: boolean): VoiceLike {
  return { name, lang, localService, voiceURI: name };
}

void describe("pickVoice for Polish", () => {
  void test("no voices, or none Polish, gives no voice", () => {
    assert.equal(pickVoice([], "pl"), null);
    assert.equal(pickVoice([voice("Alex", "en-US", true), voice("Anna", "de-DE", false)], "pl"), null);
  });

  void test("a network voice alone is picked", () => {
    const network = voice("Google polski", "pl-PL", false);
    assert.equal(pickVoice([voice("Alex", "en-US", true), network], "pl"), network);
  });

  void test("a local voice wins over a network one in either order", () => {
    const local = voice("Zosia", "pl-PL", true);
    const network = voice("Google polski", "pl-PL", false);
    assert.equal(pickVoice([network, local], "pl"), local);
    assert.equal(pickVoice([local, network], "pl"), local);
  });

  void test("the first of several voices of a kind wins", () => {
    const first = voice("Polski 1", "pl-PL", true);
    const second = voice("Polski 2", "pl-PL", true);
    assert.equal(pickVoice([first, second], "pl"), first);
    const paulina = voice("Microsoft Paulina - Polish (Poland)", "pl-PL", true);
    const zosia = voice("Zosia", "pl-PL", true);
    assert.equal(pickVoice([paulina, zosia], "pl"), paulina);
  });

  void test("Polish has no region, so a voice tagged only pl does not beat a pl-PL woman's voice", () => {
    const adam = voice("Adam", "pl", true);
    const paulina = voice("Microsoft Paulina - Polish (Poland)", "pl-PL", true);
    assert.equal(pickVoice([adam, paulina], "pl"), paulina);
  });

  void test("a woman's voice wins: Paulina over Adam, who comes first on Windows", () => {
    const adam = voice("Microsoft Adam - Polish (Poland)", "pl-PL", true);
    const paulina = voice("Microsoft Paulina - Polish (Poland)", "pl-PL", true);
    assert.equal(pickVoice([adam, paulina], "pl"), paulina);
    assert.equal(pickVoice([paulina, adam], "pl"), paulina);
  });

  void test("a voice of unknown gender comes before a man's, after a woman's", () => {
    const adam = voice("Microsoft Adam - Polish (Poland)", "pl-PL", true);
    const unknown = voice("Polski Polska", "pl-PL", true);
    const zosia = voice("Zosia (Enhanced)", "pl-PL", true);
    assert.equal(pickVoice([adam, unknown], "pl"), unknown);
    assert.equal(pickVoice([adam, unknown, zosia], "pl"), zosia);
  });

  void test("a local man's voice still wins over a network woman's voice", () => {
    const adam = voice("Microsoft Adam - Polish (Poland)", "pl-PL", true);
    const zofia = voice("Microsoft Zofia Online (Natural) - Polish (Poland)", "pl-PL", false);
    assert.equal(pickVoice([zofia, adam], "pl"), adam);
  });

  void test("among network voices a woman's wins", () => {
    const marek = voice("Microsoft Marek Online (Natural) - Polish (Poland)", "pl-PL", false);
    const zofia = voice("Microsoft Zofia Online (Natural) - Polish (Poland)", "pl-PL", false);
    assert.equal(pickVoice([marek, zofia], "pl"), zofia);
  });

  void test("a name is matched as a whole word", () => {
    const janina = voice("Janina", "pl-PL", true);
    const unknownLater = voice("Polski", "pl-PL", true);
    // "Janina" is not "Jan": it stays unknown, so the first of the two unknown voices wins.
    assert.equal(pickVoice([janina, unknownLater], "pl"), janina);
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("pl_PL", "pl_PL", false);
    const upper = voice("PL", "PL-pl", false);
    assert.equal(pickVoice([android], "pl"), android);
    assert.equal(pickVoice([upper], "pl"), upper);
  });
});

void describe("pickVoice for English", () => {
  void test("no English voice gives no voice, even with Polish ones", () => {
    assert.equal(pickVoice([], "en"), null);
    assert.equal(pickVoice([voice("Paulina", "pl-PL", true), voice("Google polski", "pl-PL", false)], "en"), null);
  });

  void test("an English voice is never picked for Polish, nor a Polish one for English", () => {
    const paulina = voice("Paulina", "pl-PL", false);
    const libby = voice("Microsoft Libby - English (United Kingdom)", "en-GB", true);
    assert.equal(pickVoice([libby], "pl"), null);
    assert.equal(pickVoice([libby, paulina], "pl"), paulina);
    assert.equal(pickVoice([paulina, libby], "en"), libby);
  });

  void test("any en-* voice serves English when there is no British one", () => {
    const alex = voice("Alex", "en-US", true);
    const android = voice("en_AU", "en_AU", false);
    assert.equal(pickVoice([alex], "en"), alex);
    assert.equal(pickVoice([android], "en"), android);
  });

  void test("an en-GB voice wins over other en-* voices in either order", () => {
    const alex = voice("Alex", "en-US", true);
    const british = voice("English (United Kingdom)", "en-GB", true);
    assert.equal(pickVoice([alex, british], "en"), british);
    assert.equal(pickVoice([british, alex], "en"), british);
  });

  void test("a region after a script subtag counts: en-Latn-GB is British, en-Latn-US is not", () => {
    // A known woman of another region: only the region can put the unknown British voice first.
    const samantha = voice("Samantha", "en-US", true);
    const british = voice("English", "en-Latn-GB", true);
    const american = voice("English", "en-Latn-US", true);
    const plain = voice("English (United Kingdom)", "en-GB", true);
    assert.equal(pickVoice([samantha, british], "en"), british);
    assert.equal(pickVoice([american, plain], "en"), plain);
  });

  void test("an extension is not a region: en-US-u-rg-gb is American", () => {
    const extended = voice("English", "en-US-u-rg-gb", true);
    const unknown = voice("English", "en-u-gb", true);
    const british = voice("English (United Kingdom)", "en-GB", true);
    assert.equal(pickVoice([extended, unknown, british], "en"), british);
  });

  void test("the known names of Windows, the online service and Apple: a woman's before a man's", () => {
    const pairs = [
      ["Microsoft George - English (United Kingdom)", "Microsoft Susan - English (United Kingdom)"],
      [
        "Microsoft Thomas Online (Natural) - English (United Kingdom)",
        "Microsoft Maisie Online (Natural) - English (United Kingdom)",
      ],
      ["Oliver", "Kate"],
      ["Arthur", "Martha"],
      ["Daniel", "Stephanie (Enhanced)"],
    ] as const;
    for (const [man, woman] of pairs) {
      const male = voice(man, "en-GB", true);
      const female = voice(woman, "en-GB", true);
      const unknown = voice("English (United Kingdom)", "en-GB", true);
      assert.equal(pickVoice([male, unknown, female], "en"), female, woman);
      assert.equal(pickVoice([male, unknown], "en"), unknown, man);
    }
  });

  void test("the region comes before gender: a British man's voice wins over an American woman's", () => {
    const george = voice("Microsoft George - English (United Kingdom)", "en-GB", true);
    const samantha = voice("Samantha", "en-US", true);
    const libbyUs = voice("Libby", "en-US", true);
    assert.equal(pickVoice([libbyUs, george], "en"), george);
    assert.equal(pickVoice([samantha, george], "en"), george);
  });

  void test("the device comes before the region: a local en-US voice wins over a network en-GB one", () => {
    const alex = voice("Alex", "en-US", true);
    const sonia = voice("Microsoft Sonia Online (Natural) - English (United Kingdom)", "en-GB", false);
    assert.equal(pickVoice([sonia, alex], "en"), alex);
  });

  void test("among British voices a woman's wins, then unknown, then a man's", () => {
    const george = voice("Microsoft George - English (United Kingdom)", "en-GB", true);
    const hazel = voice("Microsoft Hazel - English (United Kingdom)", "en-GB", true);
    const unknown = voice("English (United Kingdom)", "en-GB", true);
    assert.equal(pickVoice([george, hazel], "en"), hazel);
    assert.equal(pickVoice([george, unknown], "en"), unknown);
    assert.equal(pickVoice([george, unknown, hazel], "en"), hazel);
  });

  void test("among network British voices a woman's wins, and two men's voices go by the list", () => {
    const male = voice("Google UK English Male", "en-GB", false);
    const female = voice("Google UK English Female", "en-GB", false);
    const ryan = voice("Microsoft Ryan Online (Natural) - English (United Kingdom)", "en-GB", false);
    assert.equal(pickVoice([male, female], "en"), female);
    assert.equal(pickVoice([ryan, male], "en"), ryan);
  });

  void test("among voices of other regions a woman's still wins", () => {
    const daniel = voice("Daniel", "en-US", true);
    const serena = voice("Serena", "en-AU", true);
    assert.equal(pickVoice([daniel, serena], "en"), serena);
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("en_GB", "en_GB", false);
    const upper = voice("EN", "EN-us", false);
    assert.equal(pickVoice([upper, android], "en"), android);
    assert.equal(pickVoice([upper], "en"), upper);
  });
});
