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

void describe("pickVoice for German", () => {
  void test("no German voice gives no voice, even with Polish and English ones", () => {
    assert.equal(pickVoice([], "de"), null);
    assert.equal(pickVoice([voice("Paulina", "pl-PL", true), voice("Alex", "en-US", true)], "de"), null);
  });

  void test("a voice of Germany wins over an Austrian and a Swiss one, even a man's over a woman's", () => {
    const ingrid = voice("Microsoft Ingrid Online (Natural) - German (Austria)", "de-AT", false);
    const leni = voice("Microsoft Leni Online (Natural) - German (Switzerland)", "de-CH", false);
    const conrad = voice("Microsoft Conrad Online (Natural) - German (Germany)", "de-DE", false);
    assert.equal(pickVoice([ingrid, leni, conrad], "de"), conrad);
    assert.equal(pickVoice([conrad, leni, ingrid], "de"), conrad);
  });

  void test("an Austrian or a Swiss voice serves German when there is none of Germany, a woman's first", () => {
    const michael = voice("Microsoft Michael - German (Austria)", "de-AT", true);
    const karsten = voice("Microsoft Karsten - German (Switzerland)", "de-CH", true);
    const leni = voice("Leni", "de-CH", true);
    assert.equal(pickVoice([michael], "de"), michael);
    assert.equal(pickVoice([karsten, michael, leni], "de"), leni);
  });

  void test("the known names of Windows, the online service and Apple: a woman's before a man's", () => {
    const pairs = [
      ["Microsoft Stefan - German (Germany)", "Microsoft Hedda - German (Germany)"],
      ["Microsoft Stefan - German (Germany)", "Microsoft Katja - German (Germany)"],
      ["Microsoft Killian Online (Natural) - German (Germany)", "Microsoft Amala Online (Natural) - German (Germany)"],
      [
        "Microsoft Florian Multilingual Online (Natural) - German (Germany)",
        "Microsoft Seraphina Multilingual Online (Natural) - German (Germany)",
      ],
      ["Markus", "Anna"],
      ["Viktor", "Petra (Enhanced)"],
      ["Yannick", "Helena"],
      ["Martin", "Google Deutsch"],
    ] as const;
    for (const [man, woman] of pairs) {
      const male = voice(man, "de-DE", true);
      const female = voice(woman, "de-DE", true);
      const unknown = voice("Deutsch Deutschland", "de-DE", true);
      assert.equal(pickVoice([male, unknown, female], "de"), female, woman);
      assert.equal(pickVoice([male, unknown], "de"), unknown, man);
    }
  });

  void test("the device comes before the service: a local Austrian man's voice wins over a network one of Germany", () => {
    const michael = voice("Microsoft Michael - German (Austria)", "de-AT", true);
    const google = voice("Google Deutsch", "de-DE", false);
    assert.equal(pickVoice([google, michael], "de"), michael);
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("de_DE", "de_DE", false);
    assert.equal(pickVoice([voice("AT", "DE-at", false), android], "de"), android);
  });
});

