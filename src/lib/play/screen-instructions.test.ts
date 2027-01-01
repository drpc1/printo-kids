// Provenance: gh683-glosnik-polecenia (phase 2; GitHub 683)
// What the speaker of every game view reads (decision 2026-12-20): a card whose game differs from the paper has its own
// screen sentence, every other card reads the very sentence of its paper card (the same key, not a copy). A voice
// reads signs, digits and an ellipsis badly, so no sentence has them. The game views pass these same fields to
// `PlayShell`; the e2e test play-speaker.spec.ts checks the views read them.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LANGUAGES, type LanguageId } from "../../i18n/languages.ts";
import { MESSAGES } from "../../i18n/dictionaries.ts";
import { t, type PlainMessageKey } from "../../i18n/t.ts";
import { clockModeById } from "../clock/levels.ts";
import { CODING_LEVELS, codingInstructionKey, codingModeById, codingScreenInstructionKey } from "../coding/levels.ts";
import { countAnswerModeById, countLevelById } from "../count/levels.ts";
import { COUNT_SHEET, countScreenInstructionKey } from "../count/sheet.ts";
import { MATH_CROSSWORD_SHEET } from "../math-crossword/sheet.ts";
import { MONEY_SHEET } from "../money/sheet.ts";
import { NUMBER_MAZE_LEVELS } from "../number-maze/levels.ts";
import { ODD_ONE_OUT_SHEET } from "../odd-one-out/sheet.ts";
import { instructionSpeech } from "./instruction-speech.ts";
import { SEQUENCE_SHEET } from "../sequence/sheet.ts";
import { SHADOWS_SHEET } from "../shadows/sheet.ts";
import { SHOP_SHEET } from "../shop/sheet.ts";
import { SIZE_ORDER_SHEET } from "../size-order/sheet.ts";
import { SUDOKU_SHEET } from "../sudoku/sheet.ts";
import { levelLabel } from "../level-text.ts";

interface Spoken {
  /** The card and its level or mode. */
  name: string;
  /** The key of what the speaker reads. */
  speaker: PlainMessageKey;
  /** The key of the sentence on the paper card. */
  paper: PlainMessageKey;
  /** The sentence in every language, written out, so a changed field cannot pass by itself. */
  expected: Record<LanguageId, string>;
  /** The card has its own screen sentence; otherwise the speaker reads the paper sentence. */
  screen: boolean;
}

const zapisz = codingModeById("zapisz");
const wykonaj = codingModeById("wykonaj");
const odczytaj = clockModeById("odczytaj");
const polacz = clockModeById("polacz");

