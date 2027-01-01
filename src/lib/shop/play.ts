import { createConnectPlay, type ConnectDot, type ConnectPlayState } from "../connect-play/play.ts";
import { answerOf, type ShopCard } from "./card.ts";

/**
 * The rules of a "Sklepik" card solved on screen (PRD US-62, Business Logic "Karty na ekranie"). The line rules are the
 * shared `connect-play` ones with the goods on the left and the piles of money on the right, as on paper; this file
 * names them for the card and feeds them the card's answer. Nothing here is saved anywhere.
 */

export type ShopSide = "good" | "pile";

/** A dot of the board: the good or the pile of row `row`. */
export type ShopDot = ConnectDot<ShopSide>;

/** `links` holds, for every good, the row of the pile its line goes to; `wrong` lists goods. */
export type ShopPlayState = ConnectPlayState<ShopSide>;

const rules = createConnectPlay<ShopSide>({ from: "good", to: "pile" });

export function startPlay(card: ShopCard): ShopPlayState {
  return rules.start(card.goods.length);
}

/** The good whose line ends at `dot`, or `null` when the dot has no line or is off the board. */
export const linkedGood = rules.linkedFrom;

export const canErase = rules.canErase;

export const tapEraser = rules.tapEraser;

export const tapDot = rules.tapDot;

export function pressKey(state: ShopPlayState, card: ShopCard, key: string): ShopPlayState {
  return rules.pressKey(state, answerOf(card), key);
}

/** The check button is on for a card with a line from every good that changed since the last check. */
export const canCheck = rules.canCheck;

export function checkPlay(state: ShopPlayState, card: ShopCard): ShopPlayState {
  return rules.checkPlay(state, answerOf(card));
}

export const playInProgress = rules.playInProgress;
