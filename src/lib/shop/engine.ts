// "Sklepik" as a card kind: `shopSpec` wraps `shopCardProblems`, `shopEngine` wraps the generator. Running out of
// attempts is `CardExhausted`; the engine never returns null.
import {
  CardExhausted,
  VerifiedCard,
  type CardEngine,
  type CardKindId,
  type CardProblem,
  type CardSpec,
} from "../card-contract.ts";
import { shopCardKey, shopCardProblems, type ShopCard, type ShopSettings } from "./card.ts";
import { generateShopCard, MAX_ATTEMPTS } from "./generate.ts";
import { goodOfPicture } from "./goods.ts";
import { shopLevelById } from "./levels.ts";

// The kind enters `CARD_KINDS` with the page (phase 3), which removes this cast.
const KIND = "sklepik" as unknown as CardKindId;

type Bad = CardSpec<ShopSettings, ShopCard>["knownBad"][number];

function shopProblems(card: ShopCard, settings: ShopSettings): readonly CardProblem[] {
  const codes = [...shopCardProblems(card, shopLevelById(settings.level))];
  if (card.currency !== settings.currency && !codes.includes("settings-mismatch")) codes.push("settings-mismatch");
  return codes.map((code) => ({ code, detail: `shop card rule "${code}" is broken` }));
}

/** A fixed legal card of Level 2 in złoty; the known bad cards each break it in one way. */
const BASE: ShopCard = {
  levelId: "poziom2",
  currency: "pln",
  goods: [
    { goodId: "jablko", pictureId: "jablko-2", price: 2 },
    { goodId: "brokul", pictureId: "brokul-2", price: 4 },
    { goodId: "chleb", pictureId: "chleb-2", price: 7 },
    { goodId: "olowek", pictureId: "olowek-2", price: 3 },
  ],
  piles: [
    [1, 1],
    [2, 2],
    [5, 2],
    [2, 1],
  ],
  pileOrder: [1, 2, 3, 0],
};

function withRow(index: number, goodId: string, price: number, pile: number[]): ShopCard {
  return {
    ...BASE,
    goods: BASE.goods.map((item, i) => (i === index ? { goodId, pictureId: `${goodId}-2`, price } : item)),
    piles: BASE.piles.map((current, i) => (i === index ? pile : current)),
  };
}

function knownBad(): readonly Bad[] {
  const settings: ShopSettings = { level: "poziom2", currency: "pln", colors: false };
  const problemsOfBase = shopProblems(BASE, settings);
  if (problemsOfBase.length > 0 || goodOfPicture("gruszka-2") === undefined) {
    throw new Error("shopSpec.knownBad: the base card is not legal");
  }
  return [
    {
      name: "two piles of the same value",
      card: withRow(3, "olowek", 2, [1, 1]),
      settings,
      expectedCode: "duplicate-price",
    },
    {
      name: "a pile in its own row",
      card: { ...BASE, pileOrder: [0, 2, 3, 1] },
      settings,
      expectedCode: "pile-in-own-row",
    },
    {
      name: "a price above the good",
      card: withRow(0, "jablko", 6, [5, 1]),
      settings,
      expectedCode: "price-out-of-good",
    },
    { name: "two goods of one family", card: withRow(3, "gruszka", 3, [2, 1]), settings, expectedCode: "same-family" },
  ];
}

let knownBadCache: readonly Bad[] | undefined;

export const shopSpec: CardSpec<ShopSettings, ShopCard> = {
  kind: KIND,
  problems: shopProblems,
  keyOf: shopCardKey,
  contentKey: (settings) => `${settings.currency}:${settings.level}`,
  get knownBad() {
    knownBadCache ??= knownBad();
    return knownBadCache;
  },
};

export const shopEngine: CardEngine<ShopSettings, ShopCard> = {
  spec: shopSpec,
  generate(settings, random, previousKey) {
    const card = generateShopCard(random, previousKey, shopLevelById(settings.level), settings.currency);
    if (card === null) {
      throw new CardExhausted(shopSpec.kind, MAX_ATTEMPTS);
    }
    return VerifiedCard.require(shopSpec, card, settings);
  },
};
