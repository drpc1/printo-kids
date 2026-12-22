// Provenance: gh683-glosnik-polecenia (phase 2; GitHub 683)
// What the speaker of every game view reads (decision 2026-12-20): a card whose game differs from the paper has its own
// screen sentence, every other card reads the very sentence of its paper card (the same field, not a copy). A voice
// reads signs, digits and an ellipsis badly, so no sentence has them. The game views pass these same fields to
// `PlayShell`; the e2e test play-speaker.spec.ts checks the views read them.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { clockModeById } from "../clock/levels.ts";
import { CODING_LEVELS, codingInstruction, codingModeById, codingScreenInstruction } from "../coding/levels.ts";
import { MATH_CROSSWORD_SHEET } from "../math-crossword/sheet.ts";
import { MONEY_SHEET } from "../money/sheet.ts";
import { NUMBER_MAZE_LEVELS } from "../number-maze/levels.ts";
import { ODD_ONE_OUT_SHEET } from "../odd-one-out/sheet.ts";
import { SEQUENCE_SHEET } from "../sequence/sheet.ts";
import { SHADOWS_SHEET } from "../shadows/sheet.ts";
import { SIZE_ORDER_SHEET } from "../size-order/sheet.ts";
import { SUDOKU_SHEET } from "../sudoku/sheet.ts";
import { levelLabel } from "../level-text.ts";

interface Spoken {
  /** The card and its level or mode. */
  name: string;
  /** What the speaker reads. */
  speaker: string;
  /** The sentence on the paper card. */
  paper: string;
  /** The sentence of the plan's table, written out, so a changed field cannot pass by itself. */
  expected: string;
  /** The card has its own screen sentence; otherwise the speaker reads the paper sentence. */
  screen: boolean;
}

const zapisz = codingModeById("zapisz");
const wykonaj = codingModeById("wykonaj");
const polacz = clockModeById("polacz");

const SPOKEN: readonly Spoken[] = [
  {
    name: "Sudoku",
    speaker: SUDOKU_SHEET.instructionText,
    paper: SUDOKU_SHEET.instructionText,
    expected: "Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.",
    screen: false,
  },
  {
    name: "Kto ma więcej",
    speaker: MONEY_SHEET.screenInstruction,
    paper: MONEY_SHEET.instructionText,
    expected: "Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
    screen: true,
  },
  {
    name: "Który nie pasuje",
    speaker: ODD_ONE_OUT_SHEET.screenInstruction,
    paper: ODD_ONE_OUT_SHEET.instructionText,
    expected: "Wybierz element, który nie pasuje do innych w rzędzie.",
    screen: true,
  },
  {
    name: "Od najmniejszego",
    speaker: SIZE_ORDER_SHEET.screenInstruction,
    paper: SIZE_ORDER_SHEET.instruction,
    expected: "Ułóż obrazki od najmniejszego. Przeciągnij je palcem.",
    screen: true,
  },
  {
    name: "Sekwencje",
    speaker: SEQUENCE_SHEET.instructionText,
    paper: SEQUENCE_SHEET.instructionText,
    expected: "Co pasuje w puste pole? Uzupełnij.",
    screen: false,
  },
  {
    name: "Cienie",
    speaker: SHADOWS_SHEET.instruction,
    paper: SHADOWS_SHEET.instruction,
    expected: "Połącz każdy obrazek z jego cieniem.",
    screen: false,
  },
  {
    name: "Zegar Połącz",
    speaker: polacz.instruction,
    paper: polacz.instruction,
    expected: "Połącz zegar z tą samą godziną.",
    screen: false,
  },
  {
    name: "Krzyżówka matematyczna",
    speaker: MATH_CROSSWORD_SHEET.instruction,
    paper: MATH_CROSSWORD_SHEET.instruction,
    expected: "Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.",
    screen: false,
  },
  ...CODING_LEVELS.flatMap((level) => [
    {
      name: `Kodowanie ${levelLabel("pl", level.name)} Zapisz`,
      speaker: codingScreenInstruction(level, zapisz),
      paper: codingInstruction(level, zapisz),
      expected: level.grouped
        ? "Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka."
        : "Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok.",
      screen: false,
    },
    {
      name: `Kodowanie ${levelLabel("pl", level.name)} Wykonaj`,
      speaker: codingScreenInstruction(level, wykonaj),
      paper: codingInstruction(level, wykonaj),
      expected: "Poprowadź drogę zgodnie ze strzałkami.",
      screen: true,
    },
  ]),
  ...NUMBER_MAZE_LEVELS.map((level) => ({
    name: `Labirynt liczbowy ${levelLabel("pl", level.name)}`,
    speaker: level.screenInstruction,
    paper: level.instruction,
    expected:
      level.step === 1
        ? "Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety."
        : level.step === 2
          ? "Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety."
          : "Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety.",
    screen: true,
  })),
];

void describe("the sentences the speaker of the game view reads", () => {
  void test("ten cards, with every level of the number maze and every level and mode of the coding card", () => {
    const cards = new Set(SPOKEN.map((line) => line.name.replace(/ (Poziom \d|Połącz).*$/, "")));
    assert.equal(cards.size, 10);
    assert.equal(SPOKEN.length, 8 + CODING_LEVELS.length * 2 + NUMBER_MAZE_LEVELS.length);
  });

  for (const line of SPOKEN) {
    void test(`${line.name}: a sentence a voice can read`, () => {
      assert.notEqual(line.speaker.trim(), "");
      assert.match(line.speaker, /[.?]$/);
      assert.doesNotMatch(line.speaker, /[<>=…\d]/);
    });

    void test(`${line.name}: ${line.screen ? "the screen sentence" : "the paper sentence"} of the plan`, () => {
      assert.equal(line.speaker, line.expected);
      if (line.screen) {
        assert.notEqual(line.paper, line.expected);
      } else {
        assert.equal(line.paper, line.expected);
      }
    });
  }
});