const SPOKEN: readonly Spoken[] = [
  {
    name: "Sudoku",
    speaker: SUDOKU_SHEET.instructionKey,
    paper: SUDOKU_SHEET.instructionKey,
    expected: {
      pl: "Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.",
      en: "Fill in the empty squares. No repeats in any row, column or box.",
      de: "Fülle die leeren Felder aus. In Zeile, Spalte und Block darf nichts doppelt sein.",
      es: "Completa las casillas vacías. No repitas nada en filas, columnas ni bloques.",
      pt: "Completa as casas vazias. Nada se repete numa linha, coluna ou bloco.",
      fr: "Complète les cases vides. Pas de répétition par ligne, colonne ou bloc.",
    },
    screen: false,
  },
  {
    name: "Kto ma więcej",
    speaker: MONEY_SHEET.screenInstructionKey,
    paper: MONEY_SHEET.instructionKey,
    expected: {
      pl: "Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
      en: "Where is there more money? Put in a sign: greater than, less than or equal to.",
      de: "Wo ist mehr Geld? Setze das Zeichen ein: größer, kleiner oder gleich.",
      es: "¿Dónde hay más dinero? Pon el signo: mayor, menor o igual.",
      pt: "Onde há mais dinheiro? Põe o sinal: maior, menor ou igual.",
      fr: "Où y a-t-il le plus d’argent\u00a0? Mets le signe\u00a0: plus grand, plus petit ou égal.",
    },
    screen: true,
  },
  {
    name: "Który nie pasuje",
    speaker: ODD_ONE_OUT_SHEET.screenInstructionKey,
    paper: ODD_ONE_OUT_SHEET.instructionKey,
    expected: {
      pl: "Wybierz element, który nie pasuje do innych w rzędzie.",
      en: "Choose the odd one out in each row.",
      de: "Wähle in jeder Reihe aus, was nicht dazu passt.",
      es: "Elige el intruso de cada fila.",
      pt: "Escolhe em cada linha a imagem que não pertence ao grupo.",
      fr: "Choisis l’intrus dans chaque ligne.",
    },
    screen: true,
  },
  {
    name: "Od najmniejszego",
    speaker: SIZE_ORDER_SHEET.screenInstructionKey,
    paper: SIZE_ORDER_SHEET.instructionKey,
    expected: {
      pl: "Ułóż obrazki od najmniejszego. Przeciągnij je palcem.",
      en: "Put the pictures in order from the smallest. Drag them with your finger.",
      de: "Ordne die Bilder vom kleinsten zum größten. Ziehe sie mit dem Finger.",
      es: "Ordena los dibujos de menor a mayor. Arrástralos con el dedo.",
      pt: "Ordena as imagens da mais pequena à maior. Arrasta-as com o dedo.",
      fr: "Range les images de la plus petite à la plus grande. Déplace-les avec ton doigt.",
    },
    screen: true,
  },
  {
    name: "Sekwencje",
    speaker: SEQUENCE_SHEET.instructionKey,
    paper: SEQUENCE_SHEET.instructionKey,
    expected: {
      pl: "Co pasuje w puste pole? Uzupełnij.",
      en: "What goes in the empty box? Fill it in.",
      de: "Was passt in das leere Feld? Ergänze es.",
      es: "¿Qué va en la casilla vacía? Complétala.",
      pt: "O que falta na casa vazia? Completa.",
      fr: "Que manque-t-il\u00a0? Complète les cases vides.",
    },
    screen: false,
  },
  {
    name: "Cienie",
    speaker: SHADOWS_SHEET.instructionKey,
    paper: SHADOWS_SHEET.instructionKey,
    expected: {
      pl: "Połącz każdy obrazek z jego cieniem.",
      en: "Match each picture to its shadow.",
      de: "Verbinde jedes Bild mit seinem Schatten.",
      es: "Une cada dibujo con su sombra.",
      pt: "Liga cada imagem à sua sombra.",
      fr: "Relie chaque image à son ombre.",
    },
    screen: false,
  },
  {
    name: "Sklepik",
    speaker: SHOP_SHEET.instructionKey,
    paper: SHOP_SHEET.instructionKey,
    expected: {
      pl: "Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.",
      en: "How much do you pay? Match each price to the right money.",
      de: "Wie viel bezahlst du? Verbinde den Preis mit dem passenden Geld.",
      es: "¿Cuánto pagas? Une cada precio con el dinero que necesitas.",
      pt: "Quanto pagas? Liga cada preço ao dinheiro certo.",
      fr: "Combien paies-tu\u00a0? Relie chaque prix à l’argent qu’il faut.",
    },
    screen: false,
  },
  {
    name: "Zegar Odczytaj",
    speaker: odczytaj.instructionKey,
    paper: odczytaj.instructionKey,
    expected: {
      pl: "Która godzina? Wpisz pod zegarem.",
      en: "What time is it? Write it under the clock.",
      de: "Wie spät ist es? Schreibe es unter die Uhr.",
      es: "¿Qué hora es? Escríbela debajo del reloj.",
      pt: "Que horas são? Escreve por baixo do relógio.",
      fr: "Quelle heure est-il\u00a0? Écris-la sous l’horloge.",
    },
    screen: false,
  },
  {
    name: "Zegar Połącz",
    speaker: polacz.instructionKey,
    paper: polacz.instructionKey,
    expected: {
      pl: "Połącz zegar z tą samą godziną.",
      en: "Match each clock to its time.",
      de: "Verbinde jede Uhr mit der passenden Uhrzeit.",
      es: "Une cada reloj con su hora.",
      pt: "Liga cada relógio à hora certa.",
      fr: "Relie chaque horloge à la bonne heure.",
    },
    screen: false,
  },
  {
    name: "Krzyżówka matematyczna",
    speaker: MATH_CROSSWORD_SHEET.instructionKey,
    paper: MATH_CROSSWORD_SHEET.instructionKey,
    expected: {
      pl: "Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.",
      en: "Fill in the crossword. Read the sums across and down.",
      de: "Löse das Rätsel. Rechne nach rechts und nach unten.",
      es: "Completa las cuentas en horizontal y en vertical.",
      pt: "Completa as contas na horizontal e na vertical.",
      fr: "Complète les calculs, en ligne et en colonne.",
    },
    screen: false,
  },
  ...CODING_LEVELS.flatMap((level) => [
    {
      name: `Kodowanie ${levelLabel("pl", level.name)} Zapisz`,
      speaker: codingScreenInstructionKey(level, zapisz),
      paper: codingInstructionKey(level, zapisz),
      expected: level.grouped
        ? {
            pl: "Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka.",
            en: "Write the shortest way to the finish. Write a number and an arrow for each step.",
            de: "Schreibe den kürzesten Weg zum Ziel auf. Schreibe immer eine Zahl und einen Pfeil.",
            es: "Escribe el camino más corto a la meta. Pon el número de casillas y la flecha.",
            pt: "Escreve o caminho mais curto até à meta. Usa sempre um número e uma seta.",
            fr: "Trouve le chemin le plus court jusqu’à l’arrivée. Écris à chaque fois un nombre et une flèche.",
          }
        : {
            pl: "Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok.",
            en: "Use arrows to show the shortest way to the finish. One arrow is one step.",
            de: "Zeige mit Pfeilen den kürzesten Weg zum Ziel. Ein Pfeil ist ein Schritt.",
            es: "Busca el camino más corto a la meta. Escribe una flecha por cada paso.",
            pt: "Desenha com setas o caminho mais curto até à meta. Cada seta é um passo.",
            fr: "Trouve le chemin le plus court jusqu’à l’arrivée. Écris une flèche par pas.",
          },
      screen: false,
    },
    {
      name: `Kodowanie ${levelLabel("pl", level.name)} Wykonaj`,
      speaker: codingScreenInstructionKey(level, wykonaj),
      paper: codingInstructionKey(level, wykonaj),
      expected: {
        pl: "Poprowadź drogę zgodnie ze strzałkami.",
        en: "Trace the route that the arrows show.",
        de: "Zeichne den Weg, den die Pfeile zeigen.",
        es: "Traza el camino que indican las flechas.",
        pt: "Traça o caminho que as setas mostram.",
        fr: "Trace le chemin que montrent les flèches.",
      },
      screen: true,
    },
  ]),
  ...NUMBER_MAZE_LEVELS.map((level) => ({
    name: `Labirynt liczbowy ${levelLabel("pl", level.name)}`,
    speaker: level.screenInstructionKey,
    paper: level.instructionKey,
    expected:
      level.step === 1
        ? {
            pl: "Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety.",
            en: "Move your finger along the numbers: one, two, three and so on, from start to finish.",
            de: "Fahre mit dem Finger die Zahlen entlang: eins, zwei, drei und so weiter, vom Start zum Ziel.",
            es: "Pasa el dedo por los números: uno, dos, tres, y así desde el inicio hasta la meta.",
            pt: "Passa o dedo pelos números: um, dois, três e por aí fora, do início até à meta.",
            fr: "Passe ton doigt sur les nombres, dans l’ordre, du départ à l’arrivée.",
          }
        : level.step === 2
          ? {
              pl: "Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety.",
              en: "Count in twos: two, four, six and so on, from start to finish.",
              de: "Zähle in Zweierschritten: zwei, vier, sechs und so weiter, vom Start zum Ziel.",
              es: "Cuenta de dos en dos: dos, cuatro, seis, y así desde el inicio hasta la meta.",
              pt: "Conta de dois em dois: dois, quatro, seis e por aí fora, do início até à meta.",
              fr: "Compte de deux en deux, du départ à l’arrivée.",
            }
          : {
              pl: "Licz co pięć: pięć, dziesięć, piętnaście i dalej, od startu do mety.",
              en: "Count in fives: five, ten, fifteen and so on, from start to finish.",
              de: "Zähle in Fünferschritten: fünf, zehn, fünfzehn und so weiter, vom Start zum Ziel.",
              es: "Cuenta de cinco en cinco: cinco, diez, quince, y así desde el inicio hasta la meta.",
              pt: "Conta de cinco em cinco: cinco, dez, quinze e por aí fora, do início até à meta.",
              fr: "Compte de cinq en cinq, du départ à l’arrivée.",
            },
    screen: true,
  })),
  {
    name: "Policz Narysuj kropki",
    speaker: countScreenInstructionKey(countLevelById("poziom1"), "kropki"),
    paper: countAnswerModeById("kropki").instructionKey,
    expected: {
      pl: "Postaw tyle kropek, ile jest obrazków.",
      en: "Count the pictures. Put in the same number of dots.",
      de: "Zähle die Bilder. Setze genauso viele Punkte.",
      es: "Cuenta los dibujos. Pon el mismo número de puntos.",
      pt: "Conta as imagens. Põe o mesmo número de pontos.",
      fr: "Compte les images. Mets autant de points.",
    },
    screen: true,
  },
  {
    name: "Policz Zakreśl liczbę",
    speaker: countScreenInstructionKey(countLevelById("poziom2"), "zakresl"),
    paper: countAnswerModeById("zakresl").instructionKey,
    expected: {
      pl: "Wybierz, ile jest obrazków.",
      en: "Count the pictures. Choose how many there are.",
      de: "Zähle die Bilder. Wähle die richtige Zahl.",
      es: "Cuenta los dibujos. Elige cuántos hay.",
      pt: "Conta as imagens. Escolhe o número certo.",
      fr: "Compte les images. Choisis le bon nombre.",
    },
    screen: true,
  },
  {
    name: "Policz Wpisz liczbę",
    speaker: countScreenInstructionKey(countLevelById("poziom2"), "wpisz"),
    paper: countAnswerModeById("wpisz").instructionKey,
    expected: {
      pl: "Wpisz, ile jest obrazków.",
      en: "Count the pictures. Write how many there are.",
      de: "Zähle die Bilder. Schreibe die Anzahl auf.",
      es: "Cuenta los dibujos. Escribe cuántos hay.",
      pt: "Escreve quantas imagens há.",
      fr: "Compte les images. Écris combien il y en a.",
    },
    screen: false,
  },
  // On the mixed levels the child types a number, whatever "Odpowiedź" the profile remembers.
  {
    name: "Policz Poziom 4",
    speaker: countScreenInstructionKey(countLevelById("poziom4"), "kropki"),
    paper: COUNT_SHEET.mixedInstructionKey,
    expected: {
      pl: "Wpisz, ile jest obrazków każdego rodzaju.",
      en: "Count the matching pictures. Write how many there are.",
      de: "Zähle die gleichen Bilder. Schreibe die Anzahl auf.",
      es: "Cuenta los dibujos iguales. Escribe cuántos hay.",
      pt: "Escreve quantas imagens há de cada tipo.",
      fr: "Compte les images identiques. Écris leur nombre.",
    },
    screen: false,
  },
];