void describe("pickVoice for Spanish", () => {
  void test("no Spanish voice gives no voice: a Catalan and a Portuguese one are not Spanish", () => {
    assert.equal(pickVoice([], "es"), null);
    assert.equal(pickVoice([voice("Montse", "ca-ES", true), voice("Joana", "pt-PT", true)], "es"), null);
  });

  void test("a voice of Spain wins over a Mexican one in either order", () => {
    const monica = voice("Mónica", "es-ES", true);
    const paulina = voice("Paulina", "es-MX", true);
    assert.equal(pickVoice([paulina, monica], "es"), monica);
    assert.equal(pickVoice([monica, paulina], "es"), monica);
    const jorge = voice("Jorge", "es-ES", true);
    assert.equal(pickVoice([paulina, jorge], "es"), jorge);
  });

  void test("an American voice serves Spanish when there is none of Spain", () => {
    const paulina = voice("Paulina", "es-MX", true);
    const google = voice("Google español de Estados Unidos", "es-US", false);
    const latin = voice("Español", "es-419", true);
    for (const only of [paulina, google, latin]) assert.equal(pickVoice([only], "es"), only, only.name);
  });

  void test("the device comes before the service: a local Mexican voice wins over a network one of Spain", () => {
    const sabina = voice("Microsoft Sabina - Spanish (Mexico)", "es-MX", true);
    const google = voice("Google español", "es-ES", false);
    assert.equal(pickVoice([google, sabina], "es"), sabina);
  });

  void test("the known names of Windows, the online service and Apple: a woman's before a man's", () => {
    const pairs = [
      ["Microsoft Pablo - Spanish (Spain)", "Microsoft Helena - Spanish (Spain)"],
      ["Microsoft Pablo - Spanish (Spain)", "Microsoft Laura - Spanish (Spain)"],
      ["Microsoft Alvaro Online (Natural) - Spanish (Spain)", "Microsoft Elvira Online (Natural) - Spanish (Spain)"],
      ["Álvaro", "Marisol"],
      ["Jorge", "Mónica"],
      ["Google español", "Mónica (mejorada)"],
    ] as const;
    for (const [man, woman] of pairs) {
      const male = voice(man, "es-ES", true);
      const female = voice(woman, "es-ES", true);
      const unknown = voice("Español España", "es-ES", true);
      assert.equal(pickVoice([male, unknown, female], "es"), female, woman);
      assert.equal(pickVoice([male, unknown], "es"), unknown, man);
    }
  });

  void test("Google español is a man's voice, Google español de Estados Unidos a woman's", () => {
    const man = voice("Google español", "es-US", false);
    const woman = voice("Google español de Estados Unidos", "es-US", false);
    const unknown = voice("Español", "es-US", false);
    assert.equal(pickVoice([man, unknown, woman], "es"), woman);
    assert.equal(pickVoice([man, unknown], "es"), unknown);
  });

  void test("a name with a composed or a decomposed accent reads the same", () => {
    const unknown = voice("Español España", "es-ES", true);
    for (const form of ["NFC", "NFD"] as const) {
      const monica = voice("Mónica".normalize(form), "es-ES", true);
      assert.equal(pickVoice([unknown, monica], "es"), monica, form);
      const alvaro = voice("Álvaro".normalize(form), "es-ES", true);
      assert.equal(pickVoice([alvaro, unknown], "es"), unknown, form);
    }
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("es_ES", "es_ES", false);
    assert.equal(pickVoice([voice("MX", "ES-mx", false), android], "es"), android);
  });
});

void describe("pickVoice for Portuguese", () => {
  void test("no Portuguese voice gives no voice: a Spanish and a Galician one are not Portuguese", () => {
    assert.equal(pickVoice([], "pt"), null);
    assert.equal(pickVoice([voice("Mónica", "es-ES", true), voice("Carmela", "gl-ES", true)], "pt"), null);
  });

  void test("a voice of Portugal wins over a Brazilian one in either order", () => {
    const joana = voice("Joana", "pt-PT", true);
    const luciana = voice("Luciana", "pt-BR", true);
    assert.equal(pickVoice([luciana, joana], "pt"), joana);
    assert.equal(pickVoice([joana, luciana], "pt"), joana);
    const joaquim = voice("Joaquim", "pt-PT", true);
    assert.equal(pickVoice([luciana, joaquim], "pt"), joaquim);
  });

  void test("a Brazilian voice serves Portuguese when there is none of Portugal", () => {
    const google = voice("Google português do Brasil", "pt-BR", false);
    const luciana = voice("Luciana", "pt-BR", true);
    for (const only of [google, luciana]) assert.equal(pickVoice([only], "pt"), only, only.name);
  });

  void test("the device comes before the service: a local Brazilian voice wins over a network one of Portugal", () => {
    const maria = voice("Microsoft Maria - Portuguese (Brazil)", "pt-BR", true);
    const raquel = voice("Microsoft Raquel Online (Natural) - Portuguese (Portugal)", "pt-PT", false);
    assert.equal(pickVoice([raquel, maria], "pt"), maria);
  });

  void test("the known names of Portugal: a woman's before a man's", () => {
    const pairs = [
      ["Joaquim", "Joana"],
      ["Joaquim", "Catarina"],
      ["Microsoft Duarte Online (Natural) - Portuguese (Portugal)", "Microsoft Helia - Portuguese (Portugal)"],
      [
        "Microsoft Duarte Online (Natural) - Portuguese (Portugal)",
        "Microsoft Raquel Online (Natural) - Portuguese (Portugal)",
      ],
    ] as const;
    expectOrder(pairs, "pt-PT");
  });

  void test("the known names of Brazil: a woman's before a man's", () => {
    const pairs = [
      ["Microsoft Daniel - Portuguese (Brazil)", "Microsoft Maria - Portuguese (Brazil)"],
      ["Felipe", "Luciana"],
      ["Felipe", "Fernanda (melhorada)"],
      [
        "Microsoft Antônio Online (Natural) - Portuguese (Brazil)",
        "Microsoft Francisca Online (Natural) - Portuguese (Brazil)",
      ],
      [
        "Microsoft Antonio Online (Natural) - Portuguese (Brazil)",
        "Microsoft ThalitaMultilingual Online (Natural) - Portuguese (Brazil)",
      ],
      ["Felipe", "Google português do Brasil"],
    ] as const;
    expectOrder(pairs, "pt-BR");
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("pt_PT", "pt_PT", false);
    assert.equal(pickVoice([voice("BR", "PT-br", false), android], "pt"), android);
  });

  function expectOrder(pairs: readonly (readonly [man: string, woman: string])[], lang: string): void {
    for (const [man, woman] of pairs) {
      const male = voice(man, lang, true);
      const female = voice(woman, lang, true);
      const unknown = voice("Português", lang, true);
      assert.equal(pickVoice([male, unknown, female], "pt"), female, woman);
      assert.equal(pickVoice([male, unknown], "pt"), unknown, man);
    }
  }
});

