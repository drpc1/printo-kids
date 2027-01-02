// "Brakujący element" as a card kind: `missingPieceSpec` wraps `missingPieceCardProblems`, `missingPieceEngine` wraps
// the generator. Running out of attempts is `CardExhausted`; the engine never returns null.
import {
  CardExhausted,
  VerifiedCard,
  type CardEngine,
  type CardKindId,
  type CardProblem,
  type CardSpec,
} from "../card-contract.ts";
import {
  missingPieceCardKey,
  missingPieceCardProblems,
  type MissingPieceCard,
  type MissingPieceProblem,
  type MissingPiecePuzzle,
} from "./card.ts";
import { generateMissingPieceCard, MAX_ATTEMPTS } from "./generate.ts";
import { missingPieceLevelById, type MissingPieceSettings } from "./levels.ts";

// The kind enters `CARD_KINDS` with the page (phase 3 of missing-piece), which removes this cast.
const KIND = "brakujacy" as unknown as CardKindId;

type Bad = CardSpec<MissingPieceSettings, MissingPieceCard>["knownBad"][number];

function missingPieceProblems(card: MissingPieceCard, settings: MissingPieceSettings): readonly CardProblem[] {
  return missingPieceCardProblems(card, missingPieceLevelById(settings.level)).map((code) => ({
    code,
    detail: `missing piece card rule "${code}" is broken`,
  }));
}

/** A puzzle from [col, row] pairs: the hole, then the pieces. */
function puzzle(pictureId: string, hole: [number, number], ...pieces: [number, number][]): MissingPiecePuzzle {
  const cell = ([col, row]: [number, number]) => ({ col, row });
  return { pictureId, hole: cell(hole), pieces: pieces.map(cell) };
}

// A fixed legal medium card; each known bad card replaces one of its puzzles.
const CAT = puzzle("koty-1", [2, 0], [0, 1], [2, 0], [1, 1], [1, 2]);
const TRACTOR = puzzle("traktor-2", [0, 2], [0, 2], [0, 1], [1, 1], [2, 1]);
const TRAIN = puzzle("lokomotywy-3", [0, 1], [1, 1], [2, 1], [0, 1], [0, 2]);

function knownBad(): readonly Bad[] {
  const settings: MissingPieceSettings = { level: "sredni" };
  const cardOf = (...puzzles: MissingPiecePuzzle[]): MissingPieceCard => ({ levelId: settings.level, puzzles });
  if (missingPieceProblems(cardOf(CAT, TRACTOR, TRAIN), settings).length > 0) {
    throw new Error("missingPieceSpec.knownBad: the base card is not legal");
  }
  const bad = (name: string, expectedCode: MissingPieceProblem, first: MissingPiecePuzzle, second = TRACTOR): Bad => ({
    name,
    card: cardOf(first, second, TRAIN),
    settings,
    expectedCode,
  });
  return [
    bad("two right pieces", "not-one-right-piece", puzzle("koty-1", [2, 0], [2, 0], [2, 0], [1, 1], [1, 2])),
    bad("no right piece", "not-one-right-piece", puzzle("koty-1", [2, 0], [0, 1], [1, 1], [1, 2], [2, 2])),
    bad(
      "a wrong piece whose edge fits the hole",
      "piece-fits-hole",
      puzzle("kubek-2", [0, 0], [0, 1], [2, 0], [1, 1], [0, 0]),
    ),
    bad("an almost empty hole", "poor-field", puzzle("kubek-2", [2, 2], [2, 2], [0, 0], [1, 0], [2, 0])),
    bad("two pictures of one family", "same-family", puzzle("lokomotywy-1", [0, 1], [0, 1], [1, 0], [2, 1], [1, 2])),
    bad(
      "a piece struck out on the list of parts",
      "struck-out-piece",
      CAT,
      puzzle("traktor-2", [0, 2], [0, 2], [0, 1], [1, 1], [2, 2]),
    ),
    bad(
      "a mirror image of the right piece",
      "piece-mirrors-right",
      puzzle("kubek-dwa-uszy-2", [0, 1], [0, 1], [2, 1], [1, 0], [1, 1]),
    ),
    bad("two pieces that look alike", "pieces-alike", puzzle("dzbanek-2", [0, 0], [0, 0], [1, 0], [1, 1], [2, 0])),
    {
      name: "every right piece in the first place",
      card: cardOf(
        puzzle("koty-1", [2, 0], [2, 0], [0, 1], [1, 1], [1, 2]),
        TRACTOR,
        puzzle("lokomotywy-3", [0, 1], [0, 1], [1, 1], [2, 1], [0, 2]),
      ),
      settings,
      expectedCode: "answers-in-one-place",
    },
  ];
}

let knownBadCache: readonly Bad[] | undefined;

export const missingPieceSpec: CardSpec<MissingPieceSettings, MissingPieceCard> = {
  kind: KIND,
  problems: missingPieceProblems,
  keyOf: missingPieceCardKey,
  // The level is the only setting; the character is decoration.
  contentKey: (settings) => settings.level,
  // Built on first use: checking the fixtures is not the business of every import.
  get knownBad() {
    knownBadCache ??= knownBad();
    return knownBadCache;
  },
};

export const missingPieceEngine: CardEngine<MissingPieceSettings, MissingPieceCard> = {
  spec: missingPieceSpec,
  generate(settings, random, previousKey) {
    const card = generateMissingPieceCard(random, missingPieceLevelById(settings.level), previousKey);
    if (card === null) {
      throw new CardExhausted(missingPieceSpec.kind, MAX_ATTEMPTS);
    }
    return VerifiedCard.require(missingPieceSpec, card, settings);
  },
};
