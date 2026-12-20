import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { pickPolishVoice, type VoiceLike } from "./speech-voice.ts";

function voice(name: string, lang: string, localService: boolean): VoiceLike {
  return { name, lang, localService, voiceURI: name };
}

void describe("pickPolishVoice", () => {
  void test("no voices, or none Polish, gives no voice", () => {
    assert.equal(pickPolishVoice([]), null);
    assert.equal(pickPolishVoice([voice("Alex", "en-US", true), voice("Anna", "de-DE", false)]), null);
  });

  void test("a network voice alone is picked", () => {
    const network = voice("Google polski", "pl-PL", false);
    assert.equal(pickPolishVoice([voice("Alex", "en-US", true), network]), network);
  });

  void test("a local voice wins over a network one in either order", () => {
    const local = voice("Zosia", "pl-PL", true);
    const network = voice("Google polski", "pl-PL", false);
    assert.equal(pickPolishVoice([network, local]), local);
    assert.equal(pickPolishVoice([local, network]), local);
  });

  void test("the first of several voices of a kind wins", () => {
    const first = voice("Polski 1", "pl-PL", true);
    const second = voice("Polski 2", "pl-PL", true);
    assert.equal(pickPolishVoice([first, second]), first);
    const paulina = voice("Microsoft Paulina - Polish (Poland)", "pl-PL", true);
    const zosia = voice("Zosia", "pl-PL", true);
    assert.equal(pickPolishVoice([paulina, zosia]), paulina);
  });

  void test("a woman's voice wins: Paulina over Adam, who comes first on Windows", () => {
    const adam = voice("Microsoft Adam - Polish (Poland)", "pl-PL", true);
    const paulina = voice("Microsoft Paulina - Polish (Poland)", "pl-PL", true);
    assert.equal(pickPolishVoice([adam, paulina]), paulina);
    assert.equal(pickPolishVoice([paulina, adam]), paulina);
  });

  void test("a voice of unknown gender comes before a man's, after a woman's", () => {
    const adam = voice("Microsoft Adam - Polish (Poland)", "pl-PL", true);
    const unknown = voice("Polski Polska", "pl-PL", true);
    const zosia = voice("Zosia (Enhanced)", "pl-PL", true);
    assert.equal(pickPolishVoice([adam, unknown]), unknown);
    assert.equal(pickPolishVoice([adam, unknown, zosia]), zosia);
  });

  void test("a local man's voice still wins over a network woman's voice", () => {
    const adam = voice("Microsoft Adam - Polish (Poland)", "pl-PL", true);
    const zofia = voice("Microsoft Zofia Online (Natural) - Polish (Poland)", "pl-PL", false);
    assert.equal(pickPolishVoice([zofia, adam]), adam);
  });

  void test("among network voices a woman's wins", () => {
    const marek = voice("Microsoft Marek Online (Natural) - Polish (Poland)", "pl-PL", false);
    const zofia = voice("Microsoft Zofia Online (Natural) - Polish (Poland)", "pl-PL", false);
    assert.equal(pickPolishVoice([marek, zofia]), zofia);
  });

  void test("a name is matched as a whole word", () => {
    const janina = voice("Janina", "pl-PL", true);
    const unknownLater = voice("Polski", "pl-PL", true);
    // "Janina" is not "Jan": it stays unknown, so the first of the two unknown voices wins.
    assert.equal(pickPolishVoice([janina, unknownLater]), janina);
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("pl_PL", "pl_PL", false);
    const upper = voice("PL", "PL-pl", false);
    assert.equal(pickPolishVoice([android]), android);
    assert.equal(pickPolishVoice([upper]), upper);
  });
});