void describe("the sentences the speaker of the game view reads", () => {
  void test("twelve cards, with every level of the number maze, every level and mode of the coding card, both modes of the clock and every answer of Policz", () => {
    const cards = new Set(
      SPOKEN.map((line) => line.name.replace(/ (Poziom \d|Odczytaj|Połącz|Narysuj|Zakreśl|Wpisz).*$/, "")),
    );
    assert.equal(cards.size, 12);
    assert.equal(SPOKEN.length, 14 + CODING_LEVELS.length * 2 + NUMBER_MAZE_LEVELS.length);
  });

  for (const { id: language } of LANGUAGES) {
    for (const line of SPOKEN) {
      const { text, language: spoken, key } = instructionSpeech(language, line.speaker, "card-1");

      void test(`${language}, ${line.name}: a sentence a voice can read, in the voice's language`, () => {
        assert.equal(spoken, language);
        assert.equal(key, "card-1");
        assert.notEqual(text.trim(), "");
        assert.match(text, /[.?]$/);
        assert.doesNotMatch(text, /[<>=…→\d]/);
      });

      void test(`${language}, ${line.name}: ${line.screen ? "the screen sentence" : "the paper sentence"}`, () => {
        assert.equal(text, line.expected[language]);
        if (line.screen) {
          assert.match(line.speaker, /^speech\./);
          assert.notEqual(t(language, line.paper), text);
        } else {
          assert.equal(line.speaker, line.paper);
        }
      });
    }
  }

  void test("every sentence that is only spoken is read by a card", () => {
    const spoken = Object.keys(MESSAGES.pl).filter((key) => key.startsWith("speech."));
    assert.deepEqual(
      spoken.sort(),
      [...new Set(SPOKEN.filter((line) => line.screen).map((line) => line.speaker))].sort(),
    );
  });
});