void describe("pickVoice for French", () => {
  void test("no French voice gives no voice: a Spanish and a Catalan one are not French", () => {
    assert.equal(pickVoice([], "fr"), null);
    assert.equal(pickVoice([voice("Mónica", "es-ES", true), voice("Montse", "ca-ES", true)], "fr"), null);
  });

  void test("a voice of France wins over a Canadian one in either order, a man's too", () => {
    const thomas = voice("Thomas", "fr-FR", true);
    const amelie = voice("Amélie", "fr-CA", true);
    assert.equal(pickVoice([amelie, thomas], "fr"), thomas);
    assert.equal(pickVoice([thomas, amelie], "fr"), thomas);
    const marie = voice("Marie", "fr-FR", true);
    assert.equal(pickVoice([amelie, thomas, marie], "fr"), marie);
  });

  void test("a Canadian, Belgian or Swiss voice serves French when there is none of France", () => {
    const others = [voice("Amélie", "fr-CA", true), voice("Aude", "fr-BE", true), voice("Ariane", "fr-CH", false)];
    for (const only of others) assert.equal(pickVoice([only], "fr"), only, only.name);
  });

  void test("the device comes before the service: a local Canadian voice wins over the network Google français", () => {
    const caroline = voice("Microsoft Caroline - French (Canada)", "fr-CA", true);
    const google = voice("Google français", "fr-FR", false);
    assert.equal(pickVoice([google, caroline], "fr"), caroline);
    assert.equal(pickVoice([google], "fr"), google);
  });

  void test("the known names of France: a woman's before a man's", () => {
    const pairs = [
      ["Microsoft Paul - French (France)", "Microsoft Hortense - French (France)"],
      ["Microsoft Paul - French (France)", "Microsoft Hortence - French (France)"],
      ["Microsoft Paul - French (France)", "Microsoft Julie - French (France)"],
      ["Microsoft Henri Online (Natural) - French (France)", "Microsoft Denise Online (Natural) - French (France)"],
      ["Microsoft Henri Online (Natural) - French (France)", "Microsoft Éloïse Online (Natural) - French (France)"],
      [
        "Microsoft RemyMultilingual Online (Natural) - French (France)",
        "Microsoft VivienneMultilingual Online (Natural) - French (France)",
      ],
      ["Rémy", "Google français"],
      ["Thomas", "Audrey"],
      // One accented letter, and a letter with the accent as a sign of its own.
      ["Thomas", "Aurélie".normalize("NFC")],
      ["Thomas", "Aurélie".normalize("NFD")],
    ] as const;
    expectOrder(pairs, "fr-FR");
  });

  void test("the known names of Canada, Belgium and Switzerland: a woman's before a man's", () => {
    expectOrder(
      [
        ["Microsoft Claude - French (Canada)", "Microsoft Caroline - French (Canada)"],
        ["Antoine", "Sylvie"],
        ["Jean", "Chantal"],
        ["Thierry", "Amélie"],
        ["Nicolas", "Amélie"],
      ],
      "fr-CA",
    );
    expectOrder(
      [
        ["Gérard", "Charline"],
        ["Gérard", "Aude"],
      ],
      "fr-BE",
    );
    expectOrder(
      [
        ["Fabrice", "Ariane"],
        ["Guillaume", "Ariane"],
      ],
      "fr-CH",
    );
  });

  void test("lang is read with an underscore and any case", () => {
    const android = voice("fr_FR", "fr_FR", false);
    assert.equal(pickVoice([voice("CA", "FR-ca", false), android], "fr"), android);
  });

  function expectOrder(pairs: readonly (readonly [man: string, woman: string])[], lang: string): void {
    for (const [man, woman] of pairs) {
      const male = voice(man, lang, true);
      const female = voice(woman, lang, true);
      const unknown = voice("Français", lang, true);
      assert.equal(pickVoice([male, unknown, female], "fr"), female, woman);
      assert.equal(pickVoice([male, unknown], "fr"), unknown, man);
    }
  }
});
