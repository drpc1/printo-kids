// "Policz" as a card kind: `countSpec` wraps `countCardProblems`, `countEngine` wraps the generator. Running out of
// attempts is `CardExhausted`; the engine never returns null.
import { CardExhausted, VerifiedCard, type CardEngine, type CardProblem, type CardSpec } from "../card-contract.ts";
import type { CountSettings } from "../card-settings.ts";
import { countCardKey, countCardProblems, type CountCard, type CountGroup } from "./card.ts";
import { generateCountCard, MAX_ATTEMPTS } from "./generate.ts";
import { countLevelById } from "./levels.ts";

type Bad = CardSpec<CountSettings, CountCard>["knownBad"][number];

function countProblems(card: CountCard, settings: CountSettings): readonly CardProblem[] {
  return countCardProblems(card, countLevelById(settings.level)).map((code) => ({
    code,
    detail: `count card rule "${code}" is broken`,
  }));
}

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function knownBad(): readonly Bad[] {
  const settings: CountSettings = { level: "poziom1", answerMode: "zakresl", colors: false };
  const base = generateCountCard(seeded(3), countLevelById(settings.level));
  if (base === null) {
    throw new Error("countSpec.knownBad: no fixture card for seed 3");
  }
  const [first, second, ...rest] = base.groups;
  const withTwo = (one: CountGroup, two: CountGroup): CountCard => ({ ...base, groups: [one, two, ...rest] });
  // Poziom 1 has a row of two (2-5, no repeats): 3, 4, 5 are three legal numbers that miss its answer.
  const pair = base.groups.findIndex((group) => group.count === 2);
  const withoutAnswer = base.groups.map((group, index): CountGroup =>
    index === pair ? { ...group, choices: [3, 4, 5] } : group,
  );
  return [
    {
      name: "two pictures too close",
      card: withTwo({ ...first, spots: first.spots.map(() => first.spots[0]) }, second),
      settings,
      expectedCode: "too-close",
    },
    {
      name: "the same number twice",
      card: withTwo(first, { ...second, count: first.count }),
      settings,
      expectedCode: "duplicate-count",
    },
    {
      name: "the same drawing twice",
      card: withTwo(first, { ...second, pictureId: first.pictureId }),
      settings,
      expectedCode: "duplicate-picture",
    },
    {
      name: "numbers to circle without the answer",
      card: { ...base, groups: withoutAnswer },
      settings,
      expectedCode: "choices-without-answer",
    },
  ];
}

let knownBadCache: readonly Bad[] | undefined;

export const countSpec: CardSpec<CountSettings, CountCard> = {
  kind: "policz",
  problems: countProblems,
  keyOf: countCardKey,
  // Only the level lays out a new card: "Odpowiedź" changes the answer boxes and colors the ink, the pictures stay.
  contentKey: (settings) => settings.level,
  // Built on first use: the fixtures draw cards, which import time should not pay for.
  get knownBad() {
    knownBadCache ??= knownBad();
    return knownBadCache;
  },
};

export const countEngine: CardEngine<CountSettings, CountCard> = {
  spec: countSpec,
  generate(settings, random, previousKey) {
    const card = generateCountCard(random, countLevelById(settings.level), previousKey);
    if (card === null) {
      throw new CardExhausted(countSpec.kind, MAX_ATTEMPTS);
    }
    return VerifiedCard.require(countSpec, card, settings);
  },
};
