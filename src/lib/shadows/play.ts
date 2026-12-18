import { createConnectPlay, type ConnectDot, type ConnectPlayState } from "../connect-play/play.ts";
import { answerOf, type ShadowsCard } from "./card.ts";

/**
 * The rules of a "Cienie" card solved on screen (PRD US-48, Business Logic "Karty na ekranie"). The line rules are the
 * shared `connect-play` ones with pictures on the left and shadows on the right; this file names them for the card and
 * feeds them the card's answer. Nothing here is saved anywhere.
 */

export type ShadowsSide = "picture" | "shadow";

/** A dot of the board: the picture or the shadow of row `row`. */
export type ShadowsDot = ConnectDot<ShadowsSide>;

/** `links` holds, for every picture, the row of the shadow its line goes to; `wrong` lists pictures. */
export type ShadowsPlayState = ConnectPlayState<ShadowsSide>;

const rules = createConnectPlay<ShadowsSide>({ from: "picture", to: "shadow" });

export function startPlay(card: ShadowsCard): ShadowsPlayState {
  return rules.start(card.pictures.length);
}

/** The picture whose line ends at `dot`, or `null` when the dot has no line or is off the board. */
export const linkedPicture = rules.linkedFrom;

export const canErase = rules.canErase;

export const tapEraser = rules.tapEraser;

export const tapDot = rules.tapDot;

export function pressKey(state: ShadowsPlayState, card: ShadowsCard, key: string): ShadowsPlayState {
  return rules.pressKey(state, answerOf(card), key);
}

/** The check button is on for a card with a line from every picture that changed since the last check. */
export const canCheck = rules.canCheck;

export function checkPlay(state: ShadowsPlayState, card: ShadowsCard): ShadowsPlayState {
  return rules.checkPlay(state, answerOf(card));
}

export const playInProgress = rules.playInProgress;
