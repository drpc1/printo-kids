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
    const first = voice("Paulina", "pl-PL", true);
    const second = voice("Adam", "pl-PL", true);
    assert.equal(pickPolishVoice([first, second]), first);
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("pl_PL", "pl_PL", false);
    const upper = voice("PL", "PL-pl", false);
    assert.equal(pickPolishVoice([android]), android);
    assert.equal(pickPolishVoice([upper]), upper);
  });
});
